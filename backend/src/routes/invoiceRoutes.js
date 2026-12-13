const express = require('express');
const PDFDocument = require('pdfkit');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const Order = require('../models/Order');
const Setting = require('../models/Setting');
const { audit } = require('../utils/audit');

const inr = (value) => `Rs.${Number(value || 0).toFixed(2)}`;
const money = (value) => Number(Number(value || 0).toFixed(2));

router.use(adminProtect);

async function loadInvoice(id) {
  const order = await Order.findById(id)
    .populate('items.product', 'name price mrp hsnCode gstRate sku images')
    .populate('user', 'name email phone');
  if (!order) return null;
  const settings = await Setting.getApp();
  const gst = settings?.gst || {};
  const items = (order.items || []).map((item) => {
    const rate = Number(item.gstRate || item.product?.gstRate || 0);
    const hsn = item.hsnCode || item.product?.hsnCode || gst.hsnDefault || '4819';
    const qty = Number(item.qty || 0);
    const price = Number(item.price || 0);
    const taxable = money(price * qty);
    const tax = money((taxable * rate) / 100);
    return { name: item.name, hsn, gstRate: rate, qty, price, taxable, tax, total: money(taxable + tax), size: item.size };
  });
  const taxable = money(items.reduce((sum, item) => sum + item.taxable, 0));
  const taxTotal = money(items.reduce((sum, item) => sum + item.tax, 0));
  const isInterState = order.gstType === 'igst' || (order.address?.state && gst.state && order.address.state.toLowerCase() !== String(gst.state).toLowerCase());
  const breakup = order.taxBreakup?.total
    ? order.taxBreakup
    : { taxable, cgst: isInterState ? 0 : taxTotal / 2, sgst: isInterState ? 0 : taxTotal / 2, igst: isInterState ? taxTotal : 0, total: taxTotal };
  return {
    order, gst, settings, items,
    invoiceNumber: order.invoiceNumber || `${gst.invoicePrefix || 'PP'}-${String(order.createdAt.getFullYear())}-${String(order._id).slice(-6).toUpperCase()}`,
    subtotal: money(taxable),
    taxes: breakup,
    grandTotal: money(Number(order.totals?.total || 0) || taxable + taxTotal + Number(order.totals?.delivery || 0)),
    isInterState,
  };
}

