const Pincode = require('../models/Pincode');
const { parseCsv, toCsv } = require('../utils/csv');
const { audit } = require('../utils/audit');

/**
 * Pincode serviceability CRUD + bulk CSV import/export + quick lookup.
 * All routes run behind adminProtect; mutations are audited.
 */

const ZONES = ['north', 'south', 'east', 'west', 'central', 'northeast'];
const SORTABLE = { pincode: 1, deliveryCharge: 1, etaDays: 1, createdAt: 1, city: 1 };

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 25));
  return { page, limit };
};

const boolFromQuery = (value) => {
  if (value === undefined || value === '') return undefined;
  return String(value) === 'true';
};

const buildFilter = (query) => {
  const filter = {};
  if (query.q) {
    const rx = { $regex: escapeRegex(String(query.q).trim()), $options: 'i' };
    filter.$or = [{ pincode: rx }, { city: rx }, { state: rx }];
  }
  if (query.serviceable !== undefined && query.serviceable !== '') {
    filter.serviceable = boolFromQuery(query.serviceable);
  }
  if (query.codAvailable !== undefined && query.codAvailable !== '') {
    filter.codAvailable = boolFromQuery(query.codAvailable);
  }
  if (query.zone) {
    if (!ZONES.includes(String(query.zone))) return { error: 'Unknown zone' };
    filter.zone = String(query.zone);
  }
  if (query.state) filter.state = { $regex: escapeRegex(String(query.state).trim()), $options: 'i' };
  if (query.isActive !== undefined && query.isActive !== '') {
    filter.isActive = boolFromQuery(query.isActive);
  }
  return { filter };
};

