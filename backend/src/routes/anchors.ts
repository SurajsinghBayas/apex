import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { db } from '../lib/db.js';
import { projects } from '../schema/index.js';
import { eq, and } from 'drizzle-orm';
import { anchorService } from '../services/anchor-service/index.js';
import { requireAuth } from '../middleware/auth.js';

const createAnchorBody = z.object({
  projectId:     z.string().uuid(),
  name:          z.string().min(1).max(100),
  role:          z.string().min(1).max(50),
  systemPrompt:  z.string().min(1).max(10_000),
  modelConfigId: z.string().uuid(),
  isLegend:      z.boolean().optional(),
});

const updateAnchorBody = z.object({
  name:          z.string().min(1).max(100).optional(),
  role:          z.string().min(1).max(50).optional(),
  systemPrompt:  z.string().min(1).max(10_000).optional(),
  modelConfigId: z.string().uuid().optional(),
});

const injectContextBody = z.object({
  content: z.string().min(1).max(10_000),
});

const listQuery = z.object({
  projectId: z.string().uuid(),
  limit:     z.coerce.number().int().min(1).max(100).default(50),
  cursor:    z.string().uuid().optional(),
});

async function assertProjectOwner(userId: string, projectId: string): Promise<boolean> {
  const project = await db.query.projects.findFirst({
    where: and(eq(projects.id, projectId), eq(projects.userId, userId)),
  });
  return !!project;
}

export async function anchorRoutes(fastify: FastifyInstance) {
  fastify.post('/anchors', { preHandler: requireAuth }, async (request, reply) => {
    const body = createAnchorBody.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const userId = (request.user as any).id as string;
    if (!(await assertProjectOwner(userId, body.data.projectId))) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    try {
      const anchor = await anchorService.create(body.data);
      return reply.status(201).send(anchor);
    } catch (err: any) {
      return reply.status(409).send({ error: err.message });
    }
  });

  fastify.get('/anchors', { preHandler: requireAuth }, async (request, reply) => {
    const query = listQuery.safeParse(request.query);
    if (!query.success) return reply.status(400).send({ error: query.error.flatten() });

    const userId = (request.user as any).id as string;
    if (!(await assertProjectOwner(userId, query.data.projectId))) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    const { projectId, limit, cursor } = query.data;
    return anchorService.list(projectId, { limit, cursor });
  });

  fastify.get<{ Params: { id: string } }>('/anchors/:id', { preHandler: requireAuth }, async (request, reply) => {
    const userId = (request.user as any).id as string;
    const anchor = await anchorService.get(request.params.id);
    if (!anchor) return reply.status(404).send({ error: 'Anchor not found' });

    if (!(await assertProjectOwner(userId, anchor.projectId))) {
      return reply.status(403).send({ error: 'Forbidden' });
    }
    return anchor;
  });

  fastify.patch<{ Params: { id: string } }>('/anchors/:id', { preHandler: requireAuth }, async (request, reply) => {
    const body = updateAnchorBody.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const userId = (request.user as any).id as string;
    const anchor = await anchorService.get(request.params.id);
    if (!anchor) return reply.status(404).send({ error: 'Anchor not found' });

    if (!(await assertProjectOwner(userId, anchor.projectId))) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    const updated = await anchorService.update(request.params.id, body.data);
    if (!updated) return reply.status(404).send({ error: 'Anchor not found' });
    return updated;
  });

  fastify.delete<{ Params: { id: string } }>('/anchors/:id', { preHandler: requireAuth }, async (request, reply) => {
    const userId = (request.user as any).id as string;
    const anchor = await anchorService.get(request.params.id);
    if (!anchor) return reply.status(404).send({ error: 'Anchor not found' });

    if (!(await assertProjectOwner(userId, anchor.projectId))) {
      return reply.status(403).send({ error: 'Forbidden' });
    }

    await anchorService.delete(request.params.id);
    return reply.status(204).send();
  });

  fastify.post<{ Params: { id: string }; Querystring: { sessionId: string } }>(
    '/anchors/:id/inject',
    { preHandler: requireAuth },
    async (request, reply) => {
      const { sessionId } = request.query as { sessionId?: string };
      if (!sessionId) return reply.status(400).send({ error: 'sessionId query param required' });

      const body = injectContextBody.safeParse(request.body);
      if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

      const userId = (request.user as any).id as string;
      const anchor = await anchorService.get(request.params.id);
      if (!anchor) return reply.status(404).send({ error: 'Anchor not found' });

      if (!(await assertProjectOwner(userId, anchor.projectId))) {
        return reply.status(403).send({ error: 'Forbidden' });
      }

      const result = await anchorService.injectContext(sessionId, request.params.id, body.data.content);
      return { result };
    },
  );
}
