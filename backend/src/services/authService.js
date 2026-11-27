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

async function rotateRefreshToken(incomingRefreshToken) {
  if (!incomingRefreshToken) {
    throw new AppError('Refresh token missing.', 401);
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingRefreshToken);
  } catch (_err) {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  const user = await User.findById(decoded.sub).select('+refreshTokens');
  if (!user) {
    throw new AppError('User no longer exists.', 401);
  }

  const incomingHash = hashToken(incomingRefreshToken);
  const matchedIndex = (user.refreshTokens || []).findIndex(
    (entry) => entry.tokenHash === incomingHash
  );

  // Reuse detection: valid JWT but token hash was already rotated or revoked
  if (matchedIndex === -1) {
    user.refreshTokens = (user.refreshTokens || []).filter(
      (entry) => entry.family !== decoded.family
    );
    await user.save();
    throw new AppError('Refresh token reuse detected. Please log in again.', 401);
  }

  const matchedEntry = user.refreshTokens[matchedIndex];
  if (matchedEntry.expiresAt <= new Date()) {
    user.refreshTokens.splice(matchedIndex, 1);
    await user.save();
    throw new AppError('Refresh token expired. Please log in again.', 401);
  }

  // Remove used token and rotate within the same token family
  user.refreshTokens.splice(matchedIndex, 1);
  const activeTokens = pruneAndCapRefreshTokens(user.refreshTokens);

  const accessToken = signAccessToken(user);
  const { token: newRefreshToken, family, expiresAt } = signRefreshToken(
    user,
    matchedEntry.family
  );

  activeTokens.push({
    tokenHash: hashToken(newRefreshToken),
    family,
    expiresAt,
  });

  user.refreshTokens = activeTokens;
  await user.save();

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
