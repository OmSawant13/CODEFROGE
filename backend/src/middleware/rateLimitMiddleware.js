const rateLimit = require('express-rate-limit');
const { env } = require('../config/env');

const isTest = env.nodeEnv === 'test';

const apiLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: isTest ? 10000 : env.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later.',
  },
});

const authLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: isTest ? 10000 : env.authRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});

const submissionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: isTest ? 10000 : env.submissionRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Submission rate limit exceeded. Please wait before running more code.',
  },
});

module.exports = {
  apiLimiter,
  authLimiter,
  submissionLimiter,
};
