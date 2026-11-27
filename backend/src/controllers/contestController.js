const asyncHandler = require('../utils/asyncHandler');
const contestService = require('../services/contestService');

const getContests = asyncHandler(async (req, res) => {
  const data = await contestService.listContests(req.query, req.user);
  res.status(200).json({ success: true, data });
});

const getContestById = asyncHandler(async (req, res) => {
  const data = await contestService.getContestById(req.params.id, req.user);
  res.status(200).json({ success: true, data });
});

const createContest = asyncHandler(async (req, res) => {
  const contest = await contestService.createContest(req.body, req.user._id);
  res.status(201).json({
    success: true,
    message: 'Contest created successfully.',
    data: { contest },
  });
});

const registerForContest = asyncHandler(async (req, res) => {
  const participant = await contestService.registerForContest(req.params.id, req.user._id);
  res.status(201).json({
    success: true,
    message: 'Registered for contest.',
    data: { participant },
  });
});

const getContestLeaderboard = asyncHandler(async (req, res) => {
  const data = await contestService.getContestLeaderboard(req.params.id, req.query);
  res.status(200).json({ success: true, data });
});

const getContestSubmissions = asyncHandler(async (req, res) => {
  const data = await contestService.getContestSubmissions(req.params.id, req.query);
  res.status(200).json({ success: true, data });
});

module.exports = {
  getContests,
  getContestById,
  createContest,
  registerForContest,
  getContestLeaderboard,
  getContestSubmissions,
};
