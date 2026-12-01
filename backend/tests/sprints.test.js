const request = require('supertest');
const fs = require('fs');
const path = require('path');
const app = require('../src/app');
const { Problem, User } = require('../src/models');
const { SPRINTS, allSprintSlugs } = require('../src/utils/sprints');

describe('Sprints (DSA by target package)', () => {
  it('assigns every problem in the problem set to exactly one concept', () => {
    const setDir = path.join(__dirname, '../problems/set');
    const slugs = fs.readdirSync(setDir).filter((f) => f.endsWith('.js')).flatMap((f) => {
      const mod = require(path.join(setDir, f));
      return (Array.isArray(mod) ? mod : [mod]).map((p) => p.slug);
    });
    const used = allSprintSlugs();
    expect(new Set(used).size).toBe(used.length);
    expect([...used].sort()).toEqual([...slugs].sort());
  });

  it('lists levels with cumulative counts and per-user progress', async () => {
    const admin = await User.create({ username: 'sprint_admin', email: 'sa@test.dev', passwordHash: 'x'.repeat(60), role: 'admin' });
    const [first] = SPRINTS[0].concepts[0].problems;
    const p = await Problem.create({ title: 'FizzBuzz', slug: first, description: 'Say fizz and buzz.', difficulty: 'Easy', createdBy: admin._id });

    const reg = await request(app).post('/api/auth/register').send({ username: 'sprinter', email: 'sprinter@test.dev', password: 'Password123' });
    await User.updateOne({ email: 'sprinter@test.dev' }, { $addToSet: { solvedProblemIds: p._id } });

    const anon = await request(app).get('/api/sprints');
    expect(anon.status).toBe(200);
    expect(anon.body.data.sprints.map((s) => s.label)).toEqual(['3 LPA', '6 LPA', '12 LPA', '25+ LPA']);
    expect(anon.body.data.sprints[0]).toMatchObject({ problemCount: 1, solvedCount: 0, cumulativeProblemCount: 1 });

    const mine = await request(app).get('/api/sprints/3-lpa').set('Authorization', `Bearer ${reg.body.data.accessToken}`);
    expect(mine.status).toBe(200);
    expect(mine.body.data.sprint.solvedCount).toBe(1);
    expect(mine.body.data.sprint.concepts[0].problems[0]).toMatchObject({ slug: first, solved: true });
    expect(mine.body.data.sprint.next).toEqual({ id: '6-lpa', label: '6 LPA' });

    const missing = await request(app).get('/api/sprints/100-lpa');
    expect(missing.status).toBe(404);
  });
});
