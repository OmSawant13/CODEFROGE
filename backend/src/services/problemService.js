const { Problem, ProblemTestCase, Bookmark, Discussion, Submission } = require('../models');
const AppError = require('../utils/AppError');

function slugifyTitle(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function listProblems(queryParams, user = null) {
  const page = Math.max(1, Number(queryParams.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(queryParams.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = {};
  if (user?.role !== 'admin' || queryParams.includeUnpublished !== 'true') {
    filter.isPublished = true;
  }

  if (queryParams.difficulty && ['Easy', 'Medium', 'Hard'].includes(queryParams.difficulty)) {
    filter.difficulty = queryParams.difficulty;
  }

  if (queryParams.topic) {
    filter.tags = queryParams.topic;
  }

  if (queryParams.search && queryParams.search.trim()) {
    const escaped = queryParams.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { slug: { $regex: escaped, $options: 'i' } },
      { tags: { $regex: escaped, $options: 'i' } },
    ];
  }

  const solvedSet = new Set((user?.solvedProblemIds || []).map((id) => id.toString()));

  if (user && queryParams.status === 'solved') {
    filter._id = { $in: Array.from(solvedSet) };
  } else if (user && queryParams.status === 'unsolved') {
    filter._id = { $nin: Array.from(solvedSet) };
  }

  let sortStage = { order: 1, createdAt: 1 };
  if (queryParams.sort === 'difficulty_asc') {
    sortStage = { difficultyRank: 1, order: 1 };
  } else if (queryParams.sort === 'difficulty_desc') {
    sortStage = { difficultyRank: -1, order: 1 };
  } else if (queryParams.sort === 'acceptance_desc') {
    sortStage = { acceptanceRate: -1, createdAt: 1 };
  } else if (queryParams.sort === 'acceptance_asc') {
    sortStage = { acceptanceRate: 1, createdAt: 1 };
  } else if (queryParams.sort === 'newest') {
    sortStage = { createdAt: -1 };
  }

  const needsDifficultySort =
    queryParams.sort === 'difficulty_asc' || queryParams.sort === 'difficulty_desc';

  let problems;
  let total;

  if (needsDifficultySort) {
    const pipeline = [
      { $match: filter },
      {
        $addFields: {
          difficultyRank: {
            $switch: {
              branches: [
                { case: { $eq: ['$difficulty', 'Easy'] }, then: 1 },
                { case: { $eq: ['$difficulty', 'Medium'] }, then: 2 },
                { case: { $eq: ['$difficulty', 'Hard'] }, then: 3 },
              ],
              default: 4,
            },
          },
        },
      },
      { $sort: sortStage },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
          description: 0,
          editorial: 0,
          starterCode: 0,
          sampleTestCases: 0,
          examples: 0,
          difficultyRank: 0,
          // Aggregations ignore select:false on the schema, so hide author-only fields here too.
          checker: 0,
          signature: 0,
          hints: 0,
          constraints: 0,
        },
      },
    ];

    [problems, total] = await Promise.all([
      Problem.aggregate(pipeline),
      Problem.countDocuments(filter),
    ]);
  } else {
    [problems, total] = await Promise.all([
      Problem.find(filter)
        .select('title slug difficulty tags acceptanceRate totalSubmissions acceptedSubmissions isPublished createdAt order pathDay pathTopic')
        .sort(sortStage)
        .skip(skip)
        .limit(limit)
        .lean(),
      Problem.countDocuments(filter),
    ]);
  }

  let attemptedSet = new Set();
  let bookmarkedSet = new Set();

  if (user && problems.length > 0) {
    const problemIds = problems.map((p) => p._id);
    const [attemptedIds, bookmarkedIds] = await Promise.all([
      Submission.distinct('problemId', { userId: user._id, problemId: { $in: problemIds } }),
      Bookmark.distinct('problemId', { userId: user._id, problemId: { $in: problemIds } }),
    ]);
    attemptedSet = new Set(attemptedIds.map((id) => id.toString()));
    bookmarkedSet = new Set(bookmarkedIds.map((id) => id.toString()));
  }

  const enriched = problems.map((problem) => {
    const idStr = problem._id.toString();
    let userStatus = 'todo';
    if (solvedSet.has(idStr)) userStatus = 'solved';
    else if (attemptedSet.has(idStr)) userStatus = 'attempted';

    return {
      ...problem,
      solved: solvedSet.has(idStr),
      userStatus,
      bookmarked: bookmarkedSet.has(idStr),
    };
  });

  return {
    problems: enriched,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getProblemBySlug(slug, user = null) {
  const filter = { slug: slug.toLowerCase() };
  if (user?.role !== 'admin') {
    filter.isPublished = true;
  }

  const problem = await Problem.findOne(filter)
    .populate('createdBy', 'username avatar')
    .lean();

  if (!problem) {
    throw new AppError('Problem not found.', 404);
  }

  let solved = false;
  let bookmarked = false;

  if (user) {
    solved = (user.solvedProblemIds || []).some(
      (id) => id.toString() === problem._id.toString()
    );
    const bm = await Bookmark.findOne({ userId: user._id, problemId: problem._id }).lean();
    bookmarked = Boolean(bm);
  }

  return {
    ...problem,
    solved,
    bookmarked,
  };
}

async function createProblem(payload, userId) {
  const { hiddenTestCases = [], ...problemData } = payload;
  const slug = problemData.slug || slugifyTitle(problemData.title);

  const existing = await Problem.findOne({ slug });
  if (existing) {
    throw new AppError(`A problem with slug "${slug}" already exists.`, 409);
  }

  const problem = await Problem.create({
    ...problemData,
    slug,
    createdBy: userId,
  });

  if (hiddenTestCases.length > 0) {
    await ProblemTestCase.insertMany(
      hiddenTestCases.map((tc, idx) => ({
        problemId: problem._id,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        order: tc.order ?? idx,
        weight: tc.weight ?? 1,
        isHidden: true,
      }))
    );
  }

  return problem;
}

async function updateProblem(problemId, payload) {
  const { hiddenTestCases, ...updates } = payload;

  const problem = await Problem.findByIdAndUpdate(problemId, updates, {
    new: true,
    runValidators: true,
  });

  if (!problem) {
    throw new AppError('Problem not found.', 404);
  }

  if (Array.isArray(hiddenTestCases)) {
    await ProblemTestCase.deleteMany({ problemId: problem._id });
    if (hiddenTestCases.length > 0) {
      await ProblemTestCase.insertMany(
        hiddenTestCases.map((tc, idx) => ({
          problemId: problem._id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          order: tc.order ?? idx,
          weight: tc.weight ?? 1,
          isHidden: true,
        }))
      );
    }
  }

  return problem;
}

async function deleteProblem(problemId) {
  const problem = await Problem.findByIdAndDelete(problemId);
  if (!problem) {
    throw new AppError('Problem not found.', 404);
  }

  await Promise.all([
    ProblemTestCase.deleteMany({ problemId }),
    Bookmark.deleteMany({ problemId }),
    Discussion.deleteMany({ problemId }),
  ]);
}

async function listHiddenTestCases(problemId) {
  const problem = await Problem.findById(problemId).select('_id title slug');
  if (!problem) {
    throw new AppError('Problem not found.', 404);
  }
  const testCases = await ProblemTestCase.find({ problemId }).sort({ order: 1, createdAt: 1 }).lean();
  return { problem, testCases };
}

async function addHiddenTestCases(problemId, testCases) {
  const problem = await Problem.findById(problemId).select('_id');
  if (!problem) {
    throw new AppError('Problem not found.', 404);
  }

  const existingCount = await ProblemTestCase.countDocuments({ problemId });
  const docs = await ProblemTestCase.insertMany(
    testCases.map((tc, idx) => ({
      problemId,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
      order: tc.order ?? existingCount + idx,
      weight: tc.weight ?? 1,
      isHidden: true,
    }))
  );

  return docs;
}

async function deleteHiddenTestCase(problemId, tcId) {
  const deleted = await ProblemTestCase.findOneAndDelete({ _id: tcId, problemId });
  if (!deleted) {
    throw new AppError('Test case not found.', 404);
  }
}

module.exports = {
  listProblems,
  getProblemBySlug,
  createProblem,
  updateProblem,
  deleteProblem,
  listHiddenTestCases,
  addHiddenTestCases,
  deleteHiddenTestCase,
};
