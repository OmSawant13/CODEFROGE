/**
 * Lightweight local-process judge runner used when Docker-in-Docker is unavailable
 * (e.g., Render / container PaaS where the API itself already runs inside a container).
 *
 * Implements the same `{ writeFile, exec, destroy }` contract as `sandbox.js`,
 * runs each child inside an isolated temp directory and dedicated process group
 * with scrubbed environment variables, wall-time enforcement, stdout cap, and
 * `__CF_META__` metrics compatible with `executor.js` (`classifyRun`).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const GNU_TIME_BIN = '/usr/bin/time';
const HAS_GNU_TIME = process.platform === 'linux' && fs.existsSync(GNU_TIME_BIN);

function killProcessGroup(pid) {
  if (!pid) return;
  try {
    process.kill(-pid, 'SIGKILL');
  } catch (_err) {
    try {
      process.kill(pid, 'SIGKILL');
    } catch (_err2) {
      // already exited
    }
  }
}

function rewriteBoxArgs(args, boxDir) {
  return args.map((arg) => {
    if (arg === '/box') return boxDir;
    if (arg.startsWith('/box/')) return path.join(boxDir, arg.slice('/box/'.length));
    return arg;
  });
}

function spawnTracked(cmd, args, { cwd, env, input, timeoutMs, maxStdoutBytes }) {
  return new Promise((resolve, reject) => {
    const startNs = process.hrtime.bigint();
    const child = spawn(cmd, args, {
      cwd,
      env,
      detached: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const stdoutChunks = [];
    let stdoutBytes = 0;
    let stdoutTruncated = false;
    const stderrChunks = [];
    let stderrBytes = 0;
    let stderrTail = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      killProcessGroup(child.pid);
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      if (stdoutTruncated) return;
      stdoutBytes += chunk.length;
      if (stdoutBytes > maxStdoutBytes) {
        stdoutTruncated = true;
        killProcessGroup(child.pid);
        return;
      }
      stdoutChunks.push(chunk);
    });

    child.stderr.on('data', (chunk) => {
      if (stderrBytes < 64 * 1024) {
        stderrChunks.push(chunk);
        stderrBytes += chunk.length;
      }
      stderrTail = (stderrTail + chunk.toString('utf8')).slice(-4096);
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      killProcessGroup(child.pid);
      const wallSec = Number(process.hrtime.bigint() - startNs) / 1e9;
      resolve({
        code,
        timedOut,
        stdoutTruncated,
        wallSec,
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: Buffer.concat(stderrChunks).toString('utf8'),
        stderrTail,
      });
    });

    child.stdin.on('error', () => {});
    if (input !== undefined && input !== null) {
      child.stdin.write(input);
    }
    child.stdin.end();
  });
}

async function createProcessSandbox() {
  const dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'cf-box-'));
  let runSeq = 0;

  return {
    async writeFile(containerPath, contents) {
      const rel = containerPath.startsWith('/box/')
        ? containerPath.slice('/box/'.length)
        : path.basename(containerPath);
      const target = path.resolve(dir, rel);
      if (!target.startsWith(`${dir}${path.sep}`)) {
        throw new Error(`Invalid sandbox file path: ${containerPath}`);
      }
      await fs.promises.writeFile(target, contents, 'utf8');
    },

    async exec(commandArgs, { input, timeoutMs = 30000, maxStdoutBytes = 1024 * 1024 } = {}) {
      const safeEnv = {
        PATH: process.env.PATH || '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
        HOME: dir,
        LANG: 'C.UTF-8',
      };

      // Compile step (not wrapped in cf-run)
      if (commandArgs[0] !== 'cf-run') {
        let argsToRun = commandArgs;
        let compileTimeoutMs = timeoutMs;
        if (argsToRun[0] === 'timeout' && argsToRun[1] === '-s' && argsToRun[2] === 'KILL') {
          compileTimeoutMs = (Number(argsToRun[3]) || 20) * 1000;
          argsToRun = argsToRun.slice(4);
        }
        const rewritten = rewriteBoxArgs(argsToRun, dir);
        return spawnTracked(rewritten[0], rewritten.slice(1), {
          cwd: dir,
          env: safeEnv,
          input,
          timeoutMs: compileTimeoutMs,
          maxStdoutBytes,
        });
      }

      const limitSec = Number(commandArgs[1]) || 2;
      const rewritten = rewriteBoxArgs(commandArgs.slice(2), dir);

      if (HAS_GNU_TIME) {
        runSeq += 1;
        const metaFile = path.join(dir, `.cf_meta_${runSeq}`);
        const res = await spawnTracked(
          GNU_TIME_BIN,
          [
            '-q',
            '-f',
            '%e %U %S %M',
            '-o',
            metaFile,
            'timeout',
            '-s',
            'KILL',
            String(limitSec),
            rewritten[0],
            ...rewritten.slice(1),
          ],
          {
            cwd: dir,
            env: safeEnv,
            input,
            timeoutMs,
            maxStdoutBytes,
          }
        );

        let metrics = `${res.wallSec.toFixed(3)} 0 0 0`;
        try {
          const rawMeta = await fs.promises.readFile(metaFile, 'utf8');
          const line = rawMeta.trim().split('\n').pop();
          if (line) metrics = line;
        } catch (_err) {
          // fall back to hrtime wallSec
        }
        const exitStatus = res.timedOut ? 137 : res.code ?? 1;
        const marker = `\n__CF_META__ ${exitStatus} ${metrics}\n`;
        return {
          ...res,
          stderr: `${res.stderr}${marker}`,
          stderrTail: `${res.stderrTail}${marker}`.slice(-4096),
        };
      }

      const res = await spawnTracked(rewritten[0], rewritten.slice(1), {
        cwd: dir,
        env: safeEnv,
        input,
        timeoutMs: Math.min(timeoutMs, Math.ceil(limitSec * 1000)),
        maxStdoutBytes,
      });
      const exitStatus = res.timedOut ? 137 : res.code ?? 1;
      const marker = `\n__CF_META__ ${exitStatus} ${res.wallSec.toFixed(3)} 0 0 0\n`;
      return {
        ...res,
        stderr: `${res.stderr}${marker}`,
        stderrTail: `${res.stderrTail}${marker}`.slice(-4096),
      };
    },

    async destroy() {
      await fs.promises.rm(dir, { recursive: true, force: true }).catch(() => {});
    },
  };
}

module.exports = { createProcessSandbox };
