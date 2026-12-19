import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';

const signToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'your-super-secret-jwt-key', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const signRefreshToken = (userId) => {
  return jwt.sign({ userId, type: 'refresh' }, process.env.JWT_REFRESH_SECRET || 'your-refresh-secret', {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });
};

const createSendToken = async (user, statusCode, res) => {
  const token = signToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await user.addRefreshToken(refreshToken, expiresAt);

  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  };

  res.cookie('token', token, cookieOptions);
  res.cookie('refreshToken', refreshToken, { ...cookieOptions, expires: expiresAt });

  user.password = undefined;
  user.refreshTokens = undefined;

  res.status(statusCode).json({
    success: true,
    token,
    refreshToken,
    user,
  });
};

export const register = asyncHandler(async (req, res, next) => {
  const { username, email, password, firstName, lastName } = req.body;

  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser) {
    return next(new AppError('User with this email or username already exists', 400));
  }

  const user = await User.create({
    username,
    email,
    password,
    firstName,
    lastName,
  });

  logger.info(`New user registered: ${user.email}`);
  await createSendToken(user, 201, res);
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Incorrect email or password', 401));
  }

  if (!user.isActive) {
    return next(new AppError('Your account has been deactivated. Please contact support.', 401));
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  logger.info(`User logged in: ${user.email}`);
  await createSendToken(user, 200, res);
});

export const logout = asyncHandler(async (req, res, next) => {
  if (req.user && req.token) {
    await req.user.removeRefreshToken(req.token);
  }

  res.cookie('token', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.cookie('refreshToken', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

export const refreshToken = asyncHandler(async (req, res, next) => {
  const authorization = req.get('Authorization');
  const bearerToken = authorization?.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length)
    : null;
  const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken || bearerToken;

  if (!refreshToken) {
    return next(new AppError('Refresh token not provided', 401));
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'your-refresh-secret');
  } catch (error) {
    return next(new AppError('Invalid or expired refresh token', 401));
  }

  if (decoded.type !== 'refresh') {
    return next(new AppError('Invalid refresh token', 401));
  }

  const user = await User.findById(decoded.userId).select('+refreshTokens');

  if (!user || !user.isActive) {
    return next(new AppError('User not found or deactivated', 401));
  }

  const validToken = user.refreshTokens.find(rt => rt.token === refreshToken && rt.expiresAt > new Date());
  if (!validToken) {
    return next(new AppError('Refresh token not found or expired', 401));
  }

  await createSendToken(user, 200, res);
});

export const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);

  res.status(200).json({
    success: true,
    user,
  });
});

export const updateProfile = asyncHandler(async (req, res, next) => {
  const allowedFields = [
    'firstName', 'lastName', 'dateOfBirth', 'gender',
    'height', 'weight', 'fitnessLevel', 'avatar', 'bio',
    'preferences',
  ];

  const updates = {};
  Object.keys(req.body).forEach(key => {
    if (allowedFields.includes(key)) {
      updates[key] = req.body[key];
    }
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    user,
  });
});

export const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    return next(new AppError('Current password is incorrect', 401));
  }

  user.password = newPassword;
  await user.save();

  await createSendToken(user, 200, res);
});

export const deleteAccount = asyncHandler(async (req, res, next) => {
  await User.findByIdAndUpdate(req.user._id, { isActive: false });

  res.cookie('token', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.status(204).json({
    success: true,
    message: 'Account deactivated successfully',
  });
});