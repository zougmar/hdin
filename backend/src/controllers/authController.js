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
  listAdmins,
  createAdmin,
  loginValidation,
  createAdminValidation,
};
