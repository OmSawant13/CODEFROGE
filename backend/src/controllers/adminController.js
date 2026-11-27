const { User, Problem, Submission, Contest } = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/constants');

const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find({})
      .select('-passwordHash -refreshTokens -passwordResetTokenHash -passwordResetExpires')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments({}),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users: users.map((u) => u.toPublicProfile()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role, contestManagerApproved } = req.body;

  if (req.user._id.toString() === id && role !== ROLES.ADMIN) {
    throw new AppError('Administrators cannot demote their own account.', 400);
  }

  const user = await User.findById(id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  user.role = role;
  if (role === ROLES.CONTEST_MANAGER) {
    user.contestManagerApproved =
      contestManagerApproved !== undefined ? contestManagerApproved : true;
  } else {
    user.contestManagerApproved = false;
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'User role updated successfully.',
    data: {
      user: user.toPublicProfile(),
    },
  });
});

const getPlatformStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalProblems, totalSubmissions, acceptedSubmissions, totalContests, verdictBreakdown] =
    await Promise.all([
      User.countDocuments({}),
      Problem.countDocuments({}),
      Submission.countDocuments({}),
      Submission.countDocuments({ verdict: 'Accepted' }),
      Contest.countDocuments({}),
      Submission.aggregate([
        { $group: { _id: '$verdict', count: { $sum: 1 } } },
        { $project: { _id: 0, verdict: '$_id', count: 1 } },
      ]),
    ]);

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalProblems,
        totalSubmissions,
        acceptedSubmissions,
        acceptanceRate:
          totalSubmissions > 0
            ? Number(((acceptedSubmissions / totalSubmissions) * 100).toFixed(1))
            : 0,
        totalContests,
        verdictBreakdown,
      },
    },
  });
});

const listSubmissions = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.verdict) filter.verdict = req.query.verdict;
  if (req.query.language) filter.language = req.query.language;

  const [submissions, total] = await Promise.all([
    Submission.find(filter)
      .select('-sourceCode')
      .populate('userId', 'username email')
      .populate('problemId', 'title slug difficulty')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Submission.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      submissions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
});

module.exports = {
  listUsers,
  updateUserRole,
  getPlatformStats,
  listSubmissions,
};
