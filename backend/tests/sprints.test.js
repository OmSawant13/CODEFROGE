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
    // every concept lists each of its plan days once, in order, with the sheet's topic
    for (const c of SPRINTS.flatMap((sp) => sp.concepts)) {
      expect(c.schedule.map((d) => d.day)).toEqual([...new Set(Object.values(c.problemDays))].sort((a, b) => a - b));
      expect(c.schedule.every((d) => typeof d.topic === 'string' && d.topic.length > 0)).toBe(true);
    }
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

  it('unlocks concepts one by one through checkpoint problems', async () => {
    const admin = await User.create({ username: 'cp_admin', email: 'cp@test.dev', passwordHash: 'x'.repeat(60), role: 'admin' });
    const [c1, c2] = SPRINTS[0].concepts;
    const make = (slug) => Problem.create({ title: slug, slug, description: 'A checkpoint problem.', difficulty: 'Easy', createdBy: admin._id });
    const cp1 = await make(c1.checkpoint);
    await make(c2.checkpoint);

    const guest = await request(app).get('/api/sprints/3-lpa');
    expect(guest.body.data.sprint.concepts.map((c) => c.unlocked).slice(0, 2)).toEqual([true, false]);

    const reg = await request(app).post('/api/auth/register').send({ username: 'learner', email: 'learner@test.dev', password: 'Password123' });
    const auth = { Authorization: `Bearer ${reg.body.data.accessToken}` };
    const before = (await request(app).get('/api/sprints/3-lpa').set(auth)).body.data.sprint.concepts;
    expect(before[0]).toMatchObject({ unlocked: true, passed: false });
    expect(before[0].checkpoint.slug).toBe(c1.checkpoint);
    expect(before[1].unlocked).toBe(false);

    await User.updateOne({ email: 'learner@test.dev' }, { $addToSet: { solvedProblemIds: cp1._id } });
    const after = (await request(app).get('/api/sprints/3-lpa').set(auth)).body.data.sprint.concepts;
    expect(after[0].passed).toBe(true);
    expect(after[1].unlocked).toBe(true);
    expect(after[2].unlocked).toBe(false);
  });

  it('persists lesson step progress in DB and includes sprint completion on dashboard', async () => {
    const admin = await User.create({ username: 'dash_admin', email: 'da@test.dev', passwordHash: 'x'.repeat(60), role: 'admin' });
    const [first] = SPRINTS[0].concepts[0].problems;
    const p = await Problem.create({ title: 'First', slug: first, description: 'Solve first.', difficulty: 'Easy', createdBy: admin._id });

    const reg = await request(app).post('/api/auth/register').send({ username: 'dbuser', email: 'db@test.dev', password: 'Password123' });
    const auth = { Authorization: `Bearer ${reg.body.data.accessToken}` };

    const guestSave = await request(app).put('/api/sprints/3-lpa/progress').send({ conceptId: 'programming-basics', day: 1, step: 2 });
    expect(guestSave.status).toBe(401);

    const saved = await request(app).put('/api/sprints/3-lpa/progress').set(auth).send({ conceptId: 'programming-basics', day: 1, step: 2 });
    expect(saved.status).toBe(200);
    expect(saved.body.data.progress).toEqual({ key: 'programming-basics_d1', step: 2 });

    const badDay = await request(app).put('/api/sprints/3-lpa/progress').set(auth).send({ conceptId: 'programming-basics', day: 99, step: 1 });
    expect(badDay.status).toBe(400);

    await User.updateOne({ email: 'db@test.dev' }, { $addToSet: { solvedProblemIds: p._id } });
    const sprintRes = await request(app).get('/api/sprints/3-lpa').set(auth);
    expect(sprintRes.status).toBe(200);
    expect(sprintRes.body.data.sprint.lessonProgress).toEqual({ 'programming-basics_d1': 2 });
    expect(sprintRes.body.data.sprint.completed).toBe(true);

    const dash = await request(app).get('/api/users/dashboard').set(auth);
    expect(dash.status).toBe(200);
    expect(dash.body.data.sprints[0]).toMatchObject({ id: '3-lpa', solvedCount: 1, problemCount: 1, completed: true });
    expect(dash.body.data.sprints[1]).toMatchObject({ id: '6-lpa', completed: false });
  });
});
