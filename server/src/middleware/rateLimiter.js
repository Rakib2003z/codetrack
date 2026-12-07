import rateLimit from 'express-rate-limit';

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 auth requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: 'Too many authentication attempts, please try again after 15 minutes',
      code: 'RATE_LIMITED',
    },
  },
});

export const refreshRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 60, // generous for legitimate multi-tab refreshes while preventing abuse
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: 'Too many token refresh attempts, please try again later',
      code: 'RATE_LIMITED',
    },
  },
});

export const syncRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 1, // 1 sync per 10 min
  keyGenerator: (req) => req.user?.id || req.ip,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: 'Sync rate limit exceeded. You can only refresh data once every 10 minutes.',
      code: 'RATE_LIMITED',
    },
  },
});
