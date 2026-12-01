const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { User } = require('../models');
const { env } = require('../config/env');
const { ROLES } = require('../utils/constants');
const AppError = require('../utils/AppError');
const {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('./tokenService');

const MAX_ACTIVE_SESSIONS = 10;

function pruneAndCapRefreshTokens(tokens) {
  const now = new Date();
  const valid = tokens.filter((t) => t.expiresAt > now);
  return valid.slice(-MAX_ACTIVE_SESSIONS + 1);
}

async function registerUser({ username, email, password }) {
  const normalizedUsername = username.toLowerCase();
  const normalizedEmail = email.toLowerCase();

  const existingUser = await User.findOne({
    $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
  });

  if (existingUser) {
    const conflictField = existingUser.email === normalizedEmail ? 'email' : 'username';
    throw new AppError(`An account with this ${conflictField} already exists.`, 409);
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptSaltRounds);

  const user = new User({
    username: normalizedUsername,
    email: normalizedEmail,
    passwordHash,
    role: ROLES.STUDENT,
  });

  const accessToken = signAccessToken(user);
  const { token: refreshToken, family, expiresAt } = signRefreshToken(user);

  user.refreshTokens = [
    {
      tokenHash: hashToken(refreshToken),
      family,
      expiresAt,
    },
  ];

  await user.save();

  return {
    user: user.toPublicProfile(),
    accessToken,
    refreshToken,
  };
}

async function loginUser({ identifier, password }) {
  const normalizedIdentifier = identifier.toLowerCase();

  const user = await User.findOne({
    $or: [{ email: normalizedIdentifier }, { username: normalizedIdentifier }],
  }).select('+passwordHash +refreshTokens');

  if (!user) {
    throw new AppError('Invalid credentials.', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid credentials.', 401);
  }

  const accessToken = signAccessToken(user);
  const { token: refreshToken, family, expiresAt } = signRefreshToken(user);

  const activeTokens = pruneAndCapRefreshTokens(user.refreshTokens || []);
  activeTokens.push({
    tokenHash: hashToken(refreshToken),
    family,
    expiresAt,
  });

  user.refreshTokens = activeTokens;
  await user.save();

  return {
    user: user.toPublicProfile(),
    accessToken,
    refreshToken,
  };
}

// A request that presents a token rotated less than this long ago lost a race with a parallel
// refresh (two tabs, React StrictMode, several 401s at once) rather than replaying a stolen token.
const ROTATION_GRACE_MS = 10 * 1000;

/**
 * Refresh-token rotation with reuse detection, done atomically so parallel requests cannot both
 * rotate the same token (or crash on a document version conflict).
 *   1. ONE update finds the presented token and replaces it in place with its successor
 *      (positional $set): consuming the old token and storing the new one is a single step,
 *      so exactly one concurrent request can win
 *   2. if the token was already gone: replaced moments ago -> 409 (client retries with the new
 *      cookie); otherwise a replay of an old token -> revoke the whole token family (401)
 */
async function rotateRefreshToken(incomingRefreshToken) {
  if (!incomingRefreshToken) {
    throw new AppError('Refresh token missing.', 401);
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingRefreshToken); // also rejects expired tokens
  } catch (_err) {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('User no longer exists.', 401);
  }

  const incomingHash = hashToken(incomingRefreshToken);
  const accessToken = signAccessToken(user);
  const { token: newRefreshToken, family, expiresAt } = signRefreshToken(user, decoded.family);
  const successor = { tokenHash: hashToken(newRefreshToken), family, expiresAt, rotatedFrom: incomingHash, createdAt: new Date() };

  const rotated = await User.updateOne(
    { _id: user._id, 'refreshTokens.tokenHash': incomingHash },
    { $set: { 'refreshTokens.$': successor } }
  );

  if (rotated.modifiedCount === 0) {
    const fresh = await User.findById(user._id).select('+refreshTokens').lean();
    const next = (fresh?.refreshTokens || []).find((t) => t.rotatedFrom === incomingHash);
    if (next && Date.now() - new Date(next.createdAt).getTime() < ROTATION_GRACE_MS) {
      throw new AppError('Session refresh already in progress. Retry.', 409);
    }
    // Reuse detection: valid JWT whose token was rotated long ago or revoked -> kill the family.
    await User.updateOne({ _id: user._id }, { $pull: { refreshTokens: { family: decoded.family } } });
    throw new AppError('Refresh token reuse detected. Please log in again.', 401);
  }

  // Housekeeping, safe to race: drop expired sessions.
  await User.updateOne({ _id: user._id }, { $pull: { refreshTokens: { expiresAt: { $lte: new Date() } } } });

  return {
    user: user.toPublicProfile(),
    accessToken,
    refreshToken: newRefreshToken,
  };
}

async function logoutUser(incomingRefreshToken) {
  if (!incomingRefreshToken) return;

  try {
    const decoded = verifyRefreshToken(incomingRefreshToken);
    const user = await User.findById(decoded.sub).select('+refreshTokens');
    if (!user) return;

    user.refreshTokens = (user.refreshTokens || []).filter(
      (entry) => entry.family !== decoded.family
    );
    await user.save();
  } catch (_err) {
    // Ignore invalid/expired token on logout; cookie will still be cleared
  }
}

async function updateProfile(userId, { bio, avatar }) {
  const updates = {};
  if (bio !== undefined) updates.bio = bio;
  if (avatar !== undefined) updates.avatar = avatar;

  const user = await User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return user.toPublicProfile();
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash +refreshTokens');
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 400);
  }

  user.passwordHash = await bcrypt.hash(newPassword, env.bcryptSaltRounds);
  // Invalidate existing refresh tokens after password change
  user.refreshTokens = [];
  await user.save();
}

async function requestPasswordReset(email) {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+passwordResetTokenHash +passwordResetExpires'
  );

  if (!user) {
    // Return silently to prevent account enumeration
    return null;
  }

  const rawResetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetTokenHash = hashToken(rawResetToken);
  user.passwordResetExpires = new Date(
    Date.now() + env.passwordResetExpiresMinutes * 60 * 1000
  );
  await user.save();

  if (env.nodeEnv === 'development') {
    console.info(`[DEV] Password reset token for ${user.email}: ${rawResetToken}`);
  }

  return rawResetToken;
}

async function resetPassword({ token, newPassword }) {
  const tokenHash = hashToken(token);
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordHash +refreshTokens +passwordResetTokenHash +passwordResetExpires');

  if (!user) {
    throw new AppError('Password reset token is invalid or has expired.', 400);
  }

  user.passwordHash = await bcrypt.hash(newPassword, env.bcryptSaltRounds);
  user.passwordResetTokenHash = null;
  user.passwordResetExpires = null;
  user.refreshTokens = [];
  await user.save();
}

module.exports = {
  registerUser,
  loginUser,
  rotateRefreshToken,
  logoutUser,
  updateProfile,
  changePassword,
  requestPasswordReset,
  resetPassword,
};
