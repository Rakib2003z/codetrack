import { jest } from '@jest/globals';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import request from 'supertest';

const mockUserDoc = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Test User',
  email: 'test@example.com',
  passwordHash: await bcrypt.hash('secret123', 4),
  handles: [],
  currentRating: 1200,
  maxRating: 1200,
  rank: 'Pupil',
  timezone: 'UTC',
  emailDigestEnabled: true,
  theme: 'dark',
  save: jest.fn().mockResolvedValue(true),
  toObject() {
    return {
      _id: this._id,
      name: this.name,
      email: this.email,
      passwordHash: this.passwordHash,
      handles: this.handles,
      currentRating: this.currentRating,
      maxRating: this.maxRating,
      rank: this.rank,
      timezone: this.timezone,
      emailDigestEnabled: this.emailDigestEnabled,
      theme: this.theme,
    };
  },
};

const makeChainableQuery = (result) => ({
  select: jest.fn().mockResolvedValue(result),
});

const mockUserModel = {
  findOne: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
};

jest.unstable_mockModule('../src/models/User.js', () => ({
  default: mockUserModel,
}));

const { default: app } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');

describe('Authentication & User Security Flows', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUserModel.findOne.mockResolvedValue(null);
    mockUserModel.create.mockResolvedValue(mockUserDoc);
    mockUserModel.findById.mockImplementation(() => {
      const sanitized = { ...mockUserDoc };
      delete sanitized.passwordHash;
      return makeChainableQuery(mockUserDoc);
    });
  });

  it('responds to health check', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('OK');
  });

  it('registers a user, sets httpOnly refresh cookie, and excludes passwordHash', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'new@example.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.user.passwordHash).toBeUndefined();
    const cookies = res.headers['set-cookie'] || [];
    expect(cookies.some((c) => c.startsWith('refreshToken=') && c.includes('HttpOnly') && c.includes('SameSite=Lax'))).toBe(true);
  });

  it('logs in with valid credentials and rejects invalid credentials with INVALID_CREDENTIALS', async () => {
    mockUserModel.findOne.mockResolvedValueOnce(mockUserDoc);
    const validRes = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'secret123',
    });
    expect(validRes.statusCode).toBe(200);
    expect(validRes.body.accessToken).toBeDefined();
    expect(validRes.body.user.passwordHash).toBeUndefined();

    mockUserModel.findOne.mockResolvedValueOnce(mockUserDoc);
    const invalidRes = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'wrongpassword',
    });
    expect(invalidRes.statusCode).toBe(401);
    expect(invalidRes.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(invalidRes.body.error.message).toBe('Invalid email or password');
  });

  it('handles missing, expired, and valid access tokens on protected routes', async () => {
    const missingRes = await request(app).get('/api/users/me');
    expect(missingRes.statusCode).toBe(401);
    expect(missingRes.body.error.code).toBe('UNAUTHORIZED');

    const expiredToken = jwt.sign({ id: mockUserDoc._id }, env.JWT_ACCESS_SECRET, { expiresIn: '-1s' });
    const expiredRes = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expiredRes.statusCode).toBe(401);
    expect(expiredRes.body.error.code).toBe('TOKEN_EXPIRED');

    const validToken = jwt.sign({ id: mockUserDoc._id }, env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
    const okRes = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${validToken}`);
    expect(okRes.statusCode).toBe(200);
    expect(okRes.body.user.email).toBe('test@example.com');
    expect(okRes.body.user.passwordHash).toBeUndefined();
  });

  it('refreshes access token with valid refreshToken cookie and applies rate limit headers', async () => {
    const missingCookieRes = await request(app).post('/api/auth/refresh');
    expect(missingCookieRes.statusCode).toBe(401);
    expect(missingCookieRes.headers['ratelimit-limit']).toBe('60');

    const refreshToken = jwt.sign({ id: mockUserDoc._id }, env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', [`refreshToken=${refreshToken}`]);
    expect(refreshRes.statusCode).toBe(200);
    expect(refreshRes.body.accessToken).toBeDefined();
  });

  it('clears refreshToken cookie on logout', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.statusCode).toBe(200);
    const cookies = res.headers['set-cookie'] || [];
    expect(cookies.some((c) => c.startsWith('refreshToken=;'))).toBe(true);
  });

  it('never exposes passwordHash in PUT /api/users/settings', async () => {
    const validToken = jwt.sign({ id: mockUserDoc._id }, env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
    const res = await request(app)
      .put('/api/users/settings')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ theme: 'dark', emailDigestEnabled: false });

    expect(res.statusCode).toBe(200);
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.user.theme).toBe('dark');
  });
});
