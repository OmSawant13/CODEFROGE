const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');
const {
  getRefreshCookieOptions,
  getClearCookieOptions,
} = require('../services/tokenService');

const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.registerUser(req.body);

  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());
  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: {
      user,
      accessToken,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body);

  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());
  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: {
      user,
      accessToken,
    },
  });
});

const refresh = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.refreshToken;
  try {
    const { user, accessToken, refreshToken } =
      await authService.rotateRefreshToken(incomingToken);

    res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());
    res.status(200).json({
      success: true,
      data: {
        user,
        accessToken,
      },
    });
  } catch (err) {
    res.clearCookie('refreshToken', getClearCookieOptions());
    throw err;
  }
});

const logout = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.refreshToken;
  await authService.logoutUser(incomingToken);

  res.clearCookie('refreshToken', getClearCookieOptions());
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user.toPublicProfile(),
    },
  });
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user._id, req.body);
  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user._id, req.body);
  res.clearCookie('refreshToken', getClearCookieOptions());
  res.status(200).json({
    success: true,
    message: 'Password updated successfully. Please log in again.',
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  await authService.requestPasswordReset(req.body.email);
  res.status(200).json({
    success: true,
    message: 'If an account with that email exists, password reset instructions have been generated.',
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  res.clearCookie('refreshToken', getClearCookieOptions());
  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. You can now log in.',
  });
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
  updateMyProfile,
  changePassword,
  forgotPassword,
  resetPassword,
};
