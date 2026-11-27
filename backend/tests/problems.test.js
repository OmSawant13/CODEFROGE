const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../src/app');
const { User, ProblemTestCase } = require('../src/models');
const { ROLES } = require('../src/utils/constants');

describe('Phase 2: Problems, Hidden Test-Case Isolation & Bookmarks', () => {
  let adminToken;
  let studentToken;

  const sampleProblemPayload = {
    title: 'Add Two Numbers Test',
    difficulty: 'Easy',
    tags: ['Arrays', 'Hash Maps'],
    description: 'Read two integers and print their sum to stdout.',
    examples: [{ input: '2 3', output: '5', explanation: '2 + 3 = 5' }],
    sampleTestCases: [{ input: '2 3\n', expectedOutput: '5' }],
    hiddenTestCases: [
      { input: '10 20\n', expectedOutput: '30' },
      { input: '-5 5\n', expectedOutput: '0' },
    ],
  };

  beforeEach(async () => {
    const hash = await bcrypt.hash('AdminPass123', 10);
    await User.create({
      username: 'admin_user',
      email: 'admin@test.dev',
      passwordHash: hash,
      role: ROLES.ADMIN,
    });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'admin@test.dev', password: 'AdminPass123' });
    adminToken = adminLogin.body.data.accessToken;

    const studentReg = await request(app).post('/api/auth/register').send({
      username: 'student_one',
      email: 'student@test.dev',
      password: 'Password123',
    });
    studentToken = studentReg.body.data.accessToken;
  });

  it('allows Admin to create a problem with hidden test cases and forbids students', async () => {
    const forbidden = await request(app)
      .post('/api/problems')
      .set('Authorization', `Bearer ${studentToken}`)
      .send(sampleProblemPayload);
    expect(forbidden.status).toBe(403);

    const created = await request(app)
      .post('/api/problems')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(sampleProblemPayload);
    expect(created.status).toBe(201);
    expect(created.body.data.problem.slug).toBe('add-two-numbers-test');

    const storedHidden = await ProblemTestCase.find({
      problemId: created.body.data.problem._id,
    });
    expect(storedHidden).toHaveLength(2);
  });

  it('retrieves problems with search/filter/pagination and NEVER leaks hidden test cases', async () => {
    const created = await request(app)
      .post('/api/problems')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(sampleProblemPayload);

    const problemId = created.body.data.problem._id;

    // Public list
    const listRes = await request(app).get('/api/problems?difficulty=Easy&search=Add');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.problems).toHaveLength(1);
    expect(listRes.body.data.problems[0].hiddenTestCases).toBeUndefined();

    // Public detail
    const detailRes = await request(app)
      .get('/api/problems/add-two-numbers-test')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.problem.hiddenTestCases).toBeUndefined();

    // Student cannot call admin testcases endpoint
    const studentTcRes = await request(app)
      .get(`/api/problems/${problemId}/testcases`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentTcRes.status).toBe(403);

    // Admin can retrieve hidden test cases
    const adminTcRes = await request(app)
      .get(`/api/problems/${problemId}/testcases`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminTcRes.status).toBe(200);
    expect(adminTcRes.body.data.testCases).toHaveLength(2);
  });

  it('supports bookmarking and removing bookmarks for authenticated users', async () => {
    const created = await request(app)
      .post('/api/problems')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(sampleProblemPayload);
    const problemId = created.body.data.problem._id;

    const addRes = await request(app)
      .post(`/api/bookmarks/${problemId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(addRes.status).toBe(201);

    const listRes = await request(app)
      .get('/api/bookmarks')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.bookmarks).toHaveLength(1);

    const delRes = await request(app)
      .delete(`/api/bookmarks/${problemId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(delRes.status).toBe(200);
  });
});
