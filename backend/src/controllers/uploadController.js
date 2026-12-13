const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const { audit } = require('../utils/audit');

/**
 * Local file uploads (brand logos, product images, PDFs, CSVs).
 *
 *  POST   /admin/uploads        adminProtect + `uploads.create`
 *  DELETE /admin/uploads/:name  adminProtect + `uploads.delete`
 *
 * Files are written to `backend/uploads/` (served statically at `/uploads`
 * by app.js). Everything is validated against an extension + mime allowlist;
 * SVG is only accepted as image/svg+xml and under 300 KB.
 */

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');

/** ext (lowercase, with dot) -> allowed mime types */
const ALLOWED = {
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
  '.png': ['image/png'],
  '.webp': ['image/webp'],
  '.gif': ['image/gif'],
  '.svg': ['image/svg+xml'],
  '.pdf': ['application/pdf'],
  '.csv': ['text/csv', 'application/csv', 'application/vnd.ms-excel', 'text/plain'],
};

const SVG_MAX_BYTES = 300 * 1024;
const FILE_MAX_BYTES = 5 * 1024 * 1024;
const MAX_FILES = 10;

const ensureUploadDir = () => {
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
};

/** Random-but-safe on-disk name: <timestamp>-<random><ext>. */
const buildFilename = (originalname) => {
  const ext = path.extname(originalname || '').toLowerCase();
  const safeExt = Object.prototype.hasOwnProperty.call(ALLOWED, ext) ? ext : '';
  return `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      ensureUploadDir();
      cb(null, UPLOAD_DIR);
    } catch (err) {
      cb(err);
    }
  },
  filename: (req, file, cb) => cb(null, buildFilename(file.originalname)),
});

const upload = multer({
  storage,
  limits: { fileSize: FILE_MAX_BYTES, files: MAX_FILES },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowedMimes = ALLOWED[ext];
    if (!allowedMimes) {
      const err = new Error(`Unsupported file type: ${ext || 'unknown'} (allowed: ${Object.keys(ALLOWED).join(', ')})`);
      err.statusCode = 400;
      return cb(err);
    }
    if (!allowedMimes.includes(file.mimetype)) {
      const err = new Error(`MIME type ${file.mimetype} does not match ${ext} files`);
      err.statusCode = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

/** Multer wrapper: field `file` (single) OR `files` (array up to 10). */
const uploadFields = (req, res, next) => {
  upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'files', maxCount: MAX_FILES },
  ])(req, res, (err) => {
    if (err) {
      const status = err.statusCode || (err.name === 'MulterError' ? 400 : 500);
      return res.status(status).json({ success: false, message: err.message });
    }
    return next();
  });
};

const removeFile = (name) => {
  try {
    fs.unlinkSync(path.join(UPLOAD_DIR, name));
    return true;
  } catch (e) {
    return false;
  }
};

const describe = (file) => ({
  url: `/uploads/${file.filename}`,
  name: file.filename,
  originalName: file.originalname,
  size: file.size,
  mimetype: file.mimetype,
});

exports.uploadFields = uploadFields;

// ---------------------------------------------------------------------------
// POST /
// ---------------------------------------------------------------------------
exports.uploadFiles = async (req, res, next) => {
  try {
    const files = [...(req.files?.file || []), ...(req.files?.files || [])];
    if (!files.length) {
      return res.status(400).json({ success: false, message: 'No file received (field `file` or `files`)' });
    }

    // SVG extra guard: only image/svg+xml, only under 300 KB.
    for (const file of files) {
      const ext = path.extname(file.filename).toLowerCase();
      if (ext === '.svg' && (file.mimetype !== 'image/svg+xml' || file.size >= SVG_MAX_BYTES)) {
        files.forEach((f) => removeFile(f.filename));
        return res.status(400).json({ success: false, message: 'SVG uploads must be image/svg+xml and under 300 KB' });
      }
    }

    const data = files.map(describe);
    audit({
      req,
      action: 'create',
      entity: 'uploads',
      entityId: data[0].name,
      entityLabel: data.map((d) => d.originalName).join(', '),
      meta: { count: files.length, files: data.map((d) => ({ name: d.name, size: d.size, mimetype: d.mimetype })) },
    });

    // single file -> flat object (contract), multiple -> { files, count }
    return res.status(201).json({ success: true, data: files.length === 1 ? data[0] : { files: data, count: files.length } });
  } catch (err) { return next(err); }
};

// ---------------------------------------------------------------------------
// DELETE /:name — path-traversal safe (basename + verified inside uploads)
// ---------------------------------------------------------------------------
exports.deleteFile = async (req, res, next) => {
  try {
    const safeName = path.basename(String(req.params.name || ''));
    if (!safeName || safeName !== String(req.params.name)) {
      return res.status(400).json({ success: false, message: 'Invalid file name' });
    }
    const resolved = path.resolve(UPLOAD_DIR, safeName);
    if (path.dirname(resolved) !== path.resolve(UPLOAD_DIR)) {
      return res.status(400).json({ success: false, message: 'Invalid file name' });
    }
    if (!fs.existsSync(resolved)) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }
    fs.unlinkSync(resolved);

    audit({ req, action: 'delete', entity: 'uploads', entityId: safeName, entityLabel: safeName });
    res.json({ success: true, message: 'File deleted' });
  } catch (err) { next(err); }
};
