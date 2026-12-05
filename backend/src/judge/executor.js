/**
 * Executes one piece of source code against a list of stdin inputs inside a single sandbox.
 *
 * Flow per submission:
 *   1. start a fresh container          (~1s)
 *   2. write the source file into /box
 *   3. compile once (C++ / Java)
 *   4. for each input: `cf-run` it, measure time + memory, classify the outcome
 *   5. destroy the container            (always, via finally)
 *
 * This module only knows how a run *ended* (ok / TLE / MLE / RE / OLE). Whether the output is
 * correct is the checker's job (see checker.js and index.js).
 */
const { env } = require('../config/env');
const { getLanguage, effectiveTimeLimitSec } = require('./languages');
const { createSandbox } = require('./sandbox');
const { createProcessSandbox } = require('./processSandbox');

const META_MARKER = '__CF_META__';
const MAX_COMPILE_OUTPUT = 16 * 1024;
const EXEC_RETRIES = 2;

/**
 * Pulls the measurement line written by sandbox/run.sh out of stderr.
 * Format: `__CF_META__ <exitStatus> <wallSec> <userSec> <sysSec> <maxRssKb>`
 * We use the LAST marker: cf-run writes it after the program has exited, so user code
 * printing a fake marker earlier cannot override the real one.
 */
function parseMeta(stderrTail) {
  const idx = stderrTail.lastIndexOf(META_MARKER);
  if (idx === -1) return null;
  const [status, wall, user, sys, rss] = stderrTail
    .slice(idx + META_MARKER.length)
    .trim()
    .split(/\s+/)
    .map(Number);
  if (!Number.isFinite(status)) return null;
  return {
    exitStatus: status,
    wallSec: Number.isFinite(wall) ? wall : null,
    cpuSec: Number.isFinite(user) && Number.isFinite(sys) ? user + sys : null,
    maxRssKb: Number.isFinite(rss) ? rss : null,
  };
}

function stripMeta(stderr) {
  const idx = stderr.lastIndexOf(`\n${META_MARKER}`);
  return idx === -1 ? stderr : stderr.slice(0, idx);
}

/**
 * Decides how a single run ended. Pure function, so it is unit tested directly.
 *
 * Order matters:
 *   - host-side timeout or wall time >= limit  -> TLE (timeout sends SIGKILL, exit 137)
 *   - stdout over the cap                      -> OLE
 *   - peak RSS over the problem's limit        -> MLE (enforced after the fact, like Codeforces)
 *   - exit 137 that wasn't a timeout           -> MLE (container OOM killer)
 *   - any other non-zero exit                  -> RE
 */
function classifyRun(raw, { timeLimitSec, memoryLimitKb }) {
  const meta = parseMeta(raw.stderrTail || '');
  const base = {
    stdout: raw.stdout || '',
    stderr: stripMeta(raw.stderr || ''),
    exitCode: meta ? meta.exitStatus : null,
    timeMs: meta && meta.wallSec !== null ? Math.round(meta.wallSec * 1000) : 0,
    memoryKb: meta && meta.maxRssKb !== null ? meta.maxRssKb : 0,
  };

  if (raw.timedOut) return { ...base, status: 'tle', timeMs: Math.round(timeLimitSec * 1000) };
  if (raw.stdoutTruncated) return { ...base, status: 'ole' };
  if (!meta) return { ...base, status: 'ie' };
  if (meta.wallSec !== null && meta.wallSec >= timeLimitSec) {
    return { ...base, status: 'tle', timeMs: Math.round(timeLimitSec * 1000) };
  }
  if (meta.maxRssKb !== null && meta.maxRssKb > memoryLimitKb) return { ...base, status: 'mle' };
  if (meta.exitStatus === 137) return { ...base, status: 'mle' };
  if (meta.exitStatus !== 0) return { ...base, status: 're' };
  return { ...base, status: 'ok' };
}

/**
 * @param {object}   p
 * @param {string}   p.language
 * @param {string}   p.sourceCode
 * @param {string[]} p.inputs          stdin for each test case
 * @param {number}   p.timeLimitSec    problem's base limit (scaled per language)
 * @param {number}   p.memoryLimitKb
 * @param {(run, index) => boolean} [p.shouldStop]  return true to skip remaining inputs
 * @param {(run, index) => void} [p.onRun]  called after every test (live progress)
 * @returns {Promise<{compileError: string|null, runs: object[], timeLimitSec: number}>}
 * @throws  {SandboxError} when the infrastructure itself fails (caller may retry)
 */
async function execute({ language, sourceCode, inputs, timeLimitSec, memoryLimitKb, shouldStop, onRun }) {
  const lang = getLanguage(language);
  const memoryMb = Math.ceil(memoryLimitKb / 1024);
  const limitSec = effectiveTimeLimitSec(lang, timeLimitSec);

  // The container gets headroom above the problem limit so compilers (javac) have room and
  // so we can *measure* an overrun and report MLE instead of an opaque kill.
  const makeBox = env.judgeMode === 'process' ? createProcessSandbox : createSandbox;
  const box = await makeBox({
    memoryMb: Math.max(env.sandboxMinMemoryMb, memoryMb + 128),
  });

  try {
    await box.writeFile(`/box/${lang.file}`, sourceCode);

    if (lang.compile) {
      const c = await box.exec(
        ['timeout', '-s', 'KILL', String(env.sandboxCompileTimeoutSec), ...lang.compile],
        { timeoutMs: (env.sandboxCompileTimeoutSec + 10) * 1000 }
      );
      if (c.timedOut || c.code === 137) {
        return { compileError: 'Compilation timed out.', runs: [], timeLimitSec: limitSec };
      }
      if (c.code !== 0) {
        const out = (c.stderr || c.stdout || 'Compilation failed.').slice(0, MAX_COMPILE_OUTPUT);
        return { compileError: out, runs: [], timeLimitSec: limitSec };
      }
    }

    const runs = [];
    for (let i = 0; i < inputs.length; i += 1) {
      let run;
      // `ie` means cf-run never reported a measurement: the docker exec itself failed (Docker
      // Desktop sometimes answers "No such exec instance" under load). Re-running the same code
      // on the same input is harmless, so retry before blaming anyone.
      for (let attempt = 0; attempt <= EXEC_RETRIES; attempt += 1) {
        const raw = await box.exec(['cf-run', String(limitSec), ...lang.run({ memoryMb })], {
          input: inputs[i] ?? '',
          timeoutMs: Math.ceil(limitSec * 1000) + 10000,
          maxStdoutBytes: env.sandboxMaxOutputBytes,
        });
        run = classifyRun(raw, { timeLimitSec: limitSec, memoryLimitKb });
        if (run.status !== 'ie') break;
        await new Promise((r) => setTimeout(r, 200 * (attempt + 1)));
      }
      runs.push(run);
      if (onRun) onRun(run, i);
      if (shouldStop && shouldStop(run, i)) break;
    }

    return { compileError: null, runs, timeLimitSec: limitSec };
  } finally {
    await box.destroy();
  }
}

module.exports = { execute, classifyRun, parseMeta };
