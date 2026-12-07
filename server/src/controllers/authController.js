import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const generateTokens = (user) => {
  const accessToken = jwt.sign({ id: user._id }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });
  const refreshToken = jwt.sign({ id: user._id }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
  return { accessToken, refreshToken };
};

const getRefreshCookieOptions = () => {
  const isProduction = env.NODE_ENV === 'production';
  const isCrossSiteProd = isProduction && env.CROSS_SITE_COOKIES === 'true';

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isCrossSiteProd ? 'none' : 'lax',
  };
};

const sendTokenResponse = (user, statusCode, res) => {
  const { accessToken, refreshToken } = generateTokens(user);

  const cookieOptions = {
    ...getRefreshCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  res.cookie('refreshToken', refreshToken, cookieOptions);

  const userObj = user.toObject();
  delete userObj.passwordHash;

  res.status(statusCode).json({
    user: userObj,
    accessToken,
  });
};

export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return next(new AppError('User with this email already exists', 400, 'USER_EXISTS'));
  }

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
  });

  sendTokenResponse(user, 201, res);
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return next(new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS'));
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return next(new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS'));
  }

  sendTokenResponse(user, 200, res);
});

export const refresh = asyncHandler(async (req, res, next) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    return next(new AppError('Refresh token missing', 401, 'UNAUTHORIZED'));
  }

  try {
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user) {
      return next(new AppError('User no longer exists', 401, 'UNAUTHORIZED'));
    }

    const accessToken = jwt.sign({ id: user._id }, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    });

    res.json({ accessToken });
  } catch (_error) {
    return next(new AppError('Invalid or expired refresh token', 401, 'UNAUTHORIZED'));
  }
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie('refreshToken', getRefreshCookieOptions());
  res.json({ message: 'Successfully logged out' });
});
