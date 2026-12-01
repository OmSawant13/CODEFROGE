const {
  Problem,
  ProblemTestCase,
  Submission,
  User,
  Contest,
  ContestParticipant,
} = require('../models');
const { PROBLEM_POINTS } = require('../utils/constants');
const { env } = require('../config/env');
const AppError = require('../utils/AppError');
const { judge } = require('../judge');
const { normalizeOutput } = require('../judge/checker');
const { emitToUser, emitToContest } = require('../config/socket');

function isSameCalendarDay(a, b) {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

function isYesterday(prev, curr) {
  const yesterday = new Date(Date.UTC(curr.getUTCFullYear(), curr.getUTCMonth(), curr.getUTCDate() - 1));
  return isSameCalendarDay(prev, yesterday);
}

async function runSampleTests({ problemId, language, sourceCode, customInput }) {
  const problem = await Problem.findOne({ _id: problemId, isPublished: true }).select('+checker').lean();
  if (!problem) {
    throw new AppError('Problem not found.', 404);
  }

  const cases =
    customInput !== undefined
      ? [{ input: customInput, expectedOutput: null }]
      : problem.sampleTestCases || [];

  if (cases.length === 0) {
    throw new AppError('No sample test cases configured for this problem.', 400);
  }

  const outcome = await judge({
    language,
    sourceCode,
    testCases: cases.map((tc) => ({ input: tc.input, expectedOutput: tc.expectedOutput })),
    timeLimitSec: problem.timeLimit,
    memoryLimitKb: problem.memoryLimit,
    signature: problem.signature || null,
    checker: problem.checker || null,
    stopOnFirstFailure: false, // show every sample result in the editor
  });

  if (outcome.verdict === 'Compilation Error') {
    return {
      verdict: outcome.verdict,
      passedTestCases: 0,
      totalTestCases: cases.length,
      executionTime: 0,
      memoryUsed: 0,
      compileOutput: outcome.compileOutput,
      results: [
        {
          caseIndex: 1,
          input: cases[0].input,
          expectedOutput: cases[0].expectedOutput,
          actualOutput: '',
          stderr: '',
          compileOutput: outcome.compileOutput,
          errorMessage: '',
          verdict: 'Compilation Error',
          passed: false,
          executionTime: 0,
          memoryUsed: 0,
        },
      ],
    };
  }

  return {
    verdict: outcome.verdict,
    passedTestCases: outcome.passed,
    totalTestCases: cases.length,
    executionTime: outcome.timeMs,
    memoryUsed: outcome.memoryKb,
    compileOutput: '',
    results: outcome.cases.map((c, i) => ({
      caseIndex: i + 1,
      input: cases[i].input,
      expectedOutput: cases[i].expectedOutput,
      // Function problems: the returned value; classic problems: everything printed.
      actualOutput: c.output,
      // What the user printed themselves (debug output) in function problems.
      stdout: problem.signature ? c.stdout : '',
      stderr: c.stderr,
      compileOutput: '',
      errorMessage: c.status === 'ok' ? '' : c.verdict,
      verdict: c.verdict,
      passed: c.verdict === 'Accepted',
      executionTime: c.timeMs,
      memoryUsed: c.memoryKb,
    })),
  };
}

async function applyUserSolveRewards(userId, problem) {
  const diffFieldMap = {
    Easy: 'easySolved',
    Medium: 'mediumSolved',
    Hard: 'hardSolved',
  };
  const diffField = diffFieldMap[problem.difficulty] || 'easySolved';
  const points = PROBLEM_POINTS[problem.difficulty] || 10;

  // Atomic guard prevents duplicate points/solved increments on concurrent AC submissions
  const updatedUser = await User.findOneAndUpdate(
    { _id: userId, solvedProblemIds: { $ne: problem._id } },
    {
      $addToSet: { solvedProblemIds: problem._id },
      $inc: {
        totalSolved: 1,
        [diffField]: 1,
        totalPoints: points,
      },
    },
    { new: true }
  );

  // Always update streak on any Accepted submission
  const userForStreak = updatedUser || (await User.findById(userId));
  if (userForStreak) {
    const now = new Date();
    const prev = userForStreak.lastSolvedDate;
    if (!prev) {
      userForStreak.currentStreak = 1;
    } else if (isSameCalendarDay(prev, now)) {
      // Streak already counted today
      if (userForStreak.currentStreak === 0) userForStreak.currentStreak = 1;
    } else if (isYesterday(prev, now)) {
      userForStreak.currentStreak += 1;
    } else {
      userForStreak.currentStreak = 1;
    }
    userForStreak.longestStreak = Math.max(
      userForStreak.longestStreak,
      userForStreak.currentStreak
    );
    userForStreak.lastSolvedDate = now;
    await userForStreak.save();
  }
}

async function updateContestScore(submission, problemId) {
  if (!submission.contestId) return;

  const contest = await Contest.findById(submission.contestId).lean();
  if (!contest) return;

  const participant = await ContestParticipant.findOne({
    contestId: contest._id,
    userId: submission.userId,
  });
  if (!participant) return;

  const contestProblem = (contest.problemIds || []).find(
    (p) => p.problemId.toString() === problemId.toString()
  );
  if (!contestProblem) return;

  let entry = participant.solvedProblems.find(
    (sp) => sp.problemId.toString() === problemId.toString()
  );

  // Already solved in this contest -> do not double count score or penalty
  if (entry && entry.pointsEarned > 0) {
    return;
  }

  if (!entry) {
    participant.solvedProblems.push({
      problemId,
      pointsEarned: 0,
      wrongAttempts: 0,
    });
    entry = participant.solvedProblems[participant.solvedProblems.length - 1];
  }

  if (submission.verdict === 'Accepted') {
    const minutesElapsed = Math.max(
      0,
      Math.floor((submission.submittedAt.getTime() - new Date(contest.startTime).getTime()) / 60000)
    );
    const wrongPenalty =
      entry.wrongAttempts * (contest.scoringRules?.penaltyMinutesPerWrongSubmission ?? 5);

    entry.pointsEarned = contestProblem.points;
    entry.solvedAt = submission.submittedAt;
    participant.score += contestProblem.points;
    participant.penalty += minutesElapsed + wrongPenalty;
  } else if (submission.verdict !== 'Compilation Error' && submission.verdict !== 'Internal Error') {
    entry.wrongAttempts += 1;
  }

  await participant.save();

  // Recompute ranks for this contest
  const sorted = await ContestParticipant.find({ contestId: contest._id })
    .sort({ score: -1, penalty: 1, registeredAt: 1 })
    .populate('userId', 'username avatar');

  const bulkOps = sorted.map((doc, idx) => ({
    updateOne: {
      filter: { _id: doc._id },
      update: { $set: { rank: idx + 1 } },
    },
  }));
  if (bulkOps.length > 0) {
    await ContestParticipant.bulkWrite(bulkOps);
  }

  emitToContest(contest._id, 'contest:leaderboardUpdate', {
    contestId: contest._id.toString(),
  });
}

async function processSubmissionJob(submissionId) {
  const submission = await Submission.findOneAndUpdate(
    { _id: submissionId, verdict: 'Pending' },
    { verdict: 'Running' },
    { new: true }
  );
  if (!submission) return;

  const problem = await Problem.findById(submission.problemId).select('+checker').lean();
  if (!problem) {
    submission.verdict = 'Internal Error';
    submission.errorMessage = 'Problem no longer exists.';
    await submission.save();
    return;
  }

  emitToUser(submission.userId, 'submission:update', {
    submissionId: submission._id.toString(),
    verdict: 'Running',
    totalTestCases: submission.totalTestCases,
  });

  // Load isolated hidden test cases (never exposed in API responses)
  let testCases = await ProblemTestCase.find({ problemId: problem._id })
    .sort({ order: 1, createdAt: 1 })
    .lean();

  if (testCases.length === 0) {
    testCases = problem.sampleTestCases || [];
  }

  let outcome;
  try {
    outcome = await judge({
      language: submission.language,
      sourceCode: submission.sourceCode,
      testCases,
      timeLimitSec: problem.timeLimit,
      memoryLimitKb: problem.memoryLimit,
      signature: problem.signature || null,
      checker: problem.checker || null,
      stopOnFirstFailure: true, // like LeetCode/Codeforces: stop at the first failing test
      // Stream per-test progress so the editor can fill its progress bar test by test.
      onProgress: ({ index, total, verdict }) =>
        emitToUser(submission.userId, 'submission:progress', {
          submissionId: submission._id.toString(),
          done: index + 1,
          total,
          verdict,
        }),
    });
  } catch (err) {
    // Infrastructure failure (Docker down, image missing...), not the user's fault.
    console.error(`Judge failed for submission ${submission._id}:`, err);
    submission.verdict = 'Internal Error';
    submission.errorMessage = 'The judge is temporarily unavailable. Please resubmit.';
    await submission.save();
    emitToUser(submission.userId, 'submission:update', {
      submissionId: submission._id.toString(),
      verdict: submission.verdict,
    });
    return;
  }

  const finalVerdict = outcome.verdict;
  const failedCase =
    outcome.failedTestIndex === null ? null : outcome.cases[outcome.failedTestIndex];

  // Hidden test data must never leak. In contests we show no program output at all, because
  // printing the input to stderr would otherwise reveal hidden tests. In practice mode we
  // show the first 1 KB of stderr so runtime errors are debuggable.
  let errorMessage = '';
  if (failedCase && failedCase.verdict !== 'Wrong Answer') {
    errorMessage = submission.contestId
      ? `${failedCase.verdict} on test ${outcome.failedTestIndex + 1}.`
      : failedCase.stderr.slice(0, 1024) || `${failedCase.verdict} on test ${outcome.failedTestIndex + 1}.`;
  }

  submission.verdict = finalVerdict;
  submission.passedTestCases = outcome.passed;
  submission.totalTestCases = testCases.length;
  submission.failedTestCase = outcome.failedTestIndex;
  submission.executionTime = outcome.timeMs;
  submission.memoryUsed = outcome.memoryKb;
  submission.compileOutput = outcome.compileOutput;
  submission.errorMessage = errorMessage;
  await submission.save();

  // Update problem submission & acceptance rate metrics
  const updatedProblem = await Problem.findByIdAndUpdate(
    problem._id,
    {
      $inc: {
        totalSubmissions: 1,
        acceptedSubmissions: finalVerdict === 'Accepted' ? 1 : 0,
      },
    },
    { new: true }
  );

  if (updatedProblem && updatedProblem.totalSubmissions > 0) {
    updatedProblem.acceptanceRate = Number(
      ((updatedProblem.acceptedSubmissions / updatedProblem.totalSubmissions) * 100).toFixed(1)
    );
    await updatedProblem.save();
  }

  if (finalVerdict === 'Accepted') {
    await applyUserSolveRewards(submission.userId, problem);
  }

  if (submission.contestId) {
    await updateContestScore(submission, problem._id);
  }

  emitToUser(submission.userId, 'submission:update', {
    submissionId: submission._id.toString(),
    verdict: submission.verdict,
    passedTestCases: submission.passedTestCases,
    totalTestCases: submission.totalTestCases,
    executionTime: submission.executionTime,
    memoryUsed: submission.memoryUsed,
  });
}

async function submitSolution({ userId, problemId, contestId = null, language, sourceCode }) {
  const problem = await Problem.findOne({ _id: problemId, isPublished: true }).lean();
  if (!problem) {
    throw new AppError('Problem not found.', 404);
  }

  if (contestId) {
    const contest = await Contest.findById(contestId).lean();
    if (!contest) {
      throw new AppError('Contest not found.', 404);
    }
    const now = new Date();
    if (now < new Date(contest.startTime) || now > new Date(contest.endTime)) {
      throw new AppError('Contest is not currently live.', 400);
    }
    const problemInContest = (contest.problemIds || []).some(
      (p) => p.problemId.toString() === problemId.toString()
    );
    if (!problemInContest) {
      throw new AppError('Problem does not belong to this contest.', 400);
    }
    const participant = await ContestParticipant.findOne({ contestId, userId }).lean();
    if (!participant) {
      throw new AppError('You must register for the contest before submitting.', 403);
    }
  }

  const hiddenCount = await ProblemTestCase.countDocuments({ problemId });
  const totalTestCases = hiddenCount > 0 ? hiddenCount : (problem.sampleTestCases || []).length;

  const submission = await Submission.create({
    userId,
    problemId,
    contestId: contestId || null,
    language,
    sourceCode,
    verdict: 'Pending',
    totalTestCases,
    submittedAt: new Date(),
  });

  // Trigger async non-blocking execution pipeline (tests invoke processSubmissionJob deterministically)
  if (env.nodeEnv !== 'test') {
    setImmediate(() => {
      processSubmissionJob(submission._id).catch((err) => {
        console.error(`Submission job ${submission._id} failed:`, err);
      });
    });
  }

  return submission;
}

async function listSubmissions(userId, queryParams) {
  const page = Math.max(1, Number(queryParams.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(queryParams.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = { userId };
  if (queryParams.problemId) filter.problemId = queryParams.problemId;
  if (queryParams.language) filter.language = queryParams.language;
  if (queryParams.verdict) filter.verdict = queryParams.verdict;

  const [submissions, total] = await Promise.all([
    Submission.find(filter)
      .select('-sourceCode')
      .populate('problemId', 'title slug difficulty')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Submission.countDocuments(filter),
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

async function getSubmissionById(submissionId, requestingUser) {
  const submission = await Submission.findById(submissionId)
    .populate('problemId', 'title slug difficulty')
    .lean();

  if (!submission) {
    throw new AppError('Submission not found.', 404);
  }

  const isOwner = submission.userId.toString() === requestingUser._id.toString();
  const isAdmin = requestingUser.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You do not have permission to view this submission.', 403);
  }

  if (submission.verdict === 'Accepted') {
    submission.stats = await acceptedStats(submission);
  }
  return submission;
}

/**
 * LeetCode-style "beats X%": share of other accepted submissions to the same problem in the
 * same language that were slower (or used more memory) than this one.
 */
async function acceptedStats(submission) {
  const peers = {
    problemId: submission.problemId._id || submission.problemId,
    language: submission.language,
    verdict: 'Accepted',
    _id: { $ne: submission._id },
  };
  const [others, slower, heavier] = await Promise.all([
    Submission.countDocuments(peers),
    Submission.countDocuments({ ...peers, executionTime: { $gt: submission.executionTime } }),
    Submission.countDocuments({ ...peers, memoryUsed: { $gt: submission.memoryUsed } }),
  ]);
  const pct = (n) => (others === 0 ? 100 : Math.round((n / others) * 1000) / 10);
  return { acceptedSubmissions: others + 1, runtimeBeats: pct(slower), memoryBeats: pct(heavier) };
}

module.exports = {
  normalizeOutput,
  runSampleTests,
  submitSolution,
  processSubmissionJob,
  listSubmissions,
  getSubmissionById,
};
