const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    brand: { type: String, default: '' },
    qty: { type: Number, required: true, min: 1 },
    size: { type: String, default: '' },
    color: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    image: { type: String, default: '' },
    hsnCode: { type: String, default: '' },
    gstRate: { type: Number, default: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [orderItemSchema],
    totals: {
      mrpTotal: { type: Number, default: 0 },
      subTotal: { type: Number, default: 0 },
      discount: { type: Number, default: 0 },
      couponDiscount: { type: Number, default: 0 },
      delivery: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    address: new mongoose.Schema(
      {
        name: String,
        phone: String,
        line1: String,
        line2: String,
        city: String,
        state: String,
        pincode: String,
        type: String,
      },
      { _id: false }
    ),
    payment: {
      mode: { type: String, enum: ['upi', 'card', 'cod', 'razorpay'], default: 'cod' },
      status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
      razorpayOrderId: { type: String },
      razorpayPaymentId: { type: String },
      razorpaySignature: { type: String },
    },
    status: {
      type: String,
      enum: ['placed', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded'],
      default: 'placed',
    },
    couponCode: { type: String, default: null },
    notes: { type: String, default: '' },
    cancelledAt: { type: Date },
    deliveredAt: { type: Date },

    // --- REFLECT order extensions ---
    shipment: {
      carrier: { type: String, default: '' },
      trackingUrl: { type: String, default: '' },
      awb: { type: String, default: '', trim: true },
      shippedAt: { type: Date },
      deliveredAt: { type: Date },
      events: [
        {
          status: { type: String, default: '' },
          place: { type: String, default: '' },
          datetime: { type: Date },
          description: { type: String, default: '' },
          _id: false,
        },
      ],
    },
    refund: {
      amount: { type: Number, default: 0, min: 0 },
      reason: { type: String, default: '' },
      status: { type: String, enum: ['none', 'requested', 'approved', 'failed', 'completed'], default: 'none' },
      processedAt: { type: Date },
      reference: { type: String, default: '' },
    },
    invoiceNumber: { type: String, unique: true, sparse: true },
    gstType: { type: String, enum: ['cgst_sgst', 'igst'], default: 'cgst_sgst' },
    taxBreakup: {
      taxable: { type: Number, default: 0 },
      cgst: { type: Number, default: 0 },
      sgst: { type: Number, default: 0 },
      igst: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    customerNote: { type: String, default: '' },
    internalNotes: [
      {
        text: { type: String, required: true },
        by: { type: String, default: '' },
        at: { type: Date, default: Date.now },
        _id: false,
      },
    ],
    tags: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);