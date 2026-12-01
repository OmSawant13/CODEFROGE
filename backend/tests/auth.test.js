const request = require('supertest');
const bcrypt = require('bcrypt');
const app = require('../src/app');
const { User } = require('../src/models');
const { ROLES } = require('../src/utils/constants');
const { requestPasswordReset } = require('../src/services/authService');

describe('Phase 1: Authentication & RBAC API', () => {
  const validUser = {
    username: 'om_coder',
    email: 'om@codeforge.dev',
    password: 'Password123',
  };

  describe('POST /api/auth/register', () => {
    it('registers a student user, hashes password, sets HttpOnly refresh cookie, and returns access token', async () => {
      const res = await request(app).post('/api/auth/register').send(validUser);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.user.username).toBe('om_coder');
      expect(res.body.data.user.role).toBe(ROLES.STUDENT);
      expect(res.body.data.user.passwordHash).toBeUndefined();

      const cookies = res.headers['set-cookie'];
      expect(cookies).toBeDefined();
      expect(cookies.some((c) => c.startsWith('refreshToken=') && c.includes('HttpOnly'))).toBe(
        true
      );

      const savedUser = await User.findOne({ email: validUser.email }).select('+passwordHash');
      expect(savedUser).not.toBeNull();
      expect(savedUser.passwordHash).not.toBe(validUser.password);
    });

    it('rejects privilege escalation attempts via role field in registration body', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...validUser, role: 'admin' });

      expect(res.status).toBe(201);
      expect(res.body.data.user.role).toBe(ROLES.STUDENT);
    });

    it('rejects duplicate email or username with 409', async () => {
      await request(app).post('/api/auth/register').send(validUser);
      const res = await request(app).post('/api/auth/register').send(validUser);

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('rejects weak passwords with 400', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...validUser, password: 'weak' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login & GET /api/auth/me', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send(validUser);
    });

    it('logs in by email or username and accesses /api/auth/me', async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ identifier: 'om_coder', password: validUser.password });

      expect(loginRes.status).toBe(200);
      const token = loginRes.body.data.accessToken;

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.data.user.email).toBe(validUser.email);
    });

    it('rejects invalid credentials with 401', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ identifier: validUser.email, password: 'WrongPassword1' });

      expect(res.status).toBe(401);
    });

    it('blocks /api/auth/me without Bearer token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/auth/refresh (Rotation & Reuse Detection) & Logout', () => {
    it('rotates refresh token and invalidates token family if an old token is replayed', async () => {
      const regRes = await request(app).post('/api/auth/register').send(validUser);
      const firstCookie = regRes.headers['set-cookie'][0];

      // First legitimate refresh
      const refresh1 = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', firstCookie);

      expect(refresh1.status).toBe(200);
      expect(refresh1.body.data.accessToken).toBeDefined();
      const secondCookie = refresh1.headers['set-cookie'][0];
      expect(secondCookie).not.toBe(firstCookie);

      // Replaying it immediately looks like a lost race (two tabs refreshing at once): 409, no revocation
      const raceRes = await request(app).post('/api/auth/refresh').set('Cookie', firstCookie);
      expect(raceRes.status).toBe(409);

      // Replaying it after the grace window is treated as a stolen token
      const realNow = Date.now();
      const clock = jest.spyOn(Date, 'now').mockReturnValue(realNow + 11000);
      const replayRes = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', firstCookie);
      clock.mockRestore();

      expect(replayRes.status).toBe(401);

      // Family must now be revoked, so even secondCookie is invalidated
      const refreshAfterBreach = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', secondCookie);

      expect(refreshAfterBreach.status).toBe(401);
    });

    it('handles parallel refreshes with one winner and no server errors', async () => {
      const regRes = await request(app).post('/api/auth/register').send(validUser);
      const cookie = regRes.headers['set-cookie'][0];

      const results = await Promise.all(
        Array.from({ length: 5 }, () => request(app).post('/api/auth/refresh').set('Cookie', cookie))
      );
      const codes = results.map((r) => r.status).sort();
      expect(codes).toEqual([200, 409, 409, 409, 409]);

      // The winner's new token keeps working.
      const winner = results.find((r) => r.status === 200);
      const next = await request(app).post('/api/auth/refresh').set('Cookie', winner.headers['set-cookie'][0]);
      expect(next.status).toBe(200);
    });

    it('revokes refresh session on logout', async () => {
      const regRes = await request(app).post('/api/auth/register').send(validUser);
      const cookie = regRes.headers['set-cookie'][0];

      const logoutRes = await request(app).post('/api/auth/logout').set('Cookie', cookie);
      expect(logoutRes.status).toBe(200);

      const refreshRes = await request(app).post('/api/auth/refresh').set('Cookie', cookie);
      expect(refreshRes.status).toBe(401);
    });
  });

  describe('Password Reset Workflow', () => {
    it('resets password with valid token and rejects reused token', async () => {
      await request(app).post('/api/auth/register').send(validUser);
      const rawToken = await requestPasswordReset(validUser.email);
      expect(rawToken).toBeTruthy();

      const resetRes = await request(app).post('/api/auth/reset-password').send({
        token: rawToken,
        newPassword: 'NewPassword456',
      });
      expect(resetRes.status).toBe(200);

      // Old password fails
      const oldLogin = await request(app)
        .post('/api/auth/login')
        .send({ identifier: validUser.email, password: validUser.password });
      expect(oldLogin.status).toBe(401);

      // New password succeeds
      const newLogin = await request(app)
        .post('/api/auth/login')
        .send({ identifier: validUser.email, password: 'NewPassword456' });
      expect(newLogin.status).toBe(200);

      // Token cannot be reused
      const reuseReset = await request(app).post('/api/auth/reset-password').send({
        token: rawToken,
        newPassword: 'AnotherPassword789',
      });
      expect(reuseReset.status).toBe(400);
    });
  });

  describe('Role-Based Access Control (RBAC)', () => {
    it('forbids students from admin endpoints and unapproved contest managers from contest workspace', async () => {
      const studentRes = await request(app).post('/api/auth/register').send(validUser);
      const studentToken = studentRes.body.data.accessToken;

      const forbiddenAdmin = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${studentToken}`);
      expect(forbiddenAdmin.status).toBe(403);

      const forbiddenContest = await request(app)
        .get('/api/admin/contest-workspace-access')
        .set('Authorization', `Bearer ${studentToken}`);
      expect(forbiddenContest.status).toBe(403);

      // Create an Admin user directly in DB
      const passwordHash = await bcrypt.hash('AdminPass123', 10);
      await User.create({
        username: 'super_admin',
        email: 'admin@codeforge.dev',
        passwordHash,
        role: ROLES.ADMIN,
      });

      const adminLogin = await request(app)
        .post('/api/auth/login')
        .send({ identifier: 'admin@codeforge.dev', password: 'AdminPass123' });
      const adminToken = adminLogin.body.data.accessToken;

      const usersRes = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(usersRes.status).toBe(200);
      expect(usersRes.body.data.users.length).toBe(2);

      // Promote student to unapproved contest_manager first
      const studentId = studentRes.body.data.user.id;
      await request(app)
        .patch(`/api/admin/users/${studentId}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: ROLES.CONTEST_MANAGER, contestManagerApproved: false });

      const unapprovedAccess = await request(app)
        .get('/api/admin/contest-workspace-access')
        .set('Authorization', `Bearer ${studentToken}`);
      expect(unapprovedAccess.status).toBe(403);

      // Approve contest manager
      await request(app)
        .patch(`/api/admin/users/${studentId}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: ROLES.CONTEST_MANAGER, contestManagerApproved: true });

      // Re-login to refresh JWT role claim
      const cmLogin = await request(app)
        .post('/api/auth/login')
        .send({ identifier: validUser.email, password: validUser.password });

      const approvedAccess = await request(app)
        .get('/api/admin/contest-workspace-access')
        .set('Authorization', `Bearer ${cmLogin.body.data.accessToken}`);
      expect(approvedAccess.status).toBe(200);
    });
  });
});
