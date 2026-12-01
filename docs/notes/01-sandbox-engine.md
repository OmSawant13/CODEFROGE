# Phase 1: The Code Execution Sandbox

**Goal:** stop sending code to a third-party API (Judge0) and run untrusted user code ourselves, safely.

This is the hardest and most interesting part of an online judge. Understand everything in this file before you put "built a sandboxed code execution engine" on your resume.

---

## 1. The problem in one sentence

Users send us arbitrary code. We must run it, measure time and memory, and compare its output, without letting it read our secrets, use our network, fill our disk, crash our server, or slow down other users.

## 2. How it works

```
submission
   │
   ▼
judge/index.js      judge()      verdict logic: AC / WA / TLE / MLE / OLE / RE / CE
   │
   ▼
judge/executor.js   execute()    one container per submission:
   │                               1. docker run   (start container)
   │                               2. write source file into /box
   │                               3. compile once (C++ / Java)
   │                               4. for each test: docker exec cf-run ... < input
   │                               5. docker rm    (always, in `finally`)
   ▼
judge/sandbox.js                 talks to the docker CLI with spawn(), caps output size
   │
   ▼
sandbox/Dockerfile + run.sh      the image: python3, node, g++, javac, GNU time
```

### Files
| File | What it does |
|---|---|
| `sandbox/Dockerfile` | One Debian image with all 4 toolchains. Precompiles `<bits/stdc++.h>`. |
| `sandbox/run.sh` (`cf-run`) | Runs ONE test inside the container: enforces the time limit, measures, cleans up processes. |
| `backend/src/judge/sandbox.js` | Starts/destroys containers, runs `docker exec`, enforces output caps. |
| `backend/src/judge/executor.js` | Compile once, run every test, classify each run (`classifyRun`). |
| `backend/src/judge/checker.js` | Is the output correct? (whitespace-normalised comparison) |
| `backend/src/judge/index.js` | Turns runs into verdicts; stops at the first failure for submissions. |
| `backend/src/judge/languages.js` | Per-language compile/run commands and time multipliers. |

## 3. Every isolation flag and why it's there

| Flag | Stops |
|---|---|
| `--network none` | Downloading answers, attacking other machines, sending data out. |
| `--read-only` | Writing anywhere on the root filesystem (e.g. replacing `/usr/bin/python3`). |
| `--tmpfs /box`, `--tmpfs /tmp` (64 MB, in RAM) | Filling the host disk. Writable space is small and disappears with the container. |
| `--memory 512m --memory-swap 512m` | Using all host RAM. Swap = memory means **no swap**, so overruns are killed fast instead of thrashing. |
| `--cpus 1` | One submission using every core. |
| `--pids-limit 128` | Fork bombs. Counts processes **and threads**, which is why Java uses Serial GC (fewer threads). |
| `--cap-drop ALL` | Linux capabilities (mounting, raw sockets, changing file owners...). |
| `--security-opt no-new-privileges` | Escalating through setuid binaries. |
| user code runs as uid `65534` (`nobody`) | Running as root inside the container. |
| `--ulimit nofile=256` | Exhausting file descriptors. |
| `--init` | Zombie processes piling up (tini reaps them). |

### The trick worth explaining in an interview: the fork-bomb cleanup

**First version:** a fork bomb was contained (it hit the pids limit), but its leftover processes stayed alive, kept the process table full, and the *next* test case couldn't start at all. Even `g++` couldn't fork.

**Fix:**
- The container's keep-alive process (`sleep infinity`) runs as **root** (with no capabilities).
- User code always runs as **nobody**.
- After every test, `cf-run` runs `kill -9 -1`, which kills *every process nobody owns* except itself.
- A normal user can't signal root's processes, so the keeper survives and the container stays alive.
- Each test starts with a clean process table. There's an integration test that proves it.

## 4. How verdicts are decided (`classifyRun`)

`cf-run` wraps the program with `timeout -s KILL <limit>` and GNU `/usr/bin/time`. It appends one line to stderr:

```
__CF_META__ <exitStatus> <wallSec> <userCpuSec> <sysCpuSec> <peakRssKb>
```

We parse the **last** such line. If user code prints a fake marker, it comes earlier than the real one, so it's ignored.

Order of checks (the order matters):
1. Host-side timeout, or wall time ≥ limit → **TLE**. `timeout` sends SIGKILL, so the exit status is 137.
2. stdout over 4 MB → **OLE**. We stop reading and kill the process.
3. Peak RSS over the problem's limit → **MLE**.
4. Exit 137 before the time limit → **MLE**. The container's OOM killer did it.
5. Any other non-zero exit (e.g. 139 = segfault) → **RE**.
6. Otherwise, compare output → **AC** or **WA**.

**Why give the container more memory than the problem allows?** If the container cap equalled the problem limit, the kernel would kill the program and we'd only see a 137. With 128 MB of headroom we can actually *measure* the overrun and report a clear MLE. `javac` also needs room to compile. Codeforces checks memory after the run in the same way.

**Per-language time multipliers:** C++ 1×, Java 2× + 0.5 s (JVM startup), JavaScript 2×, Python 3×. Otherwise a correct Python solution would TLE where the same algorithm in C++ passes.

## 5. Numbers measured on this machine (M-series Mac, Docker Desktop)

| Step | Time |
|---|---|
| Create + destroy a container | ~1.0–1.5 s |
| `docker exec` overhead per test | ~165 ms |
| C++ compile, before precompiled header | 5.5 s |
| C++ compile, **with** precompiled `<bits/stdc++.h>` | **0.6 s** |
| Java compile (`javac`) | ~1–3 s |
| Typical full submission (2 tests) | 0.6–1.5 s |

## 6. Hidden test data must not leak

- Hidden tests live in a separate collection and never reach the client. (This already existed.)
- **New:** a classic exploit is to print the input to stderr, then read it back from the error message. In **contests** we never show program output, only `"Runtime Error on test 3."`. In practice mode we show the first 1 KB of stderr so people can debug.

## 7. Test data is verified now

`npm run verify:problems` judges a reference solution for every seed problem against all of its tests, the way Codeforces Polygon does. On its first run it found:
- Two Sum's C++ starter code **didn't compile**. A `"\n"` inside a JS template literal became a real newline inside the C++ string.
- 9 of 10 problems had **no** solution at all, so their expected outputs had never been checked.
- The starter code users saw for Two Sum was the full solution.

Now users get neutral templates, and reference solutions live in `backend/src/utils/referenceSolutions.js` (never stored in the DB).

## 8. Tests

| Command | What |
|---|---|
| `npm test` | 35 tests: API tests (executor mocked) + `classifyRun`/checker unit tests. No Docker needed. |
| `npm run test:sandbox` | 15 tests in **real Docker**: AC in all 4 languages, CE, TLE, MLE, OLE, RE, no network, read-only FS, runs as nobody, fork bomb, can't kill the keeper. |
| `npm run verify:problems` | Reference solutions vs. all test data. |

## 9. Honest limitations (say these before the interviewer does)

1. **Containers share the host kernel.** Docker isn't a VM, so a kernel exploit could escape. Production judges add gVisor (`--runtime=runsc`), Firecracker microVMs, or nsjail/seccomp. Switching to gVisor is a one-flag change in `sandbox.js`.
2. **Whoever can talk to the Docker daemon is effectively root on the host.** In production the judge worker should run on its own machine/VM, separate from the API and database.
3. **Execution still happens inside the API process** (`setImmediate`). If the server restarts mid-judge, that submission is stuck. **Phase 2 fixes this** with a Redis queue and a separate worker.
4. **About 1 s of container startup per submission.** Fix: a warm pool of pre-started containers.
5. **Tests run one after another.** Time is wall-clock with 10 ms resolution and includes process startup.

## 10. Interview questions you should be able to answer

- *Why not just `child_process.exec` the code on the server?* It could read `.env`, delete files, open sockets and use all the RAM. There's no isolation.
- *Why one container per submission and not per test?* Startup costs ~1 s, so we compile once and reuse the container for every test. Processes are cleaned up between tests.
- *Why not one container per test, for stronger isolation between tests?* It costs about 1 s × N tests. Tests from the same submission come from the same user, so isolating them from each other gains almost nothing.
- *How do you stop a fork bomb?* `--pids-limit`, plus killing every `nobody` process after each test. The keeper is root, so it survives. (See section 3.)
- *How do you tell TLE from MLE when both exit with 137?* Wall time ≥ limit means TLE. Otherwise peak RSS over the limit, or an OOM kill, means MLE.
- *Why `--memory-swap` equal to `--memory`?* It disables swap. Otherwise a memory hog thrashes the disk and becomes slow instead of being killed.
- *How would you scale this?* Queue + multiple worker machines (Phase 2), a warm container pool, and batching tests into one exec.
- *Is Docker secure enough?* Not on its own for hostile users, because of the shared kernel. Add gVisor or Firecracker and a separate worker host. (See section 9.)
