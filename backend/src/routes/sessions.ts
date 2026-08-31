import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { db } from '../lib/db.js';
import { sessions, projects } from '../schema/index.js';
import { eq, and } from 'drizzle-orm';
import { legendEngine } from '../services/legend-engine/index.js';
import { contextService } from '../services/context-service/index.js';
import { requireAuth } from '../middleware/auth.js';

const startSessionBody = z.object({
  projectId: z.string().uuid(),
  userInput: z.string().min(1).max(10_000),
});

export async function sessionRoutes(fastify: FastifyInstance) {
  fastify.post('/session/start', { preHandler: requireAuth }, async (request, reply) => {
    const userId = (request.user as any).id as string;

    const body = startSessionBody.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const { projectId, userInput } = body.data;

    // Verify the authenticated user owns this project
    const project = await db.query.projects.findFirst({
      where: and(eq(projects.id, projectId), eq(projects.userId, userId)),
    });
    if (!project) return reply.status(403).send({ error: 'Forbidden' });

    try {
      await contextService.checkRateLimit(userId);
    } catch {
      return reply.status(429).send({ error: 'Rate limit exceeded — max 20 sessions/min' });
    }

    const [session] = await db.insert(sessions).values({
      projectId,
      userId,
      userInput,
      status: 'pending',
    }).returning();

    await contextService.setSessionState(session.id, {
      status:           'pending',
      mergeStrategy:    'synthesis',
      pendingAnchors:   [],
      completedAnchors: [],
      failedAnchors:    [],
      tokenBudgetUsd:   0.50,
      startedAt:        Date.now(),
    });

    legendEngine.run(session.id, userInput, projectId).catch((err) => {
      fastify.log.error({ sessionId: session.id, err: err.message }, '[Legend] session failed');
    });

    return reply.status(201).send({ sessionId: session.id });
  });

  fastify.get<{ Params: { id: string } }>('/session/:id', { preHandler: requireAuth }, async (request, reply) => {
    const userId  = (request.user as any).id as string;
    const session = await db.query.sessions.findFirst({
      where: eq(sessions.id, request.params.id),
    });
    if (!session) return reply.status(404).send({ error: 'Session not found' });
    if (session.userId !== userId) return reply.status(403).send({ error: 'Forbidden' });
    return session;
  });
}