// ---------------------------------------------------------------------------
// GET /
// ---------------------------------------------------------------------------
exports.listPincodes = async (req, res, next) => {
  try {
    const { filter, error } = buildFilter(req.query);
    if (error) return res.status(400).json({ success: false, message: error });

    const { page, limit } = parsePagination(req.query);
    const sortKey = SORTABLE[req.query.sort] ? String(req.query.sort) : 'pincode';
    const sortDir = String(req.query.order || '').toLowerCase() === 'desc' ? -1 : 1;

    const total = await Pincode.countDocuments(filter);
    const items = await Pincode.find(filter)
      .sort({ [sortKey]: sortDir })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({
      success: true,
      data: { items, total, page, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// POST /
// ---------------------------------------------------------------------------
exports.createPincode = async (req, res, next) => {
  try {
    const pincode = await Pincode.create(req.body);
    audit({
      req, action: 'create', entity: 'pincodes',
      entityId: String(pincode._id), entityLabel: pincode.pincode, after: pincode,
    });
    res.status(201).json({ success: true, data: pincode });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// PUT /:id
// ---------------------------------------------------------------------------
exports.updatePincode = async (req, res, next) => {
  try {
    const pincode = await Pincode.findById(req.params.id);
    if (!pincode) return res.status(404).json({ success: false, message: 'Pincode not found' });

    const before = pincode.toObject();
    pincode.set(req.body);
    await pincode.save();

    audit({
      req, action: 'update', entity: 'pincodes',
      entityId: String(pincode._id), entityLabel: pincode.pincode,
      before, after: pincode,
    });
    res.json({ success: true, data: pincode });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// DELETE /:id
// ---------------------------------------------------------------------------
exports.deletePincode = async (req, res, next) => {
  try {
    const pincode = await Pincode.findByIdAndDelete(req.params.id);
    if (!pincode) return res.status(404).json({ success: false, message: 'Pincode not found' });
    audit({
      req, action: 'delete', entity: 'pincodes',
      entityId: String(pincode._id), entityLabel: pincode.pincode, before: pincode,
    });
    res.json({ success: true, message: 'Pincode deleted' });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// POST /bulk — CSV paste ({ csv }) or uploaded file (multipart `file`)
// Header row: pincode,city,state,serviceable,deliveryCharge,etaDays,codAvailable,zone
// (any subset of the columns is accepted as long as `pincode` is present)
// ---------------------------------------------------------------------------
const parseLooseBool = (value) => {
  const v = String(value).trim().toLowerCase();
  if (['true', '1', 'yes', 'y'].includes(v)) return true;
  if (['false', '0', 'no', 'n'].includes(v)) return false;
  return null;
};

const parseLooseNumber = (value) => {
  const v = String(value).trim();
  if (v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
};

exports.bulkImport = async (req, res, next) => {
  try {
    const csvText = req.file ? req.file.buffer.toString('utf8') : req.body && req.body.csv;
    if (!csvText || !String(csvText).trim()) {
      return res.status(400).json({ success: false, message: 'Provide a CSV string (`csv`) or upload a `file`' });
    }

    const rows = parseCsv(csvText);
    if (!rows.length) {
      return res.status(400).json({ success: false, message: 'CSV has no data rows' });
    }
    if (!Object.prototype.hasOwnProperty.call(rows[0], 'pincode')) {
      return res.status(400).json({ success: false, message: 'CSV must include a `pincode` header column' });
    }

    const errors = [];
    const ops = [];
    const opLines = []; // opLines[i] = CSV line number of ops[i]

    rows.forEach((row, idx) => {
      const line = idx + 2; // header is line 1
      const csvPincode = String(row.pincode || '').trim();
      if (!/^\d{6}$/.test(csvPincode)) {
        errors.push({ line, message: `Invalid pincode "${csvPincode || ''}" (must be 6 digits)` });
        return;
      }
      const doc = {};
      if (row.city !== undefined && String(row.city).trim() !== '') doc.city = String(row.city).trim();
      if (row.state !== undefined && String(row.state).trim() !== '') doc.state = String(row.state).trim();
      if (row.zone !== undefined && String(row.zone).trim() !== '') {
        const zone = String(row.zone).trim().toLowerCase();
        if (!ZONES.includes(zone)) {
          errors.push({ line, message: `Unknown zone "${row.zone}"` });
          return;
        }
        doc.zone = zone;
      }
      for (const key of ['serviceable', 'codAvailable', 'pickupAvailable']) {
        if (row[key] !== undefined && String(row[key]).trim() !== '') {
          const parsed = parseLooseBool(row[key]);
          if (parsed === null) {
            errors.push({ line, message: `${key} must be true/false` });
            return;
          }
          doc[key] = parsed;
        }
      }
      for (const key of ['deliveryCharge', 'codCharge', 'etaDays']) {
        if (row[key] !== undefined && String(row[key]).trim() !== '') {
          const parsed = parseLooseNumber(row[key]);
          if (Number.isNaN(parsed)) {
            errors.push({ line, message: `${key} must be a number` });
            return;
          }
          if (key === 'etaDays') {
            if (parsed < 0 || parsed > 60) {
              errors.push({ line, message: 'etaDays must be between 0 and 60' });
              return;
            }
            doc[key] = Math.round(parsed);
          } else {
            doc[key] = Math.max(0, parsed);
          }
        }
      }

      ops.push({ updateOne: { filter: { pincode: csvPincode }, update: { $set: doc }, upsert: true } });
      opLines.push(line);
    });

    if (!ops.length) {
      return res.status(400).json({
        success: false,
        message: 'No valid rows',
        data: { upserted: 0, updated: 0, errors },
      });
    }

    let result;
    try {
      result = await Pincode.bulkWrite(ops, { ordered: false });
    } catch (bulkErr) {
      // Partial failure (e.g. a row missing required city/state): collect the
      // per-row write errors and report whatever DID succeed.
      const writeErrors = bulkErr && Array.isArray(bulkErr.writeErrors) ? bulkErr.writeErrors : null;
      if (!writeErrors) return next(bulkErr);
      for (const we of writeErrors) {
        const idx = we.index !== undefined ? we.index : (we.err && we.err.index);
        const message = we.errmsg || (we.err && we.err.errmsg) || 'Write failed';
        errors.push({ line: opLines[idx] || 0, message });
      }
      const bulk = bulkErr.result || {};
      result = { upsertedCount: bulk.upsertedCount || 0, matchedCount: bulk.matchedCount || 0 };
    }

    const upserted = result.upsertedCount || 0;
    const updated = result.matchedCount || 0; // rows that already existed were re-written

    audit({
      req,
      action: 'import',
      entity: 'pincodes',
      entityLabel: 'Bulk pincode import',
      meta: { rows: rows.length, upserted, updated, errorCount: errors.length, source: req.file ? 'upload' : 'paste' },
    });

    res.json({ success: true, data: { upserted, updated, processed: upserted + updated, errors } });
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// GET /export.csv
// ---------------------------------------------------------------------------
exports.exportCsv = async (req, res, next) => {
  try {
    const { filter, error } = buildFilter(req.query);
    if (error) return res.status(400).json({ success: false, message: error });

    const rows = await Pincode.find(filter).sort({ pincode: 1 }).lean();
    const csv = toCsv(rows, [
      { key: 'pincode', label: 'pincode' },
      { key: 'city', label: 'city' },
      { key: 'state', label: 'state' },
      { key: 'serviceable', label: 'serviceable' },
      { key: 'deliveryCharge', label: 'deliveryCharge' },
      { key: 'etaDays', label: 'etaDays' },
      { key: 'codAvailable', label: 'codAvailable' },
      { key: 'codCharge', label: 'codCharge' },
      { key: 'zone', label: 'zone' },
      { key: 'pickupAvailable', label: 'pickupAvailable' },
      { key: 'remarks', label: 'remarks' },
      { key: 'isActive', label: 'isActive' },
    ]);

    audit({ req, action: 'export', entity: 'pincodes', entityLabel: 'Pincode export', meta: { count: rows.length } });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="pincodes-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send(csv);
  } catch (err) { next(err); }
};

// ---------------------------------------------------------------------------
// GET /check?pincode=110001 — admin-protected quick lookup
// ---------------------------------------------------------------------------
exports.checkPincode = async (req, res, next) => {
  try {
    const lookupPincode = String(req.query.pincode || '').trim();
    if (!/^\d{6}$/.test(lookupPincode)) {
      return res.status(400).json({ success: false, message: 'A valid 6-digit pincode is required' });
    }
    const found = await Pincode.findOne({ pincode: lookupPincode, isActive: true }).lean();
    if (!found || !found.serviceable) {
      return res.json({ success: true, data: { serviceable: false } });
    }
    res.json({
      success: true,
      data: {
        serviceable: true,
        city: found.city,
        state: found.state,
        deliveryCharge: found.deliveryCharge,
        etaDays: found.etaDays,
        codAvailable: found.codAvailable,
      },
    });
  } catch (err) { next(err); }
};
