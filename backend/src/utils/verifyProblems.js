/**
 * Judges every seed problem's reference solutions against its sample + hidden tests,
 * using the real sandbox. Run after editing problems or test data:
 *   npm run verify:problems
 *
 * Real judges (Codeforces Polygon, ICPC) do the same: a problem is only publishable when its
 * reference solution passes every test, which catches typos in expected outputs.
 */
const { SEED_PROBLEMS } = require('./seedProblems');
const { REFERENCE_SOLUTIONS } = require('./referenceSolutions');
const { judge } = require('../judge');
const { isSandboxAvailable } = require('../judge/sandbox');

async function main() {
  if (!(await isSandboxAvailable())) {
    console.error('Sandbox image not found. Start Docker and run `npm run sandbox:build`.');
    process.exit(1);
  }

  let failures = 0;
  for (const problem of SEED_PROBLEMS) {
    const tests = [
      ...problem.sampleTestCases,
      ...problem.hiddenTestCases,
    ].map((t) => ({ input: t.input, expectedOutput: t.expectedOutput }));

    const solutions = REFERENCE_SOLUTIONS[problem.slug] || {};
    const cells = [];
    if (Object.keys(solutions).length === 0) {
      failures += 1;
      cells.push('NO REFERENCE SOLUTION');
    }
    for (const [language, code] of Object.entries(solutions)) {
      const r = await judge({
        language,
        sourceCode: code,
        testCases: tests,
        timeLimitSec: problem.timeLimit || 2,
        memoryLimitKb: problem.memoryLimit || 256000,
      });
      const ok = r.verdict === 'Accepted';
      if (!ok) failures += 1;
      cells.push(`${language}:${ok ? 'OK' : `${r.verdict} (${r.passed}/${r.total})`}`);
    }
    console.log(`${problem.slug.padEnd(48)} ${tests.length} tests  ${cells.join('  ')}`);
  }

  console.log(failures === 0 ? '\nAll reference solutions pass.' : `\n${failures} failing reference solutions.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
