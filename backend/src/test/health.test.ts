import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from './helpers.js';
import { sessionRedis } from '../lib/redis.js';

let app: FastifyInstance;

beforeAll(async () => {
  app = await buildApp();
});

afterAll(async () => {
  await app.close();
  sessionRedis.disconnect();
});

describe('GET /health', () => {
  it('returns status ok with db and redis fulfilled', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);

    const body = res.json<{ status: string; db: string; redis: string; time: string }>();
    expect(body.status).toBe('ok');
    expect(body.db).toBe('fulfilled');
    expect(body.redis).toBe('fulfilled');
    expect(body.time).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});
