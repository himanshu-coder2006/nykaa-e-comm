const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const CrmLead = require('../models/CrmLead');
const { audit } = require('../utils/audit');

const STAGES = ['new', 'contacted', 'qualified', 'quoted', 'negotiation', 'won', 'lost'];
const clean = (v, max = 2000) => String(v ?? '').trim().slice(0, max);

router.use(adminProtect);

router.get('/stats', requirePermission('crm.view'), async (req, res) => {
  try {
    const [total, byStage, followUpsDue, value] = await Promise.all([
      CrmLead.countDocuments({}),
      CrmLead.aggregate([{ $group: { _id: '$stage', count: { $sum: 1 }, value: { $sum: '$value' } } }]),
      CrmLead.countDocuments({ nextFollowUpAt: { $lte: new Date() } }),
      CrmLead.aggregate([{ $group: { _id: null, total: { $sum: '$value' } } }]),
    ]);
    res.json({ success: true, data: { total, byStage, followUpsDue, pipelineValue: value[0]?.total || 0 } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.get('/', requirePermission('crm.view'), async (req, res) => {
  try {
    const { q = '', stage = '', type = '', source = '', page = 1, limit = 50, sort = '-createdAt' } = req.query;
    const filter = {};
    if (stage) filter.stage = stage;
    if (type) filter.type = type;
    if (source) filter.source = source;
    if (q) filter.$or = [{ name: { $regex: q, $options: 'i' } }, { company: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } }];
    const pageNum = Math.max(1, Number(page) || 1);
    const size = Math.min(200, Math.max(1, Number(limit) || 50));
    const sortField = /^-?(createdAt|updatedAt|name|value|nextFollowUpAt|stage)$/.test(sort) ? sort : '-createdAt';
    const [items, total] = await Promise.all([
      CrmLead.find(filter).sort(sortField).skip((pageNum - 1) * size).limit(size).lean(),
      CrmLead.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page: pageNum, limit: size, total, pages: Math.ceil(total / size) } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.post('/', requirePermission('crm.create'), async (req, res) => {
  try {
    const { name, email, company, phone, source, type, stage, value, priority, assignedTo, products, tags, followUps, notes } = req.body;
    if (!clean(name, 120)) return res.status(400).json({ success: false, message: 'Name is required' });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ success: false, message: 'Invalid email address' });
    const lead = await CrmLead.create({
      name: clean(name, 120), email: clean(email, 200).toLowerCase(), company: clean(company, 120),
      phone: clean(phone, 30), source: source || 'website', type: type || 'lead',
      stage: STAGES.includes(stage) ? stage : 'new', value: Number(value) || 0,
      priority: priority || 'medium', assignedTo: clean(assignedTo, 120),
      products: Array.isArray(products) ? products : [],
      tags: Array.isArray(tags) ? tags.map((tag) => clean(tag, 40)) : [],
      followUps: Array.isArray(followUps) ? followUps : [],
      notes: Array.isArray(notes) ? notes : [],
    });
    await audit({ req, action: 'create', entity: 'crm', entityId: String(lead._id), entityLabel: lead.name });
    res.status(201).json({ success: true, data: lead });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.get('/:id', requirePermission('crm.view'), async (req, res) => {
  try {
    const lead = await CrmLead.findById(req.params.id).lean();
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, data: lead });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.put('/:id', requirePermission('crm.edit'), async (req, res) => {
  try {
    const allowed = ['name', 'email', 'company', 'phone', 'source', 'type', 'stage', 'value', 'priority', 'assignedTo', 'products', 'tags', 'followUps', 'lastContactAt'];
    const update = {};
    allowed.forEach((key) => { if (req.body[key] !== undefined) update[key] = req.body[key]; });
    if (update.stage) { if (!STAGES.includes(update.stage)) return res.status(400).json({ success: false, message: 'Invalid stage' }); update.status = update.stage; }
    const lead = await CrmLead.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, data: lead });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.put('/:id/move', requirePermission('crm.edit'), async (req, res) => {
  try {
    const stage = req.body?.stage;
    if (!STAGES.includes(stage)) return res.status(400).json({ success: false, message: 'Invalid stage' });
    const lead = await CrmLead.findByIdAndUpdate(req.params.id, { stage, status: stage }, { new: true });
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, data: lead });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.put('/:id/notes', requirePermission('crm.edit'), async (req, res) => {
  try {
    const text = clean(req.body?.text, 4000);
    if (!text) return res.status(400).json({ success: false, message: 'Note text is required' });
    const lead = await CrmLead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    lead.notes.push({ text, by: req.admin?.name || '', at: new Date() });
    await lead.save();
    res.json({ success: true, data: lead });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.post('/:id/follow-ups', requirePermission('crm.edit'), async (req, res) => {
  try {
    const dueAt = req.body?.dueAt ? new Date(req.body.dueAt) : null;
    if (!dueAt || Number.isNaN(dueAt.getTime())) return res.status(400).json({ success: false, message: 'A valid due date is required' });
    const lead = await CrmLead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    lead.followUps.push({ dueAt, note: clean(req.body?.note, 1000) });
    await lead.save();
    res.status(201).json({ success: true, data: lead });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.delete('/:id', requirePermission('crm.delete'), async (req, res) => {
  try {
    const deleted = await CrmLead.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Lead not found' });
    await audit({ req, action: 'delete', entity: 'crm', entityId: String(deleted._id), entityLabel: deleted.name });
    res.json({ success: true, message: 'Lead deleted' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

module.exports = router;
