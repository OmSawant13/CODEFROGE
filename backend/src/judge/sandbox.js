/**
 * Thin wrapper around the Docker CLI that manages one sandbox container.
 *
 * Isolation model (one container per submission, destroyed afterwards):
 *   --network none               no network at all
 *   --read-only + tmpfs          root filesystem is immutable; only /box and /tmp (64 MB each, RAM-backed) are writable
 *   --memory / --memory-swap     hard RAM cap with no swap; exceeding it gets the process OOM-killed
 *   --cpus                       CPU quota so one submission cannot starve the host
 *   --pids-limit                 caps processes + threads (stops fork bombs)
 *   --cap-drop ALL               no Linux capabilities
 *   no-new-privileges            setuid binaries cannot elevate
 *   user code runs as `nobody`   (`docker exec -u 65534`), never as root
 *
 * The container's PID 1 (`docker-init`) and its `sleep infinity` keeper run as root but without
 * capabilities, so user code (uid 65534) cannot signal them. That lets `cf-run` safely kill every
 * leftover user process after each test case without the container dying.
 */
const { spawn } = require('child_process');
const crypto = require('crypto');
const { env } = require('../config/env');

const SANDBOX_LABEL = 'codeforge.sandbox';
const CREATED_LABEL = 'codeforge.sandbox.created';
// No judge job runs anywhere near this long, so an older sandbox is an orphan.
const ORPHAN_AGE_MS = 10 * 60 * 1000;
const SANDBOX_USER = '65534:65534';
const STDERR_HEAD_BYTES = 64 * 1024;
const STDERR_TAIL_CHARS = 4096;

class SandboxError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'SandboxError';
    this.cause = cause;
  }
}

/**
 * Runs `docker <args>` and collects its output with hard limits.
 * stdout is capped at `maxStdoutBytes` (the process is killed past it); stderr keeps the first
 * 64 KB for display plus a rolling tail, because cf-run's measurement line is always last.
 */
function runDocker(args, { input, timeoutMs = 30000, maxStdoutBytes = 1024 * 1024 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn('docker', args, { stdio: ['pipe', 'pipe', 'pipe'] });

    const stdoutChunks = [];
    let stdoutBytes = 0;
    let stdoutTruncated = false;
    const stderrChunks = [];
    let stderrBytes = 0;
    let stderrTail = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      if (stdoutTruncated) return;
      stdoutBytes += chunk.length;
      if (stdoutBytes > maxStdoutBytes) {
        stdoutTruncated = true;
        stdoutChunks.push(chunk.subarray(0, chunk.length - (stdoutBytes - maxStdoutBytes)));
        child.kill('SIGKILL');
        return;
      }
      stdoutChunks.push(chunk);
    });

    child.stderr.on('data', (chunk) => {
      if (stderrBytes < STDERR_HEAD_BYTES) {
        stderrChunks.push(chunk.subarray(0, STDERR_HEAD_BYTES - stderrBytes));
      }
      stderrBytes += chunk.length;
      stderrTail = (stderrTail + chunk.toString('utf8')).slice(-STDERR_TAIL_CHARS);
    });

    // The program may exit without reading all of stdin; that is not an error for us.
    child.stdin.on('error', () => {});

    child.on('error', (err) => {
      clearTimeout(timer);
      reject(new SandboxError(`Failed to start docker: ${err.message}`, err));
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({
        code,
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: Buffer.concat(stderrChunks).toString('utf8'),
        stderrTail,
        stdoutTruncated,
        timedOut,
      });
    });

    if (input !== undefined && input !== null) child.stdin.end(String(input));
    else child.stdin.end();
  });
}

class Sandbox {
  constructor(name) {
    this.name = name;
  }

  /** Runs a command inside the container as `nobody`. */
  exec(command, options = {}) {
    return runDocker(['exec', '-i', '-u', SANDBOX_USER, this.name, ...command], options);
  }

  /** Writes a file by piping it through stdin (no bind mounts, so it works the same anywhere). */
  async writeFile(path, content) {
    const res = await this.exec(['sh', '-c', 'cat > "$1"', 'sh', path], {
      input: content,
      timeoutMs: 10000,
    });
    if (res.code !== 0) {
      throw new SandboxError(`Could not write ${path} into sandbox: ${res.stderr.slice(0, 200)}`);
    }
  }

  async destroy() {
    await runDocker(['container', 'rm', '--force', this.name], { timeoutMs: 15000 }).catch(() => {});
  }
}

async function createSandbox({ memoryMb }) {
  const name = `cf-sbx-${crypto.randomUUID()}`;
  const args = [
    'run',
    '--detach',
    '--init',
    '--name', name,
    '--label', `${SANDBOX_LABEL}=1`,
    '--label', `${CREATED_LABEL}=${Date.now()}`,
    '--network', 'none',
    '--cpus', String(env.sandboxCpus),
    '--memory', `${memoryMb}m`,
    '--memory-swap', `${memoryMb}m`,
    '--pids-limit', String(env.sandboxPidsLimit),
    '--read-only',
    '--tmpfs', '/box:rw,exec,nosuid,size=64m,uid=65534,gid=65534,mode=0700',
    '--tmpfs', '/tmp:rw,exec,nosuid,size=64m,mode=1777',
    '--cap-drop', 'ALL',
    '--security-opt', 'no-new-privileges',
    '--ulimit', 'nofile=256:256',
    '--ulimit', 'stack=67108864:67108864',
    '--env', 'HOME=/tmp',
    env.sandboxImage,
    'sleep', 'infinity',
  ];

  const res = await runDocker(args, { timeoutMs: 30000 });
  if (res.code !== 0) {
    await runDocker(['container', 'rm', '--force', name]).catch(() => {});
    throw new SandboxError(`Could not start sandbox container: ${res.stderr.trim().slice(0, 300)}`);
  }
  return new Sandbox(name);
}

/** All sandbox containers on this Docker host, with their creation time. */
async function listSandboxes() {
  const res = await runDocker(
    ['ps', '-a', '--filter', `label=${SANDBOX_LABEL}`, '--format', `{{.ID}} {{.Label "${CREATED_LABEL}"}}`],
    { timeoutMs: 15000 }
  );
  return res.stdout
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [id, created] = l.split(' ');
      return { id, createdAt: Number(created) || 0 };
    });
}

/**
 * Removes sandboxes left behind by a crashed process. Only containers older than ORPHAN_AGE_MS
 * are touched: other API servers, workers or build scripts may share this Docker host, and their
 * running sandboxes must survive our restart.
 */
async function reapOrphanSandboxes({ olderThanMs = ORPHAN_AGE_MS } = {}) {
  const cutoff = Date.now() - olderThanMs;
  const ids = (await listSandboxes()).filter((c) => c.createdAt < cutoff).map((c) => c.id);
  if (ids.length > 0) {
    await runDocker(['container', 'rm', '--force', ...ids], { timeoutMs: 60000 });
  }
  return ids.length;
}

/** True when the Docker daemon is reachable and the sandbox image exists. */
async function isSandboxAvailable() {
  try {
    const res = await runDocker(['image', 'inspect', '--format', '{{.Id}}', env.sandboxImage], {
      timeoutMs: 10000,
    });
    return res.code === 0;
  } catch {
    return false;
  }
}

module.exports = {
  SandboxError,
  createSandbox,
  listSandboxes,
  reapOrphanSandboxes,
  isSandboxAvailable,
};
