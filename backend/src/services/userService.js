const mongoose = require('mongoose');
const { User, Problem, Submission, Contest } = require('../models');
const AppError = require('../utils/AppError');
const sprintService = require('./sprintService');

async function computeGlobalRank(user) {
  const higherUsers = await User.countDocuments({
    $or: [
      { totalPoints: { $gt: user.totalPoints } },
      { totalPoints: user.totalPoints, totalSolved: { $gt: user.totalSolved } },
    ],
  });
  return higherUsers + 1;
}

async function getUserStatsByUsername(username) {
  const user = await User.findOne({ username: username.toLowerCase() }).lean();
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const userId = new mongoose.Types.ObjectId(user._id);
  const oneYearAgo = new Date();
  oneYearAgo.setUTCDate(oneYearAgo.getUTCDate() - 365);

  const [submissionSummary, languageBreakdown, dailyActivity, catalogTotals, globalRank] =
    await Promise.all([
      Submission.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: null,
            totalSubmissions: { $sum: 1 },
            acceptedSubmissions: {
              $sum: { $cond: [{ $eq: ['$verdict', 'Accepted'] }, 1, 0] },
            },
          },
        },
      ]),
      Submission.aggregate([
        { $match: { userId, verdict: 'Accepted' } },
        {
          $group: {
            _id: '$language',
            acceptedCount: { $sum: 1 },
            uniqueProblems: { $addToSet: '$problemId' },
          },
        },
        {
          $project: {
            _id: 0,
            language: '$_id',
            acceptedCount: 1,
            solvedProblems: { $size: '$uniqueProblems' },
          },
        },
      ]),
      Submission.aggregate([
        { $match: { userId, submittedAt: { $gte: oneYearAgo } } },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$submittedAt' },
            },
            submissions: { $sum: 1 },
            accepted: {
              $sum: { $cond: [{ $eq: ['$verdict', 'Accepted'] }, 1, 0] },
            },
          },
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            _id: 0,
            date: '$_id',
            submissions: 1,
            accepted: 1,
          },
        },
      ]),
      Problem.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$difficulty', count: { $sum: 1 } } },
      ]),
      computeGlobalRank(user),
    ]);

  const summary = submissionSummary[0] || { totalSubmissions: 0, acceptedSubmissions: 0 };
  const acceptanceRate =
    summary.totalSubmissions > 0
      ? Number(((summary.acceptedSubmissions / summary.totalSubmissions) * 100).toFixed(1))
      : 0;

  const catalogByDifficulty = { Easy: 0, Medium: 0, Hard: 0 };
  for (const row of catalogTotals) {
    catalogByDifficulty[row._id] = row.count;
  }

  return {
    totalSubmissions: summary.totalSubmissions,
    acceptedSubmissions: summary.acceptedSubmissions,
    acceptanceRate,
    globalRank,
    difficultyBreakdown: {
      easy: { solved: user.easySolved, total: catalogByDifficulty.Easy },
      medium: { solved: user.mediumSolved, total: catalogByDifficulty.Medium },
      hard: { solved: user.hardSolved, total: catalogByDifficulty.Hard },
    },
    languageStats: languageBreakdown,
    activityHeatmap: dailyActivity,
  };
}

async function getPublicProfile(username) {
  const user = await User.findOne({ username: username.toLowerCase() });
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const [stats, recentSubmissions] = await Promise.all([
    getUserStatsByUsername(user.username),
    Submission.find({ userId: user._id })
      .select('problemId language verdict executionTime memoryUsed submittedAt')
      .populate('problemId', 'title slug difficulty')
      .sort({ submittedAt: -1 })
      .limit(10)
      .lean(),
  ]);

  return {
    profile: {
      id: user._id,
      username: user.username,
      avatar: user.avatar,
      bio: user.bio,
      role: user.role,
      totalSolved: user.totalSolved,
      easySolved: user.easySolved,
      mediumSolved: user.mediumSolved,
      hardSolved: user.hardSolved,
      totalPoints: user.totalPoints,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      createdAt: user.createdAt,
    },
    stats,
    recentSubmissions,
  };
}

async function getDashboardData(user) {
  const now = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 30);

  const [stats, recentSubmissions, recommendedProblems, upcomingContests, sprints] = await Promise.all([
    getUserStatsByUsername(user.username),
    Submission.find({ userId: user._id })
      .select('problemId language verdict executionTime memoryUsed submittedAt')
      .populate('problemId', 'title slug difficulty')
      .sort({ submittedAt: -1 })
      .limit(8)
      .lean(),
    Problem.find({
      isPublished: true,
      _id: { $nin: user.solvedProblemIds || [] },
    })
      .select('title slug difficulty tags acceptanceRate')
      .sort({ acceptanceRate: -1, createdAt: 1 })
      .limit(5)
      .lean(),
    Contest.find({ endTime: { $gt: now } })
      .select('title slug startTime endTime durationMinutes status')
      .sort({ startTime: 1 })
      .limit(4)
      .lean(),
    sprintService.listSprints(user),
  ]);

  const dailyChart = stats.activityHeatmap.filter((d) => new Date(d.date) >= thirtyDaysAgo);

  return {
    user: user.toPublicProfile(),
    stats: {
      ...stats,
      dailyChart,
    },
    sprints,
    recentSubmissions,
    recommendedProblems,
    upcomingContests,
  };
}

module.exports = {
  getPublicProfile,
  getUserStatsByUsername,
  getDashboardData,
  computeGlobalRank,
};
