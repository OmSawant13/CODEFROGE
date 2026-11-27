const { Contest, ContestParticipant, Problem, Submission } = require('../models');
const AppError = require('../utils/AppError');

function computeContestStatus(contest, now = new Date()) {
  const start = new Date(contest.startTime);
  const end = new Date(contest.endTime);
  if (now < start) return 'upcoming';
  if (now <= end) return 'live';
  return 'completed';
}

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function listContests(queryParams, user = null) {
  const now = new Date();
  const contests = await Contest.find({})
    .populate('createdBy', 'username')
    .sort({ startTime: -1 })
    .lean();

  let registeredSet = new Set();
  if (user) {
    const regs = await ContestParticipant.find({ userId: user._id }).select('contestId').lean();
    registeredSet = new Set(regs.map((r) => r.contestId.toString()));
  }

  const enriched = contests.map((c) => ({
    ...c,
    status: computeContestStatus(c, now),
    isRegistered: registeredSet.has(c._id.toString()),
    problemCount: (c.problemIds || []).length,
  }));

  const filtered =
    queryParams.status && ['upcoming', 'live', 'completed'].includes(queryParams.status)
      ? enriched.filter((c) => c.status === queryParams.status)
      : enriched;

  return {
    contests: filtered,
    serverTime: now.toISOString(),
  };
}

async function getContestById(contestId, user = null) {
  const now = new Date();
  const contest = await Contest.findById(contestId)
    .populate('createdBy', 'username')
    .populate('problemIds.problemId', 'title slug difficulty tags acceptanceRate')
    .lean();

  if (!contest) {
    throw new AppError('Contest not found.', 404);
  }

  const status = computeContestStatus(contest, now);
  let participant = null;
  if (user) {
    participant = await ContestParticipant.findOne({ contestId, userId: user._id }).lean();
  }

  const participantCount = await ContestParticipant.countDocuments({ contestId });

  // Hide contest problem details before contest starts for non-managers/non-admins
  const canViewProblemsEarly =
    user &&
    (user.role === 'admin' ||
      (user.role === 'contest_manager' &&
        user.contestManagerApproved &&
        contest.createdBy?._id?.toString() === user._id.toString()));

  const problems =
    status === 'upcoming' && !canViewProblemsEarly
      ? []
      : (contest.problemIds || []).map((entry, idx) => ({
          order: entry.order ?? idx,
          points: entry.points,
          problem: entry.problemId,
        }));

  return {
    contest: {
      ...contest,
      status,
      problems,
      participantCount,
      isRegistered: Boolean(participant),
      myParticipant: participant,
    },
    serverTime: now.toISOString(),
  };
}

async function createContest(payload, userId) {
  const start = new Date(payload.startTime);
  const end = new Date(payload.endTime);

  if (end <= start) {
    throw new AppError('Contest endTime must be after startTime.', 400);
  }

  const durationMinutes = Math.round((end.getTime() - start.getTime()) / 60000);
  if (durationMinutes < 10) {
    throw new AppError('Contest duration must be at least 10 minutes.', 400);
  }

  const problemObjectIds = payload.problemIds.map((p) => p.problemId);
  const foundProblems = await Problem.countDocuments({
    _id: { $in: problemObjectIds },
    isPublished: true,
  });
  if (foundProblems !== new Set(problemObjectIds).size) {
    throw new AppError('One or more selected problems do not exist.', 400);
  }

  const baseSlug = payload.slug || slugify(payload.title);
  let slug = baseSlug;
  if (await Contest.findOne({ slug })) {
    slug = `${baseSlug}-${Date.now().toString(36)}`;
  }

  const contest = await Contest.create({
    title: payload.title,
    slug,
    description: payload.description,
    startTime: start,
    endTime: end,
    durationMinutes,
    problemIds: payload.problemIds.map((p, idx) => ({
      problemId: p.problemId,
      points: p.points ?? 100,
      order: p.order ?? idx,
    })),
    scoringRules: payload.scoringRules || {},
    createdBy: userId,
    status: computeContestStatus({ startTime: start, endTime: end }),
  });

  return contest;
}

async function registerForContest(contestId, userId) {
  const contest = await Contest.findById(contestId);
  if (!contest) {
    throw new AppError('Contest not found.', 404);
  }

  const now = new Date();
  const status = computeContestStatus(contest, now);
  if (status === 'completed') {
    throw new AppError('Registration is closed because this contest has ended.', 400);
  }

  const existing = await ContestParticipant.findOne({ contestId, userId });
  if (existing) {
    throw new AppError('You are already registered for this contest.', 409);
  }

  const participant = await ContestParticipant.create({
    contestId,
    userId,
    registeredAt: now,
  });

  return participant;
}

async function getContestLeaderboard(contestId, queryParams) {
  const contest = await Contest.findById(contestId).select('_id title startTime endTime').lean();
  if (!contest) {
    throw new AppError('Contest not found.', 404);
  }

  const page = Math.max(1, Number(queryParams.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(queryParams.limit) || 25));
  const skip = (page - 1) * limit;

  const [participants, total] = await Promise.all([
    ContestParticipant.find({ contestId })
      .populate('userId', 'username avatar')
      .sort({ score: -1, penalty: 1, registeredAt: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ContestParticipant.countDocuments({ contestId }),
  ]);

  const rankings = participants.map((p, idx) => ({
    rank: skip + idx + 1,
    userId: p.userId?._id,
    username: p.userId?.username || 'unknown',
    avatar: p.userId?.avatar || '',
    score: p.score,
    penalty: p.penalty,
    solvedCount: (p.solvedProblems || []).filter((sp) => sp.pointsEarned > 0).length,
    solvedProblems: p.solvedProblems || [],
  }));

  return {
    contestId,
    status: computeContestStatus(contest),
    rankings,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getContestSubmissions(contestId, queryParams) {
  const contest = await Contest.findById(contestId).select('_id').lean();
  if (!contest) {
    throw new AppError('Contest not found.', 404);
  }

  const page = Math.max(1, Number(queryParams.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(queryParams.limit) || 20));
  const skip = (page - 1) * limit;

  const [submissions, total] = await Promise.all([
    Submission.find({ contestId })
      .select('-sourceCode')
      .populate('userId', 'username')
      .populate('problemId', 'title slug difficulty')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Submission.countDocuments({ contestId }),
  ]);

  return {
    submissions,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

module.exports = {
  computeContestStatus,
  listContests,
  getContestById,
  createContest,
  registerForContest,
  getContestLeaderboard,
  getContestSubmissions,
};
