const { User, Submission } = require('../models');
const { PROBLEM_POINTS } = require('../utils/constants');

async function getGlobalLeaderboard(queryParams) {
  const page = Math.max(1, Number(queryParams.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(queryParams.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = {};
  if (queryParams.search && queryParams.search.trim()) {
    const escaped = queryParams.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.username = { $regex: escaped, $options: 'i' };
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('username avatar totalPoints totalSolved easySolved mediumSolved hardSolved currentStreak')
      .sort({ totalPoints: -1, totalSolved: -1, createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const rankings = users.map((u, idx) => ({
    rank: skip + idx + 1,
    userId: u._id,
    username: u.username,
    avatar: u.avatar,
    points: u.totalPoints,
    solvedCount: u.totalSolved,
    easySolved: u.easySolved,
    mediumSolved: u.mediumSolved,
    hardSolved: u.hardSolved,
    currentStreak: u.currentStreak,
  }));

  return {
    rankings,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getWindowLeaderboard(days, queryParams) {
  const page = Math.max(1, Number(queryParams.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(queryParams.limit) || 20));
  const skip = (page - 1) * limit;

  const since = new Date();
  since.setUTCDate(since.getUTCDate() - days);

  const searchFilter =
    queryParams.search && queryParams.search.trim()
      ? {
          'user.username': {
            $regex: queryParams.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
            $options: 'i',
          },
        }
      : null;

  // Deduplicate by (userId, problemId) so repeated submissions never inflate scores
  const basePipeline = [
    {
      $match: {
        verdict: 'Accepted',
        submittedAt: { $gte: since },
      },
    },
    {
      $group: {
        _id: { userId: '$userId', problemId: '$problemId' },
        firstAcceptedAt: { $min: '$submittedAt' },
      },
    },
    {
      $lookup: {
        from: 'problems',
        localField: '_id.problemId',
        foreignField: '_id',
        as: 'problem',
      },
    },
    { $unwind: '$problem' },
    {
      $addFields: {
        pointsEarned: {
          $switch: {
            branches: [
              { case: { $eq: ['$problem.difficulty', 'Easy'] }, then: PROBLEM_POINTS.Easy },
              { case: { $eq: ['$problem.difficulty', 'Medium'] }, then: PROBLEM_POINTS.Medium },
              { case: { $eq: ['$problem.difficulty', 'Hard'] }, then: PROBLEM_POINTS.Hard },
            ],
            default: PROBLEM_POINTS.Easy,
          },
        },
      },
    },
    {
      $group: {
        _id: '$_id.userId',
        points: { $sum: '$pointsEarned' },
        solvedCount: { $sum: 1 },
        lastAcceptedAt: { $max: '$firstAcceptedAt' },
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    ...(searchFilter ? [{ $match: searchFilter }] : []),
    { $sort: { points: -1, solvedCount: -1, lastAcceptedAt: 1 } },
  ];

  const [facetResult] = await Submission.aggregate([
    ...basePipeline,
    {
      $facet: {
        items: [
          { $skip: skip },
          { $limit: limit },
          {
            $project: {
              _id: 0,
              userId: '$_id',
              username: '$user.username',
              avatar: '$user.avatar',
              points: 1,
              solvedCount: 1,
              currentStreak: '$user.currentStreak',
            },
          },
        ],
        totalCount: [{ $count: 'count' }],
      },
    },
  ]);

  const items = facetResult?.items || [];
  const total = facetResult?.totalCount?.[0]?.count || 0;

  const rankings = items.map((entry, idx) => ({
    rank: skip + idx + 1,
    ...entry,
  }));

  return {
    rankings,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

module.exports = {
  getGlobalLeaderboard,
  getWindowLeaderboard,
};
