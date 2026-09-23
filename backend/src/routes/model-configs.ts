import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { db } from '../lib/db.js';
import { modelConfigs } from '../schema/index.js';
import { eq, and } from 'drizzle-orm';
import { encryptKey, decryptKey } from '../lib/crypto.js';
import { requireAuth } from '../middleware/auth.js';

const createBody = z.object({
  name:        z.string().min(1).max(100),
  provider:    z.enum(['openai', 'anthropic', 'openrouter', 'ollama', 'custom', 'groq', 'bedrock']),
  model:       z.string().min(1).max(100),
  apiKey:      z.string().optional(),
  baseUrl:     z.string().url().optional().or(z.literal('')),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens:   z.number().int().min(1).max(200_000).optional(),
});

const updateBody = createBody.partial();

export async function modelConfigRoutes(fastify: FastifyInstance) {
  fastify.post('/model-configs', { preHandler: requireAuth }, async (request, reply) => {
    const userId = (request.user as any).id as string;
    const body   = createBody.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const { apiKey, ...rest } = body.data;
    const [config] = await db.insert(modelConfigs).values({
      userId,
      ...rest,
      apiKeyEnc:   apiKey ? encryptKey(apiKey) : null,
      temperature: rest.temperature?.toString() ?? '0.7',
      maxTokens:   rest.maxTokens ?? 4096,
    }).returning();

    return reply.status(201).send(sanitize(config));
  });

  fastify.get('/model-configs', { preHandler: requireAuth }, async (request) => {
    const userId  = (request.user as any).id as string;
    const configs = await db.query.modelConfigs.findMany({
      where: eq(modelConfigs.userId, userId),
    });
    return configs.map(sanitize);
  });

  fastify.get<{ Params: { id: string } }>('/model-configs/:id', { preHandler: requireAuth }, async (request, reply) => {
    const userId = (request.user as any).id as string;
    const config = await db.query.modelConfigs.findFirst({
      where: and(eq(modelConfigs.id, request.params.id), eq(modelConfigs.userId, userId)),
    });
    if (!config) return reply.status(404).send({ error: 'Not found' });
    return sanitize(config);
  });

  fastify.patch<{ Params: { id: string } }>('/model-configs/:id', { preHandler: requireAuth }, async (request, reply) => {
    const userId = (request.user as any).id as string;
    const body   = updateBody.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const { apiKey, temperature, ...rest } = body.data;
    const [updated] = await db.update(modelConfigs)
      .set({
        ...rest,
        ...(apiKey !== undefined && { apiKeyEnc: apiKey ? encryptKey(apiKey) : null }),
        ...(temperature !== undefined && { temperature: temperature.toString() }),
      })
      .where(and(eq(modelConfigs.id, request.params.id), eq(modelConfigs.userId, userId)))
      .returning();

    if (!updated) return reply.status(404).send({ error: 'Not found' });
    return sanitize(updated);
  });

  fastify.delete<{ Params: { id: string } }>('/model-configs/:id', { preHandler: requireAuth }, async (request, reply) => {
    const userId = (request.user as any).id as string;
    await db.delete(modelConfigs)
      .where(and(eq(modelConfigs.id, request.params.id), eq(modelConfigs.userId, userId)));
    return reply.status(204).send();
  });
}

// Never expose encrypted key to clients
function sanitize(config: typeof modelConfigs.$inferSelect) {
  const { apiKeyEnc, ...safe } = config;
  return { ...safe, hasApiKey: !!apiKeyEnc };
}
