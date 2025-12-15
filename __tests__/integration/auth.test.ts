import request from 'supertest';
import express, { Express } from 'express';
import { authMiddleware } from '../../src/middleware/auth.middleware';
import { register, login, me } from '../../src/controllers/auth.controller';
import { UserModel } from '../../src/models/user.model';
import { cleanupCollections } from '../setup';

let app: Express;

beforeAll(() => {
  app = express();
  app.use(express.json());
  app.post('/auth/register', register);
  app.post('/auth/login', login);
  app.get('/auth/me', authMiddleware, me);
});

beforeEach(async () => {
  await cleanupCollections();
});

afterEach(async () => {
  await cleanupCollections();
});

describe('Auth Endpoints', () => {
  it('should register a new user', async () => {
    const res = await request(app).post('/auth/register').send({
      email: 'test@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data.email).toBe('test@example.com');
  });

  it('should reject duplicate email registration', async () => {
    await request(app)
      .post('/auth/register')
      .send({ email: 'test@example.com', password: 'pass123' });

    const res = await request(app)
      .post('/auth/register')
      .send({ email: 'test@example.com', password: 'pass456' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('should login with valid credentials', async () => {
    await request(app)
      .post('/auth/register')
      .send({ email: 'user@example.com', password: 'password123' });

    const res = await request(app).post('/auth/login').send({
      email: 'user@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('token');
    expect(typeof res.body.data.token).toBe('string');
  });

  it('should reject login with wrong password', async () => {
    await request(app)
      .post('/auth/register')
      .send({ email: 'user@example.com', password: 'password123' });

    const res = await request(app).post('/auth/login').send({
      email: 'user@example.com',
      password: 'wrongpassword',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('should get current user with valid token', async () => {
    const registerRes = await request(app)
      .post('/auth/register')
      .send({ email: 'user@example.com', password: 'password123' });
    const userId = registerRes.body.data.id;

    const loginRes = await request(app).post('/auth/login').send({
      email: 'user@example.com',
      password: 'password123',
    });
    const token = loginRes.body.data.token;

    const res = await request(app).get('/auth/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe('user@example.com');
  });

  it('should reject request without authorization header', async () => {
    const res = await request(app).get('/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('should reject request with invalid token', async () => {
    const res = await request(app).get('/auth/me').set('Authorization', 'Bearer invalid-token-xyz');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
