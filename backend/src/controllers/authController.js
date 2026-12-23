const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const Admin = require('../models/Admin');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/token');

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
];

const login = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select('+password');

  if (!admin || !(await admin.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  if (!admin.isActive) {
    return res.status(403).json({ message: 'This account is disabled' });
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  res.json({
    token: signToken(admin),
    admin: admin.toSafeObject(),
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ admin: req.admin.toSafeObject() });
});

const updateProfile = asyncHandler(async (req, res) => {
  const admin = req.admin;
  const { name, email, phone, jobTitle, bio, photo } = req.body;

  if (name) admin.name = name;
  if (email) {
    const nextEmail = String(email).toLowerCase().trim();
    const taken = await Admin.findOne({ email: nextEmail, _id: { $ne: admin._id } });
    if (taken) return res.status(409).json({ message: 'That email is already in use' });
    admin.email = nextEmail;
  }
  if (phone !== undefined) admin.phone = phone;
  if (jobTitle !== undefined) admin.jobTitle = jobTitle;
  if (bio !== undefined) admin.bio = bio;
  if (photo) admin.photo = { url: photo.url || '', publicId: photo.publicId || '' };

  await admin.save();
  res.json({ admin: admin.toSafeObject() });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ message: 'Current password and a new password of at least 8 characters are required' });
  }

  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await admin.comparePassword(currentPassword))) {
    return res.status(401).json({ message: 'Current password is incorrect' });
  }

  admin.password = newPassword;
  await admin.save();
  res.json({ message: 'Password updated' });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  if (!email) return res.status(400).json({ message: 'Email is required' });

  const admin = await Admin.findOne({ email });
  const generic = { message: 'If that email exists, a reset link has been created.' };

  if (!admin) return res.json(generic);

  const rawToken = crypto.randomBytes(32).toString('hex');
  admin.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  admin.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
  await admin.save();

  const payload = { ...generic };
  if (process.env.NODE_ENV !== 'production') {
    payload.resetToken = rawToken;
    payload.resetPath = `/admin/reset-password?token=${rawToken}`;
  }
  res.json(payload);
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password || String(password).length < 8) {
    return res.status(400).json({ message: 'Valid token and a password of at least 8 characters are required' });
  }

  const hashed = crypto.createHash('sha256').update(token).digest('hex');
  const admin = await Admin.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!admin) return res.status(400).json({ message: 'Reset link is invalid or has expired' });

  admin.password = password;
  admin.resetPasswordToken = undefined;
  admin.resetPasswordExpires = undefined;
  await admin.save();

  res.json({ message: 'Password reset successful. You can sign in now.' });
});

const listAdmins = asyncHandler(async (req, res) => {
  const admins = await Admin.find().sort({ createdAt: -1 });
  res.json(admins.map((a) => a.toSafeObject()));
});

const createAdmin = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }

  const { name, email, password, role } = req.body;
  const admin = await Admin.create({ name, email, password, role: role || 'editor' });
  res.status(201).json(admin.toSafeObject());
});

const createAdminValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('role').optional().isIn(['superadmin', 'admin', 'editor']),
];

module.exports = {
  login,
  me,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  listAdmins,
  createAdmin,
  loginValidation,
  createAdminValidation,
};
