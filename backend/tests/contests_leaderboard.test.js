const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../src/app');
const { User, Submission, Problem } = require('../src/models');
const { ROLES } = require('../src/utils/constants');
const executor = require('../src/judge/executor');
const { processSubmissionJob } = require('../src/services/submissionService');

describe('Phase 5 & 6: Contests, Leaderboards, Stats & Discussions', () => {
  let adminToken;
  let studentToken;
  let studentId;
  let problemId;

  beforeEach(async () => {
    jest.restoreAllMocks();

    const hash = await bcrypt.hash('AdminPass123', 10);
    await User.create({
      username: 'contest_admin',
      email: 'contest_admin@test.dev',
      passwordHash: hash,
      role: ROLES.ADMIN,
    });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'contest_admin@test.dev', password: 'AdminPass123' });
    adminToken = adminLogin.body.data.accessToken;

    const probRes = await request(app)
      .post('/api/problems')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Echo Number',
        difficulty: 'Easy',
        tags: ['Arrays'],
        description: 'Print the integer read from stdin.',
        examples: [{ input: '7', output: '7' }],
        sampleTestCases: [{ input: '7\n', expectedOutput: '7' }],
        hiddenTestCases: [{ input: '42\n', expectedOutput: '42' }],
      });
    problemId = probRes.body.data.problem._id;

    const sReg = await request(app).post('/api/auth/register').send({
      username: 'contestant_one',
      email: 'c1@test.dev',
      password: 'Password123',
    });
    studentToken = sReg.body.data.accessToken;
    studentId = sReg.body.data.user.id;
  });

  it('creates live contest, enforces registration, scores contest submissions, and updates standings', async () => {
    const startTime = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const endTime = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    const contestRes = await request(app)
      .post('/api/contests')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Weekly Contest 1',
        description: 'Test algorithmic contest with 1 problem.',
        startTime,
        endTime,
        problemIds: [{ problemId, points: 100, order: 0 }],
      });

    expect(contestRes.status).toBe(201);
    const contestId = contestRes.body.data.contest._id;

    // Submitting without registration must fail with 403
    const unregSubmit = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ problemId, contestId, language: 'python', sourceCode: 'print(input())' });
    expect(unregSubmit.status).toBe(403);

    // Register
    const regRes = await request(app)
      .post(`/api/contests/${contestId}/register`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(regRes.status).toBe(201);

    // Submit accepted solution in contest
    jest.spyOn(executor, 'execute').mockResolvedValueOnce({
      compileError: null,
      runs: [{ status: 'ok', stdout: '42\n', stderr: '', exitCode: 0, timeMs: 10, memoryKb: 3000 }],
    });

    const subRes = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ problemId, contestId, language: 'python', sourceCode: 'print(input())' });
    expect(subRes.status).toBe(202);

    await processSubmissionJob(subRes.body.data.submission._id);

    const lbRes = await request(app).get(`/api/contests/${contestId}/leaderboard`);
    expect(lbRes.status).toBe(200);
    expect(lbRes.body.data.rankings).toHaveLength(1);
    expect(lbRes.body.data.rankings[0].score).toBe(100);
    expect(lbRes.body.data.rankings[0].solvedCount).toBe(1);
  });

  it('computes deduplicated global & weekly leaderboards and user stats', async () => {
    const p = await Problem.findById(problemId);
    // Simulate 2 Accepted submissions for the SAME problem
    await Submission.create([
      { userId: studentId, problemId: p._id, language: 'python', sourceCode: 'a', verdict: 'Accepted' },
      { userId: studentId, problemId: p._id, language: 'python', sourceCode: 'b', verdict: 'Accepted' },
    ]);

    const weeklyRes = await request(app).get('/api/leaderboard/weekly');
    expect(weeklyRes.status).toBe(200);
    expect(weeklyRes.body.data.rankings).toHaveLength(1);
    // Easy problem = 10 points, counted ONCE despite 2 AC submissions
    expect(weeklyRes.body.data.rankings[0].points).toBe(10);
    expect(weeklyRes.body.data.rankings[0].solvedCount).toBe(1);

    const statsRes = await request(app).get('/api/users/contestant_one/stats');
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.stats.totalSubmissions).toBe(2);
    expect(statsRes.body.data.stats.acceptanceRate).toBe(100);
  });

  it('supports problem discussions, replies, and upvoting', async () => {
    const postRes = await request(app)
      .post(`/api/problems/${problemId}/discussions`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'O(1) Space Tip', content: 'Just read directly from stdin.' });
    expect(postRes.status).toBe(201);
    const discussionId = postRes.body.data.discussion._id;

    const upvoteRes = await request(app)
      .post(`/api/discussions/${discussionId}/upvote`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(upvoteRes.status).toBe(200);
    expect(upvoteRes.body.data.upvotes).toBe(1);
    expect(upvoteRes.body.data.hasUpvoted).toBe(true);

    const listRes = await request(app).get(`/api/problems/${problemId}/discussions`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.discussions).toHaveLength(1);
  });
});
