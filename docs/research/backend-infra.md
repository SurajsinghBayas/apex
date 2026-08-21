# Backend Infrastructure — Research Document

**Issue:** #14 — Model Routing, SSE Streaming & Job Queues
**Owner:** Tarang Shah (@tarang-shah-18)
**Team:** Suraj Bayas, Pratik Amane, Aman Rahangdale, Tarang Shah
**Status:** Complete — v1.0
**Date:** 2026-08-21

> **Context:** This document is written in direct reference to the Legend Engine architecture defined in [`legend-engine.md`](./legend-engine.md). Read that first to understand the system being built. This doc covers the infrastructure layer that makes it run — specifically how data flows from an LLM API call all the way to the user's browser in real-time, and how jobs are reliably queued and executed.

---

## Table of Contents

1. [Model Router — Abstraction Design](#1-model-router--abstraction-design)
2. [Provider SDK Deep-Dives](#2-provider-sdk-deep-dives)
3. [SSE Streaming — Implementation Approach](#3-sse-streaming--implementation-approach)
4. [BullMQ — Queue Architecture Decisions](#4-bullmq--queue-architecture-decisions)
5. [Redis — Data Schema for Anchor Context](#5-redis--data-schema-for-anchor-context)
6. [Decision Summary](#6-decision-summary)
7. [Open Questions](#7-open-questions)

---

## 1. Model Router — Abstraction Design

### 1.1 The Core Problem

Apex supports 5 model providers: OpenAI, Anthropic, Ollama, OpenRouter, and Custom endpoints. Each has its own SDK, its own streaming event format, and its own error shape. Without an abstraction layer, every part of the codebase that calls a model would need provider-specific branching.

The solution is a single `ModelRouter` module that exposes one interface:

```typescript
async function* stream(config: ModelConfig, messages: Message[]): AsyncGenerator<string>
```

Every provider is normalized to emit one thing: a stream of string tokens.

### 1.2 ModelRouter Interface — Full Definition

```typescript
export type Provider = 'openai' | 'anthropic' | 'openrouter' | 'ollama' | 'custom';

export interface ModelConfig {
  provider:     Provider;
  model:        string;
  apiKey?:      string;
  baseUrl?:     string;
  temperature?: number;
  maxTokens?:   number;
}

export interface Message {
  role:    'system' | 'user' | 'assistant';
  content: string;
}

export const modelRouter = {
  stream: (config: ModelConfig, messages: Message[]) => {
    switch (config.provider) {
      case 'openai':     return streamOpenAI(config, messages);
      case 'anthropic':  return streamAnthropic(config, messages);
      case 'openrouter': return streamOpenRouter(config, messages);
      case 'ollama':     return streamOllama(config, messages);
      case 'custom':     return streamCustom(config, messages);
      default: throw new Error(`Unknown provider: ${config.provider}`);
    }
  }
};
```

### 1.3 Error Normalization Strategy

```typescript
export class ModelRouterError extends Error {
  constructor(
    message: string,
    public provider: Provider,
    public code: 'rate_limit' | 'auth' | 'context_overflow' | 'model_unavailable' | 'unknown',
    public retryable: boolean,
    public originalError?: unknown
  ) {
    super(message);
    this.name = 'ModelRouterError';
  }
}
```

BullMQ uses `retryable` to decide whether to retry or send to dead-letter queue. Rate limit errors are retryable; auth errors are not.

---

## 2. Provider SDK Deep-Dives

### 2.1 OpenAI SDK — Streaming

**Package:** `openai` v4+ (official)

```typescript
import OpenAI from 'openai';

async function* streamOpenAI(config: ModelConfig, messages: Message[]) {
  const client = new OpenAI({ apiKey: config.apiKey });
  const controller = new AbortController();

  const stream = await client.chat.completions.create(
    { model: config.model, messages, stream: true, temperature: config.temperature ?? 0.7, max_tokens: config.maxTokens ?? 4096 },
    { signal: controller.signal }
  );

  try {
    for await (const chunk of stream) {
      const token = chunk.choices[0]?.delta?.content;
      if (token) yield token;
    }
  } catch (err: any) {
    if (err?.status === 429) throw new ModelRouterError('Rate limited', 'openai', 'rate_limit', true, err);
    if (err?.status === 401) throw new ModelRouterError('Invalid API key', 'openai', 'auth', false, err);
    throw new ModelRouterError(err.message, 'openai', 'unknown', true, err);
  }
}
```

**Key findings:**
- Always pass an `AbortController` signal — when a BullMQ job is cancelled (session paused), call `controller.abort()` to stop the API call and prevent wasted tokens
- Errors can occur mid-stream AFTER the initial `create()` resolves — `try/catch` around the `for await` loop is mandatory
- OpenAI returns `Retry-After` headers on 429s — BullMQ exponential backoff handles this automatically

### 2.2 Anthropic SDK — Streaming

**Package:** `@anthropic-ai/sdk` (official)

Anthropic uses a distinct SSE event lifecycle:
```
message_start → content_block_start → content_block_delta (×N) → content_block_stop → message_stop
```

```typescript
import Anthropic from '@anthropic-ai/sdk';

async function* streamAnthropic(config: ModelConfig, messages: Message[]) {
  const client = new Anthropic({ apiKey: config.apiKey });

  // CRITICAL: Anthropic requires system prompt as top-level param, not a message
  const systemMsg = messages.find(m => m.role === 'system');
  const conversationMsgs = messages.filter(m => m.role !== 'system');

  const stream = await client.messages.stream({
    model:      config.model,
    max_tokens: config.maxTokens ?? 4096,
    system:     systemMsg?.content,
    messages:   conversationMsgs as Anthropic.MessageParam[],
  });

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      yield event.delta.text;
    }
  }
}
```

**Why native SDK over OpenAI compatibility layer:**
- The OpenAI-compatible layer doesn't expose prompt caching, 200K context windows, or Extended Thinking
- For agentic workflows, the native SDK is more reliable for structured output and tool use
- Error shapes from the native SDK are richer and easier to classify for retry logic

### 2.3 Ollama HTTP API — Local Models

**No SDK needed.** Plain `fetch()` to `localhost:11434`. Ollama streams NDJSON (newline-delimited JSON) — one JSON object per line, not SSE events.

```typescript
async function* streamOllama(config: ModelConfig, messages: Message[]) {
  const baseUrl = config.baseUrl ?? 'http://localhost:11434';

  const response = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: config.model,
      messages,
      stream: true,
      options: { temperature: config.temperature ?? 0.7, num_predict: config.maxTokens ?? 4096 }
    }),
  });

  const reader  = response.body!.getReader();
  const decoder = new TextDecoder();
  let   buffer  = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      // Split on newlines — each line is a complete JSON object
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';  // keep incomplete last line

      for (const line of lines) {
        if (!line.trim()) continue;
        const parsed = JSON.parse(line);
        if (parsed?.message?.content) yield parsed.message.content;
        if (parsed?.done) return;
      }
    }
  } finally {
    reader.cancel();
  }
}
```

**Ollama model management endpoints (for future admin UI):**

| Endpoint | Purpose |
|----------|---------|
| `GET /api/tags` | List locally downloaded models |
| `POST /api/pull` | Download a model (`llama3.1`, `mistral`, etc.) |
| `POST /api/show` | Model info: params, family, size |
| `GET /api/ps` | Currently loaded models (in VRAM) |
| `DELETE /api/delete` | Remove model from disk |

### 2.4 OpenRouter — Unified Fallback

**Package:** `openai` SDK (same package, different `baseURL`)

OpenRouter is fully OpenAI-API-compatible — zero additional code:

```typescript
import OpenAI from 'openai';

async function* streamOpenRouter(config: ModelConfig, messages: Message[]) {
  const client = new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey:  config.apiKey,
    defaultHeaders: {
      'HTTP-Referer': 'https://apex.ai',        // Required by OpenRouter for analytics
      'X-Title':      'Apex Multi-Agent Platform',
    },
  });

  const stream = await client.chat.completions.create({
    model: config.model,   // format: "provider/model" e.g. "anthropic/claude-3-5-sonnet"
    messages,
    stream: true,
    temperature: config.temperature ?? 0.7,
    max_tokens:  config.maxTokens ?? 4096,
  });

  for await (const chunk of stream) {
    const token = chunk.choices[0]?.delta?.content;
    if (token) yield token;
  }
}
```

**OpenRouter cost tips:**
- Append `:floor` to model slugs for cheapest available routing: `"meta-llama/llama-3.3-70b:floor"`
- The `models` array lets you define a fallback chain in one request — if primary model fails, tries next
- BYOK (Bring Your Own Key) reduces the 5.5% platform fee to 5% after 1M free requests/month
- Use OpenRouter as the fallback when a primary provider is rate-limited — same model, different path

### 2.5 Custom Endpoints

For vLLM, TGI, LM Studio, or enterprise APIs (most expose OpenAI-compatible interfaces):

```typescript
async function* streamCustom(config: ModelConfig, messages: Message[]) {
  if (!config.baseUrl) throw new ModelRouterError('baseUrl required', 'custom', 'unknown', false);

  const client = new OpenAI({ baseURL: config.baseUrl, apiKey: config.apiKey ?? 'no-key' });
  const stream = await client.chat.completions.create({ model: config.model, messages, stream: true });

  for await (const chunk of stream) {
    const token = chunk.choices[0]?.delta?.content;
    if (token) yield token;
  }
}
```

---

## 3. SSE Streaming — Implementation Approach

### 3.1 SSE vs WebSockets — The Decision

| Feature | SSE | WebSockets |
|---------|-----|------------|
| Direction | Server → Client only | Bidirectional |
| Protocol | Standard HTTP | Custom `ws://` |
| Auto-reconnect | Yes (browser-native) | No (must implement manually) |
| Proxy friendly | Yes (standard HTTP) | Requires config (`Upgrade` header) |
| Connection limit HTTP/1.1 | 6 per domain | No limit |
| Connection limit HTTP/2 | Hundreds | No limit |
| Complexity | Low | Moderate |

**Decision for Apex V1: SSE.**

Reasoning:
- The primary data flow is **one-way**: anchors produce tokens → browser displays them. SSE is exactly this.
- User-to-anchor messages (direct messaging, context injection) are short HTTP POST requests — no persistent bidirectional channel needed.
- SSE auto-reconnection is critical: if a user's browser briefly disconnects mid-run, SSE resumes automatically via `Last-Event-ID`. WebSockets require custom reconnection logic.
- SSE works through every reverse proxy without special config (except disabling buffering).

**V2 path:** When human-in-the-loop interrupts are added (user presses "Stop" or "Redirect anchor"), that's bidirectional. Upgrade to WebSockets for the session channel then. Abstract the frontend consumer behind a `useSessionStream()` hook now so the upgrade is a one-file swap.

### 3.2 Fastify SSE Implementation

**Package:** `@fastify/sse` (official)

```typescript
import Fastify from 'fastify';
import ssePlugin from '@fastify/sse';
import { EventEmitter } from 'events';

const fastify = Fastify({ logger: true });
await fastify.register(ssePlugin);

// In-process pub/sub: sessionId → EventEmitter
const sessionEmitters = new Map<string, EventEmitter>();

fastify.get('/session/:sessionId/stream', { sse: true }, async (request, reply) => {
  const { sessionId } = request.params as { sessionId: string };

  let emitter = sessionEmitters.get(sessionId);
  if (!emitter) {
    emitter = new EventEmitter();
    emitter.setMaxListeners(50);  // one per anchor + system events
    sessionEmitters.set(sessionId, emitter);
  }

  const onEvent = (payload: object) => reply.sse({ data: JSON.stringify(payload) });
  emitter.on('event', onEvent);

  // Heartbeat every 15s — prevents load balancers killing idle connections
  const heartbeat = setInterval(() => {
    reply.sse({ data: JSON.stringify({ type: 'heartbeat' }) });
  }, 15_000);

  // Cleanup on disconnect
  request.socket.on('close', () => {
    clearInterval(heartbeat);
    emitter?.off('event', onEvent);
    if (emitter?.listenerCount('event') === 0) {
      sessionEmitters.delete(sessionId);
    }
  });
});
```

### 3.3 Token Flow — End to End

```
ModelRouter.stream() yields "Climate"
  ↓
AnchorWorker (BullMQ processor)
  ↓
sessionEmitters.get(sessionId).emit('event', { type: 'token', anchorId, token: 'Climate' })
  ↓
SSE handler fires → reply.sse({ data: '{"type":"token","anchorId":"abc","token":"Climate"}' })
  ↓
Browser EventSource receives event
  ↓
React state update → token appended to anchor output card
```

**Why in-process EventEmitter, not Redis Pub/Sub (for V1):**
- Eliminates 10–30ms round-trip latency per token
- Zero config — no Redis pub/sub channels, no subscribe management
- Works correctly when BullMQ workers and API server share a process (V1 single-node)
- **Upgrade path to V2 multi-node:** Replace `Map<string, EventEmitter>` with Redis Streams. SSE handler becomes a Redis Stream consumer. One-file change.

### 3.4 SSE Event Schema

```typescript
type SseEvent =
  | { type: 'plan';       tasks: TaskPlan[] }
  | { type: 'assumption'; text: string }
  | { type: 'clarify';    question: string }
  | { type: 'token';      anchorId: string; token: string }
  | { type: 'done';       anchorId: string; output: string }
  | { type: 'merged';     output: string }
  | { type: 'error';      anchorId?: string; message: string; retryable: boolean }
  | { type: 'warning';    message: string; failed: { anchorId: string; reason: string }[] }
  | { type: 'heartbeat' }
```

**Reconnection resilience:** Each event gets a sequential `id` field (Fastify SSE standard). On reconnect, the browser sends `Last-Event-ID`. The SSE handler queries the `messages` NeonDB table from that point and replays. No tokens are lost.

### 3.5 Nginx Proxy Configuration

```nginx
location /session {
  proxy_pass         http://apex_backend;
  proxy_buffering    off;               # Critical — without this, SSE arrives in one batch
  proxy_cache        off;
  proxy_set_header   X-Accel-Buffering no;
  proxy_read_timeout 3600s;             # Long timeout for multi-minute sessions
  proxy_http_version 1.1;
}
```

---

## 4. BullMQ — Queue Architecture Decisions

### 4.1 Why BullMQ

- **Atomic state transitions** via Redis Lua scripts — no race conditions between workers
- **FlowProducer** — parent job waits for all N children to complete; perfect for Legend fan-out
- **Built-in retry** with configurable backoff (exponential, fixed, custom)
- **Job progress** via `job.updateProgress()` — can stream % complete to UI
- **Bull Board** — visual monitoring of queue depth, failed jobs, stalled workers

**Critical note:** BullMQ uses blocking Redis commands (`BLPOP`). Keep BullMQ on a **separate Redis connection** from session state. Sharing causes session state reads to be delayed by BullMQ's blocking ops.

### 4.2 Three Queues

```
┌──────────────────────────────────────────────────────────────────┐
│  Queue          │  Concurrency  │  Retry  │  Purpose             │
├──────────────────────────────────────────────────────────────────┤
│  anchor-tasks   │  10           │  3×exp  │  LLM calls per anchor│
│  legend-merge   │  2            │  2×fix  │  Merge after anchors │
│  ctx-updates    │  5            │  1×     │  Context injections  │
└──────────────────────────────────────────────────────────────────┘
```

**Why concurrency 10 for anchor-tasks?** Anchor jobs are pure I/O — they spend 95%+ of their time waiting for the LLM API to respond. High concurrency is safe because no CPU work is blocked. Start at 10, tune up with load testing.

### 4.3 Retry & Backoff Configuration

```typescript
import { Queue, Worker } from 'bullmq';

const anchorQueue = new Queue('anchor-tasks', { connection: bullmqRedis });

await anchorQueue.add('anchor-task', jobData, {
  attempts: 3,
  backoff: { type: 'exponential', delay: 2000 },  // 2s → 4s → 8s
  removeOnComplete: { count: 100 },  // keep last 100 completed jobs for audit
  removeOnFail:     { count: 50  },  // keep last 50 failed for debugging
});

const anchorWorker = new Worker('anchor-tasks', async (job) => {
  // ... anchor execution (see legend-engine.md §1.5)
  await job.updateProgress(50);
}, { connection: bullmqRedis, concurrency: 10 });

// Graceful shutdown — lets in-flight jobs finish before killing process
process.on('SIGTERM', async () => {
  await anchorWorker.close();
  await anchorQueue.close();
  process.exit(0);
});
```

**Idempotency:** BullMQ may retry a job after partial completion (LLM done, DB write failed). Always check if `taskAssignmentId` already has `output` in NeonDB before calling the LLM again. Prevents double token charges.

### 4.4 Fan-Out with FlowProducer

Legend uses FlowProducer: N anchor jobs as children, 1 merge job as parent. Parent runs only when all children reach `completed`.

```typescript
import { FlowProducer } from 'bullmq';

const flowProducer = new FlowProducer({ connection: bullmqRedis });

await flowProducer.add({
  name:      'legend-merge',
  queueName: 'legend-merge',
  data:      { sessionId, mergeStrategy },
  children:  tasks.map(task => ({
    name:      'anchor-task',
    queueName: 'anchor-tasks',
    data:      { sessionId, anchorId: task.anchorId, taskAssignmentId: task.id, contextPacket: task.contextPacket },
    opts:      { attempts: 3, backoff: { type: 'exponential', delay: 2000 } },
  })),
});
```

### 4.5 Partial Failure Handling

When some anchors fail after all retries, Legend merges what it has:

```typescript
// In legend-merge worker:
const assignments = await db.query.taskAssignments.findMany({ where: eq(taskAssignments.sessionId, sessionId) });
const successful = assignments.filter(t => t.status === 'done');
const failed     = assignments.filter(t => t.status === 'failed');

if (failed.length > 0) {
  sseEmitter.emit(sessionId, {
    type:    'warning',
    message: `${failed.length} anchor(s) failed. Merging available results.`,
    failed:  failed.map(f => ({ anchorId: f.agentId, reason: f.errorMessage })),
  });
}

// Never wait for failed anchors — merge what completed
const output = await legendMerge(sessionId, successful, mergeStrategy);
```

---

## 5. Redis — Data Schema for Anchor Context

### 5.1 Why Redis for Context (Not PostgreSQL)

Anchor context is read/written on every LLM call. Requirements:
- Sub-millisecond reads
- Simple append-only updates (push message to array)
- Natural TTL expiry (context >24h is stale)
- No complex queries needed

PostgreSQL's `messages` table is the **durable record**. Redis is the **hot working copy** that gets rebuilt from the DB if evicted.

### 5.2 Key Schema

| Namespace | Key Pattern | Type | TTL |
|-----------|------------|------|-----|
| Anchor Context | `anchor_ctx:{sessionId}:{anchorId}` | JSON String | 24h |
| Session State | `session_state:{sessionId}` | JSON String | 48h |
| Rate Limit | `rate_limit:{userId}:{windowStart}` | Integer | 60s |
| Context Lock | `ctx_lock:{sessionId}:{anchorId}` | String "1" | 5s |
| Injection Queue | `ctx_queue:{sessionId}:{anchorId}` | List | 24h |

### 5.3 Anchor Context Operations

```typescript
interface AnchorContext {
  messages:    { role: 'system' | 'user' | 'assistant'; content: string }[];
  lastUpdated: number;   // epoch ms
  tokenCount:  number;   // estimated running total
}

// READ before LLM call
const raw = await redis.get(`anchor_ctx:${sessionId}:${anchorId}`);
const ctx: AnchorContext = raw ? JSON.parse(raw) : { messages: [], lastUpdated: Date.now(), tokenCount: 0 };

// WRITE after LLM response
ctx.messages.push({ role: 'assistant', content: output });
ctx.tokenCount += estimateTokens(output);
await redis.set(`anchor_ctx:${sessionId}:${anchorId}`, JSON.stringify(ctx), 'EX', 86400);
```

**Context overflow protection (rolling window):**
```typescript
if (ctx.tokenCount > (config.maxTokens ?? 4096) * 0.8) {
  const systemMsg  = ctx.messages[0];
  const recentMsgs = ctx.messages.slice(-20);
  const olderMsgs  = ctx.messages.slice(1, -20);

  if (olderMsgs.length > 0) {
    const summary = await callFastModel(olderMsgs); // cheap Haiku/Flash call
    ctx.messages = [
      systemMsg,
      { role: 'system', content: `[Earlier context summary]: ${summary}` },
      ...recentMsgs
    ];
    ctx.tokenCount = estimateTokens(ctx.messages);
  }
}
```

### 5.4 Session State Structure

```typescript
interface SessionState {
  status:           'pending' | 'planning' | 'running' | 'merging' | 'done' | 'failed' | 'paused' | 'awaiting_clarification';
  mergeStrategy:    'synthesis' | 'cascade' | 'concat' | 'vote' | 'first_valid';
  pendingAnchors:   string[];
  completedAnchors: string[];
  failedAnchors:    string[];
  tokenBudgetUsd:   number;   // decremented per anchor job; hard stop at 0
  startedAt:        number;
}
```

### 5.5 Rate Limiting — Sliding Window

```typescript
// 20 sessions per minute per user
const windowKey = `rate_limit:${userId}:${Math.floor(Date.now() / 60000)}`;
const count = await redis.incr(windowKey);
await redis.expire(windowKey, 60);

if (count > 20) throw new Error('Rate limit exceeded — max 20 sessions/min');
```

### 5.6 Context Injection Locking

When a user injects context into a running anchor, a short Redis lock prevents race conditions (worker is mid-LLM-call):

```typescript
const acquired = await redis.set(`ctx_lock:${sessionId}:${anchorId}`, '1', 'NX', 'EX', 5);

if (!acquired) {
  // Anchor is busy — queue the injection for after current exchange
  await redis.rpush(`ctx_queue:${sessionId}:${anchorId}`, JSON.stringify(injection));
} else {
  await applyInjection(sessionId, anchorId, injection);
  await redis.del(`ctx_lock:${sessionId}:${anchorId}`);
}
```

After each LLM call completes, the worker checks `ctx_queue` and drains any pending injections before starting the next call.

---

## 6. Decision Summary

| Decision | Chosen | Rejected | Rationale |
|----------|--------|----------|-----------|
| Router interface | `AsyncGenerator<string>` | Callbacks, Promise | Backpressure, native `for await`, clean consumer API |
| OpenAI streaming | `for await` + AbortController | `.on('data')` | Modern, cancellable, mid-stream error coverage |
| Anthropic streaming | Native `@anthropic-ai/sdk` | OpenAI compat layer | Prompt caching, 200K ctx, Extended Thinking only native |
| Ollama | Plain `fetch()` + NDJSON parser | Ollama npm package | Zero extra deps, full control, ~40 lines |
| OpenRouter | OpenAI SDK + different baseURL | Dedicated SDK | Zero new code, same patterns as OpenAI |
| Streaming protocol | **SSE** (V1) | WebSockets | Auto-reconnect, HTTP-native, one-way flow fits perfectly |
| SSE bus | In-process EventEmitter | Redis Pub/Sub | Zero latency; Redis Streams is the V2 multi-node upgrade |
| Job queue | BullMQ + FlowProducer | Bull v3, custom | Fan-out pattern, best reliability, Bull Board monitoring |
| Anchor concurrency | 10 | 1 per CPU | I/O-bound — safe to run many in parallel |
| Retry | Exponential backoff, 3× | Fixed delay | Handles rate limits; doesn't hammer failing providers |
| Redis connection | Single ioredis (session state) | Pool | Redis single-threaded; one connection handles thousands of ops/s |
| BullMQ Redis | **Separate** from session Redis | Shared | BullMQ BLPOP blocks the connection — starves session reads |
| Context storage | Redis (hot) + NeonDB (durable) | DB only | Sub-ms reads for hot path; DB rebuilds if Redis evicts |
| Context overflow | Rolling window + summarization | Hard cutoff | Preserves coherence; no abrupt context loss |

---

## 7. Open Questions

1. **BullMQ concurrency tuning:** The `10` concurrency for `anchor-tasks` is a starting point. Should we add per-provider sub-limits (e.g., max 5 simultaneous OpenAI calls) to avoid hitting their concurrency rate limits?

2. **Ollama remote access:** Current impl assumes `localhost:11434`. Should we validate `baseUrl` for Ollama at model config creation time, or only at execution time?

3. **Redis eviction fallback:** If Upstash evicts anchor context mid-session, the worker rebuilds from NeonDB `messages` table. Is this rebuild fast enough to be invisible to the user? Should we add a Redis memory health check and warn at 80% capacity?

4. **SSE → WebSocket upgrade path:** Should the frontend SSE consumer be abstracted behind a `useSessionStream()` hook from day one, so V2 WebSocket upgrade is a drop-in swap?

5. **Queued context injections:** The Redis lock means injections may arrive "late" — after the current anchor exchange completes. Should the UI show "Injection pending..." rather than immediately confirming success?
