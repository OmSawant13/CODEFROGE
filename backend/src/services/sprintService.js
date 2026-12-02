const { Problem, User } = require('../models');
const { SPRINTS } = require('../utils/sprints');
const AppError = require('../utils/AppError');

/** slug -> { _id, slug, title, difficulty } for every published problem used by a sprint. */
async function problemIndex() {
  const slugs = SPRINTS.flatMap((s) => s.concepts.flatMap((c) => c.problems));
  const problems = await Problem.find({ slug: { $in: slugs }, isPublished: true })
    .select('slug title difficulty')
    .lean();
  return new Map(problems.map((p) => [p.slug, p]));
}

function solvedSet(user) {
  return new Set((user?.solvedProblemIds || []).map((id) => id.toString()));
}

function summarise(sprint, index, solved) {
  const problems = sprint.concepts.flatMap((c) => c.problems).map((s) => index.get(s)).filter(Boolean);
  const solvedCount = problems.filter((p) => solved.has(p._id.toString())).length;
  return {
    id: sprint.id,
    label: sprint.label,
    title: sprint.title,
    audience: sprint.audience,
    rounds: sprint.rounds,
    days: sprint.days,
    conceptCount: sprint.concepts.length,
    problemCount: problems.length,
    solvedCount,
    completed: problems.length > 0 && solvedCount === problems.length,
  };
}

function serializeLessonProgress(user) {
  if (!user?.lessonProgress) return {};
  return user.lessonProgress instanceof Map
    ? Object.fromEntries(user.lessonProgress.entries())
    : { ...user.lessonProgress };
}

/** All levels with their own counts plus cumulative counts (each level includes the ones below). */
async function listSprints(user) {
  const [index, solved] = [await problemIndex(), solvedSet(user)];
  let totalProblems = 0;
  let totalSolved = 0;
  return SPRINTS.map((s) => {
    const summary = summarise(s, index, solved);
    totalProblems += summary.problemCount;
    totalSolved += summary.solvedCount;
    return { ...summary, cumulativeProblemCount: totalProblems, cumulativeSolvedCount: totalSolved };
  });
}

/**
 * Concepts unlock in order: concept 1 is always open; concept N+1 opens once concept N's
 * checkpoint problem is Accepted. Decided here on the server, from the user's solved problems.
 * Guests can open the first concept only.
 */
async function getSprint(id, user) {
  const at = SPRINTS.findIndex((s) => s.id === id);
  if (at === -1) throw new AppError('Sprint not found.', 404);
  const [index, solved] = [await problemIndex(), solvedSet(user)];
  const sprint = SPRINTS[at];

  let previousPassed = true;
  const concepts = sprint.concepts.map((c, i) => {
    const problems = c.problems
      .map((slug) => index.get(slug))
      .filter(Boolean)
      .map((p) => ({ ...p, day: c.problemDays[p.slug], solved: solved.has(p._id.toString()) }));
    const checkpoint =
      problems.find((p) => p.slug === c.checkpoint) ||
      problems.find((p) => p.difficulty === 'Medium') ||
      problems[problems.length - 1] ||
      null;
    const unlocked = i === 0 || (Boolean(user) && previousPassed);
    const passed = Boolean(checkpoint && checkpoint.solved);
    previousPassed = unlocked && passed;
    return {
      id: c.id,
      name: c.name,
      days: c.days,
      schedule: c.schedule,
      learn: c.learn,
      problems,
      solvedCount: problems.filter((p) => p.solved).length,
      checkpoint,
      unlocked,
      passed,
    };
  });

  return {
    ...summarise(sprint, index, solved),
    concepts,
    lessonProgress: serializeLessonProgress(user),
    // Levels below this one, so the page can show "builds on 3 LPA (12/34 solved)".
    previous: SPRINTS.slice(0, at).map((s) => summarise(s, index, solved)),
    next: SPRINTS[at + 1] ? { id: SPRINTS[at + 1].id, label: SPRINTS[at + 1].label } : null,
  };
}

async function saveLessonProgress(sprintId, user, { conceptId, day, step }) {
  const sprint = SPRINTS.find((s) => s.id === sprintId);
  if (!sprint) throw new AppError('Sprint not found.', 404);
  const concept = sprint.concepts.find((c) => c.id === conceptId);
  if (!concept) throw new AppError('Concept not found in sprint.', 404);

  const dayNum = Number(day);
  const stepNum = Number(step);
  if (!Number.isInteger(dayNum) || dayNum < concept.days[0] || dayNum > concept.days[1]) {
    throw new AppError('Invalid lesson day.', 400);
  }
  if (!Number.isInteger(stepNum) || stepNum < 0 || stepNum > 100) {
    throw new AppError('Invalid lesson step.', 400);
  }

  const key = `${concept.id}_d${dayNum}`;
  await User.updateOne({ _id: user._id }, { $set: { [`lessonProgress.${key}`]: stepNum } });
  return { key, step: stepNum };
}

module.exports = { listSprints, getSprint, saveLessonProgress };
