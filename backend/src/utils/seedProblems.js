/**
 * Seeds the database from the built problem set (problems/build/*.json).
 *
 *   npm run problems:build   # generate tests + expected outputs (needs Docker)
 *   npm run seed             # load them into MongoDB (no Docker needed)
 *
 * Problems are upserted by slug, so re-running updates statements and replaces hidden tests.
 */
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const { env, validateEnv } = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const { User, Problem, ProblemTestCase } = require('../models');
const { ROLES } = require('./constants');

const BUILD_DIR = path.join(__dirname, '../../problems/build');

// Slugs from older versions of the seed that were renamed; hidden instead of deleted so old
// submissions keep pointing at a real problem.
const RETIRED_SLUGS = ['word-ladder-shortest-path'];

function loadBuiltProblems() {
  if (!fs.existsSync(BUILD_DIR)) return [];
  return fs
    .readdirSync(BUILD_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(BUILD_DIR, f), 'utf8')));
}

async function ensureAdmin() {
  let admin = await User.findOne({ role: ROLES.ADMIN });
  if (admin) return admin;
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@codeforge.dev';
  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345';
  admin = await User.create({
    username: 'runlane_admin',
    email,
    passwordHash: await bcrypt.hash(password, env.bcryptSaltRounds),
    role: ROLES.ADMIN,
    bio: 'Platform Administrator',
  });
  console.log(`Created seed admin user: ${email}`);
  return admin;
}

async function seedDatabase() {
  validateEnv();
  const problems = loadBuiltProblems();
  if (problems.length === 0) {
    console.error('No built problems found. Run `npm run problems:build` first (needs Docker).');
    process.exit(1);
  }

  await connectDB();
  const admin = await ensureAdmin();

  let created = 0;
  let updated = 0;
  for (const built of problems) {
    const { hiddenTestCases, ...rest } = built;
    // Function problems have no stdin "format" text; clear what older seeds stored.
    const fields = { inputFormat: '', outputFormat: '', ...rest };
    const existing = await Problem.findOne({ slug: fields.slug });
    let problem;
    if (existing) {
      await Problem.updateOne({ _id: existing._id }, { $set: { ...fields, isPublished: true } });
      problem = existing;
      updated += 1;
    } else {
      problem = await Problem.create({ ...fields, createdBy: admin._id });
      created += 1;
    }
    await ProblemTestCase.deleteMany({ problemId: problem._id });
    await ProblemTestCase.insertMany(
      hiddenTestCases.map((tc, idx) => ({
        problemId: problem._id,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        order: idx,
        weight: 1,
        isHidden: true,
      }))
    );
  }

  const retired = await Problem.updateMany({ slug: { $in: RETIRED_SLUGS } }, { $set: { isPublished: false } });

  console.log(
    `Seed complete: ${created} created, ${updated} updated, ${retired.modifiedCount} retired. ` +
      `${problems.length} problems from problems/build/.`
  );
  await disconnectDB();
}

if (require.main === module) {
  seedDatabase().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}

module.exports = { seedDatabase, loadBuiltProblems };
