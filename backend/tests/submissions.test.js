const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../src/app');
const { User, Submission } = require('../src/models');
const { ROLES } = require('../src/utils/constants');
const judge0Service = require('../src/services/judge0Service');
const { processSubmissionJob } = require('../src/services/submissionService');

describe('Phase 4: Code Execution & Submission Pipeline', () => {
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

  it('runs sample test cases via Judge0 and reports Accepted or Wrong Answer accurately', async () => {
    const spy = jest.spyOn(judge0Service, 'submitAndPoll');
    spy.mockResolvedValueOnce({
      status: 'Accepted',
      stdout: '3\n',
      stderr: '',
      compileOutput: '',
      timeMs: 18,
      memoryKb: 4200,
    });

    const runOk = await request(app)
      .post('/api/submissions/run')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ problemId, language: 'python', sourceCode: 'print(3)' });

    expect(runOk.status).toBe(200);
    expect(runOk.body.data.verdict).toBe('Accepted');
    expect(runOk.body.data.passedTestCases).toBe(1);

    spy.mockResolvedValueOnce({
      status: 'Accepted',
      stdout: '999\n',
      stderr: '',
      compileOutput: '',
      timeMs: 12,
      memoryKb: 4100,
    });

    const runWa = await request(app)
      .post('/api/submissions/run')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ problemId, language: 'python', sourceCode: 'print(999)' });

    expect(runWa.status).toBe(200);
    expect(runWa.body.data.verdict).toBe('Wrong Answer');
    expect(runWa.body.data.passedTestCases).toBe(0);
  });

  it('evaluates hidden cases server-side, prevents duplicate points, and protects submission privacy', async () => {
    const spy = jest.spyOn(judge0Service, 'submitAndPoll');
    spy
      .mockResolvedValueOnce({ status: 'Accepted', stdout: '25\n', timeMs: 15, memoryKb: 5000 })
      .mockResolvedValueOnce({ status: 'Accepted', stdout: '5\n', timeMs: 22, memoryKb: 5100 });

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
    spy
      .mockResolvedValueOnce({ status: 'Accepted', stdout: '25\n', timeMs: 14, memoryKb: 4900 })
      .mockResolvedValueOnce({ status: 'Accepted', stdout: '5\n', timeMs: 20, memoryKb: 4900 });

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
});
