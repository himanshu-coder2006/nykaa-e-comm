const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const adminProtect = async (req, res, next) => {
  try {
    const token = req.cookies?.[process.env.COOKIE_NAME_ADMIN || 'nykaa_admin_token'] || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null);
    if (!token) return res.status(401).json({ success: false, message: 'Admin not authorized' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(decoded.id).select('-password');
    if (!admin || !admin.isActive) return res.status(401).json({ success: false, message: 'Admin not found or inactive' });
    req.admin = admin;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Admin token invalid' });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.admin) return res.status(401).json({ success: false, message: 'Not authorized' });
  if (roles.length && !roles.includes(req.admin.role)) {
    return res.status(403).json({ success: false, message: 'Insufficient permissions' });
  }
  next();
};

module.exports = { adminProtect, requireRole };