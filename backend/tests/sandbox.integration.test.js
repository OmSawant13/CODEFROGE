/**
 * Runs REAL code in REAL Docker containers. Needs Docker running and the image built:
 *   docker build -t codeforge-sandbox:latest ../sandbox
 *   npm run test:sandbox
 * Skipped by plain `npm test` so CI without Docker still passes.
 */
const { judge } = require('../src/judge');
const { listSandboxes } = require('../src/judge/sandbox');

const run = process.env.SANDBOX_IT === '1' ? describe : describe.skip;
jest.setTimeout(120000);

const SUM = [
  { input: '3 4\n', expectedOutput: '7' },
  { input: '-10 25\n', expectedOutput: '15' },
];
const limits = { timeLimitSec: 1, memoryLimitKb: 128000 };
const go = (language, sourceCode, testCases = SUM, extra = {}) =>
  judge({ language, sourceCode, testCases, ...limits, ...extra });

const suiteStart = Date.now();

run('sandbox (real Docker)', () => {
  afterAll(async () => {
    // Every container this suite created must have been destroyed.
    const leftovers = (await listSandboxes()).filter((c) => c.createdAt >= suiteStart);
    expect(leftovers).toHaveLength(0);
  });

  describe('accepts correct solutions in every language', () => {
    it.each([
      ['python', 'a, b = map(int, input().split())\nprint(a + b)\n'],
      [
        'javascript',
        'const [a, b] = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\nconsole.log(a + b);\n',
      ],
      [
        'java',
        'import java.util.*;\npublic class Main { public static void main(String[] x) { Scanner s = new Scanner(System.in); System.out.println(s.nextLong() + s.nextLong()); } }\n',
      ],
      [
        'cpp17',
        '#include <bits/stdc++.h>\nint main(){ long long a, b; std::cin >> a >> b; std::cout << a + b << "\\n"; }\n',
      ],
    ])('%s', async (language, code) => {
      const r = await go(language, code);
      expect(r.verdict).toBe('Accepted');
      expect(r.passed).toBe(2);
      expect(r.memoryKb).toBeGreaterThan(0);
    });
  });

  it('wrong answer stops at the first failing test', async () => {
    const r = await go('python', 'print(7)', SUM, { stopOnFirstFailure: true });
    expect(r.verdict).toBe('Wrong Answer');
    expect(r.failedTestIndex).toBe(1);
    expect(r.cases).toHaveLength(2);
  });

  it('compilation errors return compiler output (C++ and Java)', async () => {
    const cpp = await go('cpp17', 'int main() { return x; }');
    expect(cpp.verdict).toBe('Compilation Error');
    expect(cpp.compileOutput).toMatch(/x.*not declared/);
    const java = await go('java', 'public class Main { void f() { int a = "s"; } }');
    expect(java.verdict).toBe('Compilation Error');
  });

  it('infinite loop -> Time Limit Exceeded', async () => {
    const r = await go('cpp17', 'int main(){ volatile long long i=0; for(;;) i++; }');
    expect(r.verdict).toBe('Time Limit Exceeded');
  });

  it('allocating past the limit -> Memory Limit Exceeded', async () => {
    const r = await go('python', 'x = bytearray(400 * 1024 * 1024)\nprint(len(x))');
    expect(r.verdict).toBe('Memory Limit Exceeded');
  });

  it('crash -> Runtime Error with stderr', async () => {
    const r = await go('python', 'raise ValueError("boom")');
    expect(r.verdict).toBe('Runtime Error');
    expect(r.cases[0].stderr).toContain('ValueError: boom');
    const segv = await go('cpp17', 'int main(){ int *p = nullptr; *p = 1; }');
    expect(segv.verdict).toBe('Runtime Error');
  });

  it('flooding stdout -> Output Limit Exceeded', async () => {
    const r = await go('python', 'import sys\nwhile True: sys.stdout.write("x" * 65536)');
    expect(r.verdict).toBe('Output Limit Exceeded');
  });

  describe('security', () => {
    const just = (input = '') => [{ input, expectedOutput: null }];

    it('has no network access', async () => {
      const r = await go(
        'python',
        'import socket\ntry:\n  socket.create_connection(("1.1.1.1", 80), timeout=2)\n  print("CONNECTED")\nexcept OSError as e:\n  print("BLOCKED")',
        just()
      );
      expect(r.cases[0].stdout.trim()).toBe('BLOCKED');
    });

    it('cannot write outside its scratch directories', async () => {
      const r = await go(
        'python',
        'try:\n  open("/etc/pwned", "w").write("x")\n  print("WROTE")\nexcept OSError:\n  print("READONLY")',
        just()
      );
      expect(r.cases[0].stdout.trim()).toBe('READONLY');
    });

    it('runs as an unprivileged user', async () => {
      const r = await go('python', 'import os\nprint(os.getuid())', just());
      expect(r.cases[0].stdout.trim()).toBe('65534');
    });

    it('survives a fork bomb, and the next test case still runs cleanly', async () => {
      const r = await go(
        'python',
        'import os, sys\nif sys.stdin.read().strip() == "bomb":\n  while True:\n    try: os.fork()\n    except OSError: pass\nprint("alive")',
        [
          { input: 'bomb', expectedOutput: null },
          { input: 'ok', expectedOutput: 'alive' },
        ]
      );
      expect(r.cases[0].verdict).not.toBe('Accepted');
      expect(r.cases[1].verdict).toBe('Accepted');
    });

    it('cannot kill the container keeper process', async () => {
      const r = await go(
        'python',
        'import os, signal\ntry:\n  os.kill(1, signal.SIGKILL)\n  print("KILLED")\nexcept PermissionError:\n  print("DENIED")',
        [
          { input: '', expectedOutput: 'DENIED' },
          { input: '', expectedOutput: 'DENIED' },
        ]
      );
      expect(r.verdict).toBe('Accepted');
    });
  });
});
