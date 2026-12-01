const { classifyRun, parseMeta } = require('../src/judge/executor');
const { verdictFor } = require('../src/judge');
const { normalizeOutput, outputsMatch } = require('../src/judge/checker');
const { effectiveTimeLimitSec, getLanguage } = require('../src/judge/languages');

const limits = { timeLimitSec: 2, memoryLimitKb: 256000 };
const raw = (meta, extra = {}) => ({
  stdout: 'out',
  stderr: `some stderr\n__CF_META__ ${meta}\n`,
  stderrTail: `some stderr\n__CF_META__ ${meta}\n`,
  stdoutTruncated: false,
  timedOut: false,
  ...extra,
});

describe('judge: run classification', () => {
  it('parses the measurement line written by cf-run', () => {
    expect(parseMeta('x\n__CF_META__ 0 0.12 0.10 0.01 7172\n')).toEqual({
      exitStatus: 0,
      wallSec: 0.12,
      cpuSec: 0.11,
      maxRssKb: 7172,
    });
  });

  it('uses the LAST marker so user code cannot forge measurements', () => {
    const tail = '__CF_META__ 0 0.01 0 0 10\nuser junk\n__CF_META__ 1 0.50 0.4 0.1 9000\n';
    expect(parseMeta(tail).exitStatus).toBe(1);
  });

  it('classifies a clean run as ok and strips the marker from stderr', () => {
    const run = classifyRun(raw('0 0.05 0.04 0.01 7000'), limits);
    expect(run).toMatchObject({ status: 'ok', timeMs: 50, memoryKb: 7000, exitCode: 0 });
    expect(run.stderr).toBe('some stderr');
  });

  it('classifies hitting the wall-clock limit as TLE even though exit is 137', () => {
    expect(classifyRun(raw('137 2.00 1.99 0 1032'), limits).status).toBe('tle');
  });

  it('classifies peak memory above the problem limit as MLE', () => {
    expect(classifyRun(raw('0 0.3 0.2 0.1 300000'), limits).status).toBe('mle');
  });

  it('classifies an OOM kill (137 before the time limit) as MLE', () => {
    expect(classifyRun(raw('137 0.33 0.01 0.31 200000'), limits).status).toBe('mle');
  });

  it('classifies other non-zero exits (e.g. segfault 139) as runtime errors', () => {
    expect(classifyRun(raw('139 0.01 0 0 1000'), limits).status).toBe('re');
    expect(classifyRun(raw('1 0.01 0 0 1000'), limits).status).toBe('re');
  });

  it('classifies truncated stdout as OLE and host timeouts as TLE', () => {
    expect(classifyRun(raw('0 0.1 0 0 1', { stdoutTruncated: true }), limits).status).toBe('ole');
    expect(classifyRun(raw('', { timedOut: true, stderrTail: '' }), limits).status).toBe('tle');
  });

  it('classifies a missing measurement line as internal error', () => {
    expect(classifyRun({ stdout: '', stderr: '', stderrTail: '' }, limits).status).toBe('ie');
  });
});

describe('judge: verdicts and checker', () => {
  it('ignores trailing whitespace and CRLF but nothing else', () => {
    expect(normalizeOutput('1 2  \r\n3\r\n\n')).toBe('1 2\n3');
    expect(outputsMatch('0 1\n', '0 1')).toBe(true);
    expect(outputsMatch('0  1', '0 1')).toBe(false);
  });

  it('maps runs to verdicts', () => {
    expect(verdictFor({ status: 'ok', stdout: '3' }, { expectedOutput: '3' })).toBe('Accepted');
    expect(verdictFor({ status: 'ok', stdout: '4' }, { expectedOutput: '3' })).toBe('Wrong Answer');
    expect(verdictFor({ status: 'ok', stdout: 'x' }, { expectedOutput: null })).toBe('Accepted');
    expect(verdictFor({ status: 'tle' }, { expectedOutput: '3' })).toBe('Time Limit Exceeded');
  });

  it('scales time limits per language', () => {
    expect(effectiveTimeLimitSec(getLanguage('cpp17'), 2)).toBe(2);
    expect(effectiveTimeLimitSec(getLanguage('python'), 2)).toBe(6);
    expect(effectiveTimeLimitSec(getLanguage('java'), 1)).toBe(2.5);
  });
});