/** JSON preview used by the order detail screen. */
router.get('/orders/:id/invoice', requirePermission('orders.view'), async (req, res) => {
  try {
    const invoice = await loadInvoice(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: 'Order not found' });
    const { order, gst, settings } = invoice;
    res.json({ success: true, data: {
      invoiceNumber: invoice.invoiceNumber,
      issuedAt: order.createdAt,
      seller: { legalName: gst.legalName || settings?.siteName || 'Reflect Fashion', gstin: gst.gstin || '', address: settings?.address || {}, state: gst.state || '' },
      buyer: { name: order.address?.name || order.user?.name || '', address: order.address || {}, gstin: order.customerGstin || '' },
      items: invoice.items,
      subtotal: invoice.subtotal,
      taxBreakup: invoice.taxes,
      delivery: money(order.totals?.delivery),
      discount: money((order.totals?.discount || 0) + (order.totals?.couponDiscount || 0)),
      grandTotal: invoice.grandTotal,
      gstType: invoice.isInterState ? 'igst' : 'cgst_sgst',
      currency: gst.currencySymbol || 'INR',
      note: gst.gstin ? '' : 'Add GSTIN in Settings → GST & invoicing before issuing a tax invoice.',
    } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

/** GST tax invoice as PDF (authenticated download). */
router.get('/orders/:id/invoice.pdf', requirePermission('orders.export'), async (req, res) => {
  try {
    const invoice = await loadInvoice(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: 'Order not found' });
    const { order, gst, settings, items } = invoice;
    const doc = new PDFDocument({ size: 'A4', margin: 44 });
    const filename = `${invoice.invoiceNumber.replace(/[^a-z0-9-]/gi, '-')}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    doc.pipe(res);

    const line = (y) => { doc.moveTo(44, y).lineTo(551, y).strokeColor('#cccccc').stroke(); };
    doc.fillColor('#111111').fontSize(20).font('Helvetica-Bold').text('REFLECT FASHION');
    doc.fontSize(9).font('Helvetica').fillColor('#555555')
      .text('Tax Invoice / GST Invoice', { align: 'right' });
    doc.moveDown(0.6);
    doc.fontSize(9).fillColor('#111111')
      .text(`${gst.legalName || settings?.siteName || 'Reflect Fashion'}`, { bold: true });
    const address = settings?.address || {};
    doc.text([address.line1, address.line2, [address.city, address.state, address.pincode].filter(Boolean).join(' ')].filter(Boolean).join(', '));
    doc.text(`GSTIN: ${gst.gstin || '—'}   State: ${gst.state || '—'}`);
    doc.text(`Invoice No: ${invoice.invoiceNumber}   Date: ${order.createdAt.toLocaleDateString('en-IN')}`);
    doc.text(`Order No: ${order.orderNumber}   Payment: ${order.payment?.mode || '—'} / ${order.payment?.status || '—'}`);
    doc.moveDown(0.5); line(doc.y); doc.moveDown(0.4);

    doc.font('Helvetica-Bold').fontSize(9).fillColor('#111111');
    doc.text('Bill To', 44, doc.y, { continued: false });
    doc.font('Helvetica').fontSize(9).fillColor('#111111')
      .text(`${order.address?.name || order.user?.name || 'Customer'}  |  ${order.address?.phone || order.user?.phone || ''}`)
      .text([order.address?.line1, order.address?.line2, [order.address?.city, order.address?.state, order.address?.pincode].filter(Boolean).join(' ')].filter(Boolean).join(', '));
    doc.moveDown(0.5); line(doc.y); doc.moveDown(0.5);

    const cols = [{ label: 'Item (HSN)', x: 44, width: 230 }, { label: 'Rate', x: 280, width: 60 }, { label: 'Qty', x: 345, width: 45 }, { label: 'Taxable', x: 395, width: 75 }, { label: 'Tax', x: 475, width: 40 }, { label: 'Amount', x: 520, width: 40 }];
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#111111');
    cols.forEach((col) => doc.text(col.label, col.x, doc.y, { width: col.width, align: col.x > 300 ? 'right' : 'left' }));
    line(doc.y + 2);
    doc.font('Helvetica').fontSize(8.5).fillColor('#111111');
    items.forEach((item) => {
      const top = doc.y + 4;
      doc.text(`${item.name}${item.size ? ` (${item.size})` : ''} [HSN ${item.hsn} @ ${item.gstRate}%]`, cols[0].x, top, { width: cols[0].width });
      doc.text(inr(item.price), cols[1].x, top, { width: cols[1].width, align: 'right' });
      doc.text(String(item.qty), cols[2].x, top, { width: cols[2].width, align: 'right' });
      doc.text(inr(item.taxable), cols[3].x, top, { width: cols[3].width, align: 'right' });
      doc.text(inr(item.tax), cols[4].x, top, { width: cols[4].width, align: 'right' });
      doc.text(inr(item.total), cols[5].x, top, { width: cols[5].width, align: 'right' });
      doc.y = top + 16;
      line(doc.y + 2);
    });
    doc.moveDown(0.4);
    const totals = [
      ['Subtotal (taxable)', inr(invoice.subtotal)],
      ...(invoice.isInterState ? [['IGST', inr(invoice.taxes.igst)]] : [['CGST', inr(invoice.taxes.cgst)], ['SGST', inr(invoice.taxes.sgst)]]),
      ['Delivery', inr(order.totals?.delivery)],
      ['Discount', `- ${inr((order.totals?.discount || 0) + (order.totals?.couponDiscount || 0))}`],
    ];
    totals.forEach(([label, value]) => {
      doc.font(label === 'Subtotal (taxable)' ? 'Helvetica-Bold' : 'Helvetica').fontSize(9)
        .text(label, 350, doc.y, { width: 120, align: 'right' })
        .text(value, 475, doc.y - 12, { width: 80, align: 'right' });
    });
    line(doc.y + 2);
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#111111')
      .text('Grand Total', 350, doc.y + 4, { width: 120, align: 'right' })
      .text(inr(invoice.grandTotal), 470, doc.y - 12, { width: 85, align: 'right' });
    doc.moveDown(1.2);
    doc.font('Helvetica').fontSize(8).fillColor('#666666')
      .text('All amounts in INR. Goods supplied by Reflect Fashion. Subject to jurisdiction of courts at the place of supply.', { width: 460 });
    if (!gst.gstin) doc.fillColor('#E53935').text('Note: GSTIN is not configured. Add it in Settings → GST & invoicing.', { width: 460 });
    doc.end();

    if (!order.invoiceNumber) {
      order.invoiceNumber = invoice.invoiceNumber;
      await order.save();
      await audit({ req, action: 'generate-invoice', entity: 'orders', entityId: String(order._id), entityLabel: invoice.invoiceNumber });
    }
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

module.exports = router;
