import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for login attempts
 * Limits to 10 attempts per 15 minutes per IP
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts
  message: 'Too many login attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip || 'unknown', // Rate limit by IP address
  skip: (req) => {
    // Don't rate limit in test environment
    return process.env.NODE_ENV === 'test';
  },
});

/**
 * Rate limiter for officer creation (admin only)
 * Limits to 5 officer creations per 15 minutes per IP
 */
export const createOfficerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 officer creations
  message: 'Too many officer creation attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip || 'unknown',
  skip: (req) => {
    return process.env.NODE_ENV === 'test';
  },
});

/**
 * Rate limiter for token refresh
 * Limits to 20 refreshes per 1 minute per IP
 */
export const refreshLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20, // 20 refreshes
  message: 'Too many token refresh attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip || 'unknown',
  skip: (req) => {
    return process.env.NODE_ENV === 'test';
  },
});
