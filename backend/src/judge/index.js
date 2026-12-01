/**
 * Public entry point of the judge: turns raw executions into verdicts.
 *
 *   judge({ language, sourceCode, testCases, timeLimitSec, memoryLimitKb, stopOnFirstFailure })
 *
 * testCases: [{ input, expectedOutput }]. `expectedOutput: null` means "just run it"
 * (used for custom input in the editor), and counts as passed if it ran cleanly.
 */
const executor = require('./executor');
const { outputsMatch } = require('./checker');

const VERDICT_BY_STATUS = {
  tle: 'Time Limit Exceeded',
  mle: 'Memory Limit Exceeded',
  ole: 'Output Limit Exceeded',
  re: 'Runtime Error',
  ie: 'Internal Error',
};

function verdictFor(run, testCase) {
  if (run.status !== 'ok') return VERDICT_BY_STATUS[run.status] || 'Internal Error';
  if (testCase.expectedOutput === null || testCase.expectedOutput === undefined) return 'Accepted';
  return outputsMatch(run.stdout, testCase.expectedOutput) ? 'Accepted' : 'Wrong Answer';
}

async function judge({
  language,
  sourceCode,
  testCases,
  timeLimitSec,
  memoryLimitKb,
  stopOnFirstFailure = false,
}) {
  const result = await executor.execute({
    language,
    sourceCode,
    inputs: testCases.map((tc) => tc.input),
    timeLimitSec,
    memoryLimitKb,
    shouldStop: stopOnFirstFailure
      ? (run, i) => verdictFor(run, testCases[i]) !== 'Accepted'
      : undefined,
  });

  if (result.compileError !== null) {
    return {
      verdict: 'Compilation Error',
      compileOutput: result.compileError,
      passed: 0,
      total: testCases.length,
      failedTestIndex: null,
      timeMs: 0,
      memoryKb: 0,
      cases: [],
    };
  }

  const cases = result.runs.map((run, i) => ({
    ...run,
    verdict: verdictFor(run, testCases[i]),
  }));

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
