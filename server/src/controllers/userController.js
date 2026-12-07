import User from '../models/User.js';
import { getUserInfo } from '../services/codeforcesService.js';
import { syncUserData } from '../services/syncService.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import logger from '../utils/logger.js';

const sanitizeUser = (user) => {
  const userObj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete userObj.passwordHash;
  return userObj;
};

export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

export const linkHandle = asyncHandler(async (req, res, next) => {
  const { handle } = req.body;
  if (!handle) {
    return next(new AppError('Handle is required', 400, 'VALIDATION_ERROR'));
  }

  // 1. Call CF API to verify handle
  let cfUser;
  try {
    cfUser = await getUserInfo(handle);
  } catch (error) {
    return next(new AppError(`Codeforces handle "${handle}" not found or invalid`, 400, 'HANDLE_NOT_FOUND'));
  }

  // 2. Update user document
  const user = await User.findById(req.user._id).select('-passwordHash');
  if (!user) {
    return next(new AppError('User not found', 404, 'NOT_FOUND'));
  }

  // Remove existing codeforces handle if present
  user.handles = user.handles.filter((h) => h.platform !== 'codeforces');

  user.handles.push({
    platform: 'codeforces',
    handle: cfUser.handle,
    verified: true,
    verifiedAt: new Date(),
  });

  user.currentRating = cfUser.rating || 0;
  user.maxRating = cfUser.maxRating || cfUser.rating || 0;
  user.rank = cfUser.rank || 'Unrated';

  await user.save();

  // 3. Trigger initial sync in background / async so topic mastery is populated
  syncUserData(user._id).catch((err) => {
    logger.error(`Initial handle sync failed for user ${user._id}: ${err.message}`);
  });

  res.json({ user: sanitizeUser(user) });
});

export const updateSettings = asyncHandler(async (req, res, next) => {
  const { theme, emailDigestEnabled, timezone } = req.body;
  const user = await User.findById(req.user._id).select('-passwordHash');
  if (!user) {
    return next(new AppError('User not found', 404, 'NOT_FOUND'));
  }

  if (theme !== undefined) user.theme = theme;
  if (emailDigestEnabled !== undefined) user.emailDigestEnabled = emailDigestEnabled;
  if (timezone !== undefined) user.timezone = timezone;

  await user.save();
  res.json({ user: sanitizeUser(user) });
});
