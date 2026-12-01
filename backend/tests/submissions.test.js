const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../src/app');
const { User, Submission } = require('../src/models');
const { ROLES } = require('../src/utils/constants');
const executor = require('../src/judge/executor');
const { processSubmissionJob } = require('../src/services/submissionService');

describe('Code Execution & Submission Pipeline', () => {
  let studentToken;
  let otherStudentToken;
  let problemId;

  beforeEach(async () => {
    jest.restoreAllMocks();

    const hash = await bcrypt.hash('AdminPass123', 10);
    await User.create({
      username: 'admin_judge',
      email: 'admin_judge@test.dev',
      passwordHash: hash,
      role: ROLES.ADMIN,
    });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'admin_judge@test.dev', password: 'AdminPass123' });

    const probRes = await request(app)
      .post('/api/problems')
      .set('Authorization', `Bearer ${adminLogin.body.data.accessToken}`)
      .send({
        title: 'Sum Two',
        difficulty: 'Medium',
        tags: ['Arrays'],
        description: 'Return sum of two numbers read from stdin.',
        examples: [{ input: '1 2', output: '3' }],
        sampleTestCases: [{ input: '1 2\n', expectedOutput: '3' }],
        hiddenTestCases: [
          { input: '10 15\n', expectedOutput: '25' },
          { input: '-4 9\n', expectedOutput: '5' },
        ],
      });
    problemId = probRes.body.data.problem._id;

    const s1 = await request(app).post('/api/auth/register').send({
      username: 'coder_alpha',
      email: 'alpha@test.dev',
      password: 'Password123',
    });
    studentToken = s1.body.data.accessToken;

    const s2 = await request(app).post('/api/auth/register').send({
      username: 'coder_beta',
      email: 'beta@test.dev',
      password: 'Password123',
    });
    otherStudentToken = s2.body.data.accessToken;
  });

  it('rejects unsupported languages and empty source code with 400', async () => {
    const res = await request(app)
      .post('/api/submissions/run')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ problemId, language: 'ruby', sourceCode: 'puts 1' });

    expect(res.status).toBe(400);
  });

  it('runs sample test cases through the judge and reports Accepted or Wrong Answer accurately', async () => {
    const spy = jest.spyOn(executor, 'execute');
    spy.mockResolvedValueOnce({ compileError: null, runs: [{ status: 'ok', stdout: '3\n', stderr: '', exitCode: 0, timeMs: 18, memoryKb: 4200 }] });

    const runOk = await request(app)
      .post('/api/submissions/run')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ problemId, language: 'python', sourceCode: 'print(3)' });

    expect(runOk.status).toBe(200);
    expect(runOk.body.data.verdict).toBe('Accepted');
    expect(runOk.body.data.passedTestCases).toBe(1);

    spy.mockResolvedValueOnce({ compileError: null, runs: [{ status: 'ok', stdout: '999\n', stderr: '', exitCode: 0, timeMs: 12, memoryKb: 4100 }] });

    const runWa = await request(app)
      .post('/api/submissions/run')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ problemId, language: 'python', sourceCode: 'print(999)' });

    expect(runWa.status).toBe(200);
    expect(runWa.body.data.verdict).toBe('Wrong Answer');
    expect(runWa.body.data.passedTestCases).toBe(0);
  });

  it('evaluates hidden cases server-side, prevents duplicate points, and protects submission privacy', async () => {
    const spy = jest.spyOn(executor, 'execute');
    spy.mockResolvedValueOnce({
      compileError: null,
      runs: [{ status: 'ok', stdout: '25\n', stderr: '', exitCode: 0, timeMs: 15, memoryKb: 5000 }, { status: 'ok', stdout: '5\n', stderr: '', exitCode: 0, timeMs: 22, memoryKb: 5100 }],
    });

    const submit1 = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ problemId, language: 'python', sourceCode: 'a,b=map(int,input().split());print(a+b)' });

    expect(submit1.status).toBe(202);
    const subId1 = submit1.body.data.submission._id;
    await processSubmissionJob(subId1);

    const check1 = await request(app)
      .get(`/api/submissions/${subId1}`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(check1.status).toBe(200);
    expect(check1.body.data.submission.verdict).toBe('Accepted');
    expect(check1.body.data.submission.passedTestCases).toBe(2);
    expect(check1.body.data.submission.totalTestCases).toBe(2);

    // Other student cannot view private submission source code
    const forbiddenView = await request(app)
      .get(`/api/submissions/${subId1}`)
      .set('Authorization', `Bearer ${otherStudentToken}`);
    expect(forbiddenView.status).toBe(403);

    // Second Accepted submission on same problem must NOT double-award points (Medium = 25 pts)
    spy.mockResolvedValueOnce({
      compileError: null,
      runs: [{ status: 'ok', stdout: '25\n', stderr: '', exitCode: 0, timeMs: 14, memoryKb: 4900 }, { status: 'ok', stdout: '5\n', stderr: '', exitCode: 0, timeMs: 20, memoryKb: 4900 }],
    });

    const submit2 = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ problemId, language: 'python', sourceCode: 'print(sum(map(int,input().split())))' });

    await processSubmissionJob(submit2.body.data.submission._id);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(meRes.body.data.user.totalSolved).toBe(1);
    expect(meRes.body.data.user.totalPoints).toBe(25);
    expect(await Submission.countDocuments({ problemId })).toBe(2);
  });
  it('stores the failing test index and hides program output for contest-style errors', async () => {
    jest.spyOn(executor, 'execute').mockResolvedValueOnce({
      compileError: null,
      runs: [
        { status: 'ok', stdout: '25\n', stderr: '', exitCode: 0, timeMs: 10, memoryKb: 3000 },
        { status: 're', stdout: '', stderr: 'IndexError: boom', exitCode: 1, timeMs: 9, memoryKb: 3000 },
      ],
    });

    const res = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ problemId, language: 'python', sourceCode: 'raise IndexError("boom")' });
    await processSubmissionJob(res.body.data.submission._id);

    const sub = await Submission.findById(res.body.data.submission._id).lean();
    expect(sub.verdict).toBe('Runtime Error');
    expect(sub.passedTestCases).toBe(1);
    expect(sub.failedTestCase).toBe(1);
    expect(sub.errorMessage).toContain('IndexError'); // practice mode shows stderr
  });

  it('reports Compilation Error with compiler output', async () => {
    jest.spyOn(executor, 'execute').mockResolvedValueOnce({
      compileError: "main.cpp:1:1: error: 'x' does not name a type",
      runs: [],
    });

    const res = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ problemId, language: 'cpp17', sourceCode: 'x' });
    await processSubmissionJob(res.body.data.submission._id);

    const sub = await Submission.findById(res.body.data.submission._id).lean();
    expect(sub.verdict).toBe('Compilation Error');
    expect(sub.compileOutput).toContain('does not name a type');
  });

  it('marks Internal Error (not the user\'s fault) when the sandbox is unavailable', async () => {
    jest.spyOn(executor, 'execute').mockRejectedValueOnce(new Error('docker daemon down'));
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const res = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ problemId, language: 'python', sourceCode: 'print(1)' });
    await processSubmissionJob(res.body.data.submission._id);

    const sub = await Submission.findById(res.body.data.submission._id).lean();
    expect(sub.verdict).toBe('Internal Error');
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${studentToken}`);
    expect(me.body.data.user.totalSolved).toBe(0);
  });
});
