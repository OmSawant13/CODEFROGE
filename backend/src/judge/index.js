/**
 * Public entry point of the judge: turns raw executions into verdicts.
 *
 *   judge({ language, sourceCode, testCases, timeLimitSec, memoryLimitKb,
 *           stopOnFirstFailure, signature })
 *
 * testCases: [{ input, expectedOutput }]. `expectedOutput: null` means "just run it" (custom input
 * in the editor) and counts as passed if it ran cleanly.
 *
 * With a `signature` the problem is LeetCode-style: the user's Solution is wrapped by the harness,
 * inputs are JSON lines and outputs are compared as JSON values (see checker.js).
 * Without one it is a classic stdin/stdout problem.
 */
const executor = require('./executor');
const harness = require('./harness');
const { outputsMatch, jsonOutputsMatch } = require('./checker');

const VERDICT_BY_STATUS = {
  tle: 'Time Limit Exceeded',
  mle: 'Memory Limit Exceeded',
  ole: 'Output Limit Exceeded',
  re: 'Runtime Error',
  ie: 'Internal Error',
};

/** For function problems: pull the returned value out of stdout and fix error line numbers. */
function decorateRun(run, ctx) {
  if (!ctx.signature) return { ...run, output: run.stdout };
  const parsed = harness.parseResult(run.stdout);
  const stderr = harness.remapLines(run.stderr, ctx.language, ctx.lineOffset, ctx.userLineCount);
  const decorated = { ...run, stdout: parsed.userStdout, output: parsed.result, stderr };
  if (run.status === 'ok' && parsed.result === null) {
    // Exited cleanly but the driver never printed a result: the code called exit() itself.
    decorated.status = 're';
    decorated.stderr = `${stderr}\nYour program exited before ${ctx.signature.functionName || ctx.signature.className} returned. Remove exit() / sys.exit() / process.exit().`.trim();
  }
  return decorated;
}

/**
 * Problems with several correct answers (any peak, any valid ordering...) ship a checker:
 * the source of a JS function (args, output, expected) => boolean, written by the problem
 * author and stored with the problem. `expected` is the reference solution's answer.
 */
const checkerCache = new Map();
function compileChecker(source) {
  if (!checkerCache.has(source)) {
    checkerCache.set(source, new Function(`return (${source});`)());
  }
  return checkerCache.get(source);
}

function runChecker(source, run, testCase) {
  try {
    const args = String(testCase.input).split('\n').map((l) => JSON.parse(l));
    return Boolean(compileChecker(source)(args, JSON.parse(run.output), JSON.parse(testCase.expectedOutput)));
  } catch {
    return false;
  }
}

function verdictFor(run, testCase, signature, checker = null) {
  if (run.status !== 'ok') return VERDICT_BY_STATUS[run.status] || 'Internal Error';
  if (testCase.expectedOutput === null || testCase.expectedOutput === undefined) return 'Accepted';
  let ok;
  if (signature && checker) ok = runChecker(checker, run, testCase);
  else if (signature) ok = jsonOutputsMatch(run.output, testCase.expectedOutput, signature.compareMode || 'exact');
  else ok = outputsMatch(run.stdout, testCase.expectedOutput);
  return ok ? 'Accepted' : 'Wrong Answer';
}

async function judge({
  language,
  sourceCode,
  testCases,
  timeLimitSec,
  memoryLimitKb,
  stopOnFirstFailure = false,
  signature = null,
  checker = null,
  onProgress = null,
}) {
  const ctx = { signature, language, lineOffset: 0, userLineCount: 0 };
  let program = sourceCode;
  if (signature) {
    const built = harness.buildSource(language, sourceCode, signature);
    program = built.source;
    ctx.lineOffset = built.lineOffset;
    ctx.userLineCount = built.userLineCount;
  }

  const result = await executor.execute({
    language,
    sourceCode: program,
    inputs: testCases.map((tc) => tc.input),
    timeLimitSec,
    memoryLimitKb,
    // Live progress: report each test's verdict as soon as it finishes.
    onRun: onProgress
      ? (run, i) => onProgress({ index: i, total: testCases.length, verdict: verdictFor(decorateRun(run, ctx), testCases[i], signature, checker) })
      : undefined,
    shouldStop: stopOnFirstFailure
      ? (run, i) => verdictFor(decorateRun(run, ctx), testCases[i], signature, checker) !== 'Accepted'
      : undefined,
  });

  if (result.compileError !== null) {
    return {
      verdict: 'Compilation Error',
      compileOutput: signature
        ? harness.remapLines(result.compileError, language, ctx.lineOffset, ctx.userLineCount)
        : result.compileError,
      passed: 0,
      total: testCases.length,
      failedTestIndex: null,
      timeMs: 0,
      memoryKb: 0,
      cases: [],
    };
  }

  const cases = result.runs.map((raw, i) => {
    const run = decorateRun(raw, ctx);
    return { ...run, verdict: verdictFor(run, testCases[i], signature, checker) };
  });

  const firstFailure = cases.findIndex((c) => c.verdict !== 'Accepted');
  return {
    verdict: firstFailure === -1 ? 'Accepted' : cases[firstFailure].verdict,
    compileOutput: '',
    passed: cases.filter((c) => c.verdict === 'Accepted').length,
    total: testCases.length,
    failedTestIndex: firstFailure === -1 ? null : firstFailure,
    timeMs: Math.max(0, ...cases.map((c) => c.timeMs)),
    memoryKb: Math.max(0, ...cases.map((c) => c.memoryKb)),
    cases,
  };
}

module.exports = { judge, verdictFor };
