/**
 * Problem build pipeline (like Codeforces Polygon, much smaller):
 *
 *   problems/set/<slug>.js   source package written by an author
 *        │  examples + edge cases + seeded random/max-size generator
 *        ▼
 *   run the reference solution in the sandbox  →  expected outputs
 *        │  checks every example's stated output agrees with the reference
 *        ▼
 *   problems/build/<slug>.json   ready to seed (statement, starter code, samples, hidden tests)
 *
 * Usage:  npm run problems:build            build everything
 *         npm run problems:build -- two-sum  build one problem
 * Needs Docker and the sandbox image.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { makeRng } = require('./_lib');
const { judge } = require('../src/judge');
const { isSandboxAvailable } = require('../src/judge/sandbox');
const { starterCodes } = require('../src/judge/harness');
const { validateSignature } = require('../src/judge/harness/types');
const { jsonOutputsMatch } = require('../src/judge/checker');
const { PROBLEM_CATEGORIES, DIFFICULTIES } = require('../src/utils/constants');

const SET_DIR = path.join(__dirname, 'set');
const OUT_DIR = path.join(__dirname, 'build');

const REQUIRED = ['slug', 'title', 'difficulty', 'tags', 'statement', 'signature', 'examples', 'reference'];

function seedFor(slug) {
  return crypto.createHash('sha256').update(slug).digest().readUInt32LE(0);
}

const toInput = (args) => args.map((a) => JSON.stringify(a)).join('\n');

/** How LeetCode shows an example: nums = [2,7,11,15], target = 9 */
function displayArgs(signature, args) {
  return signature.params.map((p, i) => `${p.name} = ${JSON.stringify(args[i])}`).join(', ');
}

function checkPackage(pkg, file) {
  for (const key of REQUIRED) {
    if (pkg[key] === undefined) throw new Error(`${file}: missing "${key}"`);
  }
  if (`${pkg.slug}.js` !== file) throw new Error(`${file}: slug "${pkg.slug}" must match the file name`);
  if (!DIFFICULTIES.includes(pkg.difficulty)) throw new Error(`${file}: bad difficulty ${pkg.difficulty}`);
  for (const t of pkg.tags) {
    if (!PROBLEM_CATEGORIES.includes(t)) throw new Error(`${file}: unknown tag "${t}" (add it to PROBLEM_CATEGORIES)`);
  }
  validateSignature(pkg.signature);
  for (const ex of pkg.examples) {
    if (!Array.isArray(ex.args) || ex.args.length !== pkg.signature.params.length) {
      throw new Error(`${file}: every example needs args matching the ${pkg.signature.params.length} parameters`);
    }
  }
}

async function buildOne(file) {
  const pkg = require(path.join(SET_DIR, file));
  checkPackage(pkg, file);
  const { signature } = pkg;
  const rng = makeRng(seedFor(pkg.slug));

  const exampleArgs = pkg.examples.map((e) => e.args);
  const hiddenArgs = [...exampleArgs, ...(pkg.edgeCases || []), ...(pkg.generate ? pkg.generate(rng) : [])];

  // One sandbox run of the reference over every test computes all expected outputs.
  const all = hiddenArgs.map((args) => ({ input: toInput(args), expectedOutput: null }));
  const started = Date.now();
  const r = await judge({
    language: 'python',
    sourceCode: pkg.reference,
    signature,
    testCases: all,
    timeLimitSec: pkg.timeLimit || 2,
    memoryLimitKb: pkg.memoryLimit || 256000,
  });
  if (r.verdict !== 'Accepted') {
    const bad = r.cases.find((c) => c.verdict !== 'Accepted');
    throw new Error(
      `${pkg.slug}: reference solution failed (${r.verdict}) ${r.compileOutput || bad?.stderr?.slice(0, 500) || ''}`
    );
  }
  const outputs = r.cases.map((c) => c.output);

  // The outputs written in the statement must agree with the reference.
  pkg.examples.forEach((ex, i) => {
    if (ex.output !== undefined && !jsonOutputsMatch(outputs[i], JSON.stringify(ex.output), signature.compareMode)) {
      throw new Error(`${pkg.slug}: example ${i + 1} says ${JSON.stringify(ex.output)} but the reference returns ${outputs[i]}`);
    }
  });

  const build = {
    slug: pkg.slug,
    title: pkg.title,
    difficulty: pkg.difficulty,
    tags: pkg.tags,
    leetcodeUrl: pkg.leetcode || '',
    description: pkg.statement,
    constraints: pkg.constraints || [],
    signature,
    hints: pkg.hints || [],
    editorial: pkg.editorial || '',
    expectedTimeComplexity: pkg.complexity?.time || '',
    expectedSpaceComplexity: pkg.complexity?.space || '',
    timeLimit: pkg.timeLimit || 2,
    memoryLimit: pkg.memoryLimit || 256000,
    starterCode: starterCodes(signature),
    examples: pkg.examples.map((ex, i) => ({
      input: displayArgs(signature, ex.args),
      output: outputs[i],
      explanation: ex.explanation || '',
    })),
    sampleTestCases: exampleArgs.map((args, i) => ({ input: toInput(args), expectedOutput: outputs[i] })),
    hiddenTestCases: hiddenArgs.map((args, i) => ({ input: toInput(args), expectedOutput: outputs[i] })),
  };

  fs.writeFileSync(path.join(OUT_DIR, `${pkg.slug}.json`), JSON.stringify(build));
  return { slug: pkg.slug, tests: hiddenArgs.length, ms: Date.now() - started, peakMs: r.timeMs };
}

async function main() {
  if (!(await isSandboxAvailable())) {
    console.error('Sandbox image not found. Start Docker and run `npm run sandbox:build`.');
    process.exit(1);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const only = process.argv.slice(2);
  const files = fs
    .readdirSync(SET_DIR)
    .filter((f) => f.endsWith('.js'))
    .filter((f) => only.length === 0 || only.includes(f.replace(/\.js$/, '')))
    .sort();

  let failed = 0;
  for (const file of files) {
    try {
      const s = await buildOne(file);
      console.log(`ok    ${s.slug.padEnd(50)} ${String(s.tests).padStart(3)} tests  slowest ${s.peakMs} ms`);
    } catch (err) {
      failed += 1;
      console.log(`FAIL  ${file}\n      ${err.message}`);
    }
  }
  console.log(failed ? `\n${failed} of ${files.length} problems failed.` : `\nBuilt ${files.length} problems into problems/build/.`);
  process.exit(failed ? 1 : 0);
}

main();
