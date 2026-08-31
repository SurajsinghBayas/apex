import 'dotenv/config';
import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import sensible from '@fastify/sensible';
import rateLimit from '@fastify/rate-limit';

import { healthRoutes }      from '../routes/health.js';
import { authRoutes }        from '../routes/auth.js';
import { projectRoutes }     from '../routes/projects.js';
import { anchorRoutes }      from '../routes/anchors.js';
import { modelConfigRoutes } from '../routes/model-configs.js';
import { sessionRedis }      from '../lib/redis.js';
import { db }                from '../lib/db.js';
import { users, projects as projectsTable, modelConfigs } from '../schema/index.js';
import { eq } from 'drizzle-orm';

// Intentionally NOT importing workers (anchor/merge/context) — they're BullMQ
// processors that belong in a separate process and not needed for route tests.
// Intentionally NOT importing sessionRoutes to avoid pulling in legendEngine
// and contextService which would try to enqueue real BullMQ jobs in tests.

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: false });

  await app.register(cors, { origin: true, credentials: true });
  await app.register(jwt, { secret: process.env.JWT_SECRET! });
  await app.register(sensible);
  // In tests, use in-memory store with high limit so rate-limiting doesn't
  // interfere with test assertions (Redis-backed limits persist across runs).
  await app.register(rateLimit, { global: true, max: 10_000, timeWindow: '1 minute' });

  app.setErrorHandler((error, _request, reply) => {
    const statusCode = error.statusCode ?? 500;
    reply.status(statusCode).send({
      error: statusCode < 500 ? error.message : 'Internal server error',
    });
  });

  await app.register(healthRoutes);
  await app.register(authRoutes);
  await app.register(projectRoutes);
  await app.register(anchorRoutes);
  await app.register(modelConfigRoutes);

  await app.ready();
  return app;
}

/** Returns a unique test email that will not conflict between runs. */
export function makeTestEmail(): string {
  return `test-${Date.now()}-${Math.random().toString(36).slice(2)}@apex-test.local`;
}

/** Delete a test user and all their data (projects, model_configs). */
export async function cleanupTestUser(email: string): Promise<void> {
  try {
    const user = await db.query.users.findFirst({ where: eq(users.email, email) });
    if (!user) return;
    // Delete child records first in case FKs don't cascade
    await db.delete(modelConfigs).where(eq(modelConfigs.userId, user.id));
    await db.delete(projectsTable).where(eq(projectsTable.userId, user.id));
    await db.delete(users).where(eq(users.id, user.id));
  } catch {
    // Best-effort — don't fail tests on cleanup errors
  }
}

/** Register a user and return the JWT token + userId. */
export async function registerTestUser(app: FastifyInstance, email: string, password = 'TestPass123!'): Promise<{ token: string; userId: string }> {
  const res = await app.inject({
    method:  'POST',
    url:     '/auth/register',
    payload: { email, password, name: 'Test User' },
  });
  const body = res.json<{ token: string; user: { id: string } }>();
  return { token: body.token, userId: body.user.id };
}
