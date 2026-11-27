const asyncHandler = require('../utils/asyncHandler');
const leaderboardService = require('../services/leaderboardService');

const getGlobal = asyncHandler(async (req, res) => {
  const data = await leaderboardService.getGlobalLeaderboard(req.query);
  res.status(200).json({ success: true, data });
});

const getWeekly = asyncHandler(async (req, res) => {
  const data = await leaderboardService.getWindowLeaderboard(7, req.query);
  res.status(200).json({ success: true, data });
});

const getMonthly = asyncHandler(async (req, res) => {
  const data = await leaderboardService.getWindowLeaderboard(30, req.query);
  res.status(200).json({ success: true, data });
});

module.exports = {
  getGlobal,
  getWeekly,
  getMonthly,
};
