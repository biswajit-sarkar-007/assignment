const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  shopName: user.shopName,
  email: user.email,
  role: user.role,
});

const register = asyncHandler(async (req, res) => {
  const { name, shopName, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw new AppError('Email already exists', 400, { email: 'Email already exists' });
  }

  const user = await User.create({
    name,
    shopName,
    email,
    password,
    role: 'owner',
  });

  const token = signToken(user);
  res.status(201).json({ user: serializeUser(user), token });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user);
  res.status(200).json({ user: serializeUser(user), token });
});

const me = asyncHandler(async (req, res) => {
  res.status(200).json({ user: serializeUser(req.user) });
});

module.exports = { register, login, me };
