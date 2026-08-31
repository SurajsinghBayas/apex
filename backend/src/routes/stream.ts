import type { FastifyInstance } from 'fastify';
import { getOrCreateEmitter, removeEmitter } from '../lib/sse.js';
import type { SseEvent } from '../lib/sse.js';
import { requireAuth } from '../middleware/auth.js';

export async function streamRoutes(fastify: FastifyInstance) {
  fastify.get<{ Params: { id: string } }>('/session/:id/stream', { preHandler: requireAuth }, async (request, reply) => {
    const { id: sessionId } = request.params;

    reply.raw.writeHead(200, {
      'Content-Type':  'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection':    'keep-alive',
      'X-Accel-Buffering': 'no',
    });

    const emitter = getOrCreateEmitter(sessionId);

    const send = (event: SseEvent) => {
      reply.raw.write(`data: ${JSON.stringify(event)}\n\n`);
    };

    emitter.on('event', send);

    // Heartbeat every 15s — prevents load balancers killing idle connections
    const heartbeat = setInterval(() => {
      reply.raw.write(`data: ${JSON.stringify({ type: 'heartbeat' })}\n\n`);
    }, 15_000);

    // Cleanup on disconnect
    request.socket.on('close', () => {
      clearInterval(heartbeat);
      emitter.off('event', send);
      if (emitter.listenerCount('event') === 0) {
        removeEmitter(sessionId);
      }
    });

    // Keep connection open — do not return
    await new Promise<void>((resolve) => request.socket.once('close', resolve));
  });
}
