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
const PATH = require('./path');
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

const inputLineCount = (signature) => (signature.kind === 'design' ? 2 : signature.params.length);

/** How LeetCode shows an example: nums = [2,7,11,15], target = 9 (design: the two input lines) */
function displayArgs(signature, args) {
  if (signature.kind === 'design') return args.map((a) => JSON.stringify(a)).join('\n');
  return signature.params
    .filter((p) => !p.hidden)
    .map((p) => `${p.name} = ${JSON.stringify(args[signature.params.indexOf(p)])}`)
    .join(', ');
}

function checkPackage(pkg, file) {
  for (const key of REQUIRED) {
    if (pkg[key] === undefined) throw new Error(`${file}: missing "${key}"`);
  }
  if (!/^[a-z0-9-]+$/.test(pkg.slug)) throw new Error(`${file}: bad slug ${pkg.slug}`);
  if (!DIFFICULTIES.includes(pkg.difficulty)) throw new Error(`${file}: bad difficulty ${pkg.difficulty}`);
  for (const t of pkg.tags) {
    if (!PROBLEM_CATEGORIES.includes(t)) throw new Error(`${file}: unknown tag "${t}" (add it to PROBLEM_CATEGORIES)`);
  }
  validateSignature(pkg.signature);
  for (const ex of pkg.examples) {
    if (!Array.isArray(ex.args) || ex.args.length !== inputLineCount(pkg.signature)) {
      throw new Error(`${file}: every example needs ${inputLineCount(pkg.signature)} input values`);
    }
  }
}

async function buildOne(pkg, file) {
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

  // A custom checker must accept the reference's own answers.
  const checker = pkg.checker ? pkg.checker.toString() : '';
  if (checker) {
    const fn = new Function(`return (${checker});`)();
    hiddenArgs.forEach((args, i) => {
      const ref = JSON.parse(outputs[i]);
      if (!fn(args, ref, ref)) throw new Error(`${pkg.slug}: checker rejects the reference answer on test ${i + 1}`);
    });
  }

  // The outputs written in the statement must agree with the reference.
  pkg.examples.forEach((ex, i) => {
    if (ex.output === undefined) return;
    const ok = checker
      ? new Function(`return (${checker});`)()(ex.args, ex.output, JSON.parse(outputs[i]))
      : jsonOutputsMatch(outputs[i], JSON.stringify(ex.output), signature.compareMode);
    if (!ok) {
      throw new Error(`${pkg.slug}: example ${i + 1} says ${JSON.stringify(ex.output)} but the reference returns ${outputs[i]}`);
    }
  });

  const step = PATH[pkg.slug];
  const build = {
    slug: pkg.slug,
    order: step ? step.order : 10000,
    pathDay: step ? step.day : null,
    pathTopic: step ? step.topic : '',
    title: pkg.title,
    difficulty: pkg.difficulty,
    tags: pkg.tags,
    leetcodeUrl: pkg.leetcode || '',
    description: pkg.statement,
    constraints: pkg.constraints || [],
    signature,
    checker,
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

/** Each file in problems/set exports one package or an array of packages. */
function loadPackages() {
  const out = [];
  for (const file of fs.readdirSync(SET_DIR).filter((f) => f.endsWith('.js')).sort()) {
    const mod = require(path.join(SET_DIR, file));
    for (const pkg of Array.isArray(mod) ? mod : [mod]) out.push({ pkg, file });
  }
  const seen = new Set();
  for (const { pkg, file } of out) {
    if (seen.has(pkg.slug)) throw new Error(`${file}: duplicate slug ${pkg.slug}`);
    seen.add(pkg.slug);
  }
  return out;
}

async function main() {
  if (!(await isSandboxAvailable())) {
    console.error('Sandbox image not found. Start Docker and run `npm run sandbox:build`.');
    process.exit(1);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const only = process.argv.slice(2);
  const all = loadPackages().filter(
    ({ pkg, file }) => only.length === 0 || only.includes(pkg.slug) || only.includes(file.replace(/\.js$/, ''))
  );

  let failed = 0;
  for (const { pkg, file } of all) {
    try {
      const s = await buildOne(pkg, file);
      console.log(`ok    ${s.slug.padEnd(50)} ${String(s.tests).padStart(3)} tests  slowest ${s.peakMs} ms`);
    } catch (err) {
      failed += 1;
      console.log(`FAIL  ${pkg.slug || file}\n      ${err.message}`);
    }
  }
  console.log(failed ? `\n${failed} of ${all.length} problems failed.` : `\nBuilt ${all.length} problems into problems/build/.`);
  process.exit(failed ? 1 : 0);
}

main();
