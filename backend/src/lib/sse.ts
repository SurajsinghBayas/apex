import { EventEmitter } from 'events';

export type SseEvent =
  | { type: 'plan'; tasks: unknown[] }
  | { type: 'assumption'; text: string }
  | { type: 'clarify'; question: string }
  | { type: 'token'; anchorId: string; token: string }
  | { type: 'done'; anchorId: string; output: string }
  | { type: 'merged'; output: string }
  | { type: 'error'; anchorId?: string; message: string; retryable: boolean }
  | { type: 'warning'; message: string; failed?: { anchorId: string; reason: string }[] }
  | { type: 'handoff'; taskId: string; anchorId: string; message: string }
  | { type: 'skipped'; taskId: string; message: string }
  | { type: 'injection'; anchorId: string; message: string }
  | { type: 'replan'; message: string }
  | { type: 'heartbeat' };

const sessionEmitters = new Map<string, EventEmitter>();

export function getOrCreateEmitter(sessionId: string): EventEmitter {
  let emitter = sessionEmitters.get(sessionId);
  if (!emitter) {
    emitter = new EventEmitter();
    emitter.setMaxListeners(50);
    sessionEmitters.set(sessionId, emitter);
  }
  return emitter;
}

export function emitToSession(sessionId: string, event: SseEvent) {
  const emitter = sessionEmitters.get(sessionId);
  emitter?.emit('event', event);
}

export function removeEmitter(sessionId: string) {
  sessionEmitters.delete(sessionId);
}

export function cleanupSession(sessionId: string) {
  const emitter = sessionEmitters.get(sessionId);
  if (emitter) {
    emitter.removeAllListeners();
    sessionEmitters.delete(sessionId);
  }
}
