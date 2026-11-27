const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');
const userService = require('../services/userService');

const getDashboard = asyncHandler(async (req, res) => {
  const data = await userService.getDashboardData(req.user);
  res.status(200).json({
    success: true,
    data,
  });
});

const getPublicProfile = asyncHandler(async (req, res) => {
  const data = await userService.getPublicProfile(req.params.username);
  res.status(200).json({
    success: true,
    data,
  });
});

const getUserStats = asyncHandler(async (req, res) => {
  const stats = await userService.getUserStatsByUsername(req.params.username);
  res.status(200).json({
    success: true,
    data: { stats },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user._id, req.body);
  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

module.exports = {
  getDashboard,
  getPublicProfile,
  getUserStats,
  updateProfile,
};
