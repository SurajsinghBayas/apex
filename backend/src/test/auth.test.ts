import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp, makeTestEmail, cleanupTestUser } from './helpers.js';

let app: FastifyInstance;
const email    = makeTestEmail();
const password = 'TestPass123!';

beforeAll(async () => {
  app = await buildApp();
});

afterAll(async () => {
  await cleanupTestUser(email);
  await app.close();
});

describe('POST /auth/register', () => {
  it('creates a user and returns a JWT token', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/auth/register',
      payload: { email, password, name: 'Test User' },
    });
    expect(res.statusCode).toBe(201);

    const body = res.json<{ token: string; user: { id: string; email: string } }>();
    expect(typeof body.token).toBe('string');
    expect(body.token.split('.').length).toBe(3); // JWT has 3 parts
    expect(body.user.email).toBe(email);
    expect(body.user.id).toBeTruthy();
  });

  it('returns 409 when email already registered', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/auth/register',
      payload: { email, password },
    });
    expect(res.statusCode).toBe(409);
    expect(res.json<{ error: string }>().error).toMatch(/already registered/i);
  });

  it('returns 400 for an invalid email', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/auth/register',
      payload: { email: 'not-an-email', password },
    });
    expect(res.statusCode).toBe(400);
  });

  it('returns 400 when password is too short (<8 chars)', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/auth/register',
      payload: { email: makeTestEmail(), password: 'short' },
    });
    expect(res.statusCode).toBe(400);
  });

  it('returns 400 when body is missing', async () => {
    const res = await app.inject({ method: 'POST', url: '/auth/register' });
    expect(res.statusCode).toBe(400);
  });
});

describe('POST /auth/login', () => {
  it('returns a token for valid credentials', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/auth/login',
      payload: { email, password },
    });
    expect(res.statusCode).toBe(200);

    const body = res.json<{ token: string; user: { id: string } }>();
    expect(typeof body.token).toBe('string');
    expect(body.user.id).toBeTruthy();
    // passwordHash must not appear in response
    expect(JSON.stringify(body)).not.toContain('passwordHash');
  });

  it('returns 401 for wrong password', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/auth/login',
      payload: { email, password: 'WrongPassword99!' },
    });
    expect(res.statusCode).toBe(401);
    expect(res.json<{ error: string }>().error).toMatch(/invalid/i);
  });

  it('returns 401 for unknown email', async () => {
    const res = await app.inject({
      method:  'POST',
      url:     '/auth/login',
      payload: { email: 'nobody@nowhere.invalid', password },
    });
    expect(res.statusCode).toBe(401);
  });

  it('returns 400 for missing body', async () => {
    const res = await app.inject({ method: 'POST', url: '/auth/login' });
    expect(res.statusCode).toBe(400);
  });
});
