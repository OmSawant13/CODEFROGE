const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { env } = require('../config/env');
const { ROLES } = require('../utils/constants');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    throw new AppError('Authentication token missing.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtAccessSecret);
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError' ? 'Access token expired.' : 'Invalid access token.';
    throw new AppError(message, 401);
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('The user belonging to this token no longer exists.', 401);
  }

  req.user = user;
  next();
});

const optionalAuth = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret);
    const user = await User.findById(decoded.sub);
    if (user) {
      req.user = user;
    }
  } catch (_err) {
    // Public route continues unauthenticated if optional token is invalid/expired
  }

  return next();
});

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    return next();
  };
}

function requireContestManagerOrAdmin(req, res, next) {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }
  if (req.user.role === ROLES.ADMIN) {
    return next();
  }
  if (req.user.role === ROLES.CONTEST_MANAGER && req.user.contestManagerApproved) {
    return next();
  }
  return next(
    new AppError('Contest manager authorization by an administrator is required.', 403)
  );
}

module.exports = {
  protect,
  optionalAuth,
  authorize,
  requireContestManagerOrAdmin,
};
