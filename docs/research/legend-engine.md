# Legend Engine — Architecture & Research Document

**Issue:** #13 — LLM Orchestration & Legend Engine Design
**Owner:** Suraj Bayas
**Status:** Draft v0.1

---

## Table of Contents

1. [Full Backend Architecture](#1-full-backend-architecture)
2. [Legend Engine Deep Dive](#2-legend-engine-deep-dive)
3. [Result Merging Strategies](#3-result-merging-strategies)
4. [Key Risks & Mitigations](#4-key-risks--mitigations)
5. [Final Tech Stack](#5-final-tech-stack)

---

## 1. Full Backend Architecture

### 1.1 System Overview — ASCII Diagram

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                                  APEX BACKEND                                    │
│                                                                                  │
│   ┌──────────────────────────────────────────────────────────────────────────┐   │
│   │                          API LAYER (Fastify + tRPC)                      │   │
│   │                                                                          │   │
│   │   POST /session/start   GET /session/:id/stream   POST /anchor/:id/msg   │   │
│   │   Auth Middleware (Better Auth JWT)   Rate Limiter   Input Sanitizer     │   │
│   └───────────────────────┬──────────────────────┬───────────────────────────┘   │
│                           │                      │                               │
│                           ▼                      ▼                               │
│   ┌───────────────────────────────┐   ┌──────────────────────────────────────┐   │
│   │       LEGEND ENGINE           │   │         SSE STREAM MANAGER           │   │
│   │                               │   │                                      │   │
│   │  1. Receive user intent       │   │  - One SSE channel per session_id    │   │
│   │  2. Vagueness check           │   │  - Anchor writes → EventEmitter      │   │
│   │  3. Call decompose_task()     │   │  - Client subscribes → live stream   │   │
│   │  4. Build TaskGraph           │   │  - Heartbeat every 15s               │   │
│   │  5. Dispatch to BullMQ        │   └──────────────────────────────────────┘   │
│   │  6. Select merge strategy     │                                               │
│   │  7. Merge on completion       │                                               │
│   └───────────────┬───────────────┘                                               │
│                   │  enqueue jobs                                                  │
│                   ▼                                                                │
│   ┌───────────────────────────────────────────────────────────────────────────┐   │
│   │                     JOB QUEUE — BullMQ (Redis-backed)                     │   │
│   │                                                                           │   │
│   │   Queue: anchor-tasks    Queue: legend-merge    Queue: context-updates    │   │
│   │   Concurrency: 10 workers per queue    Retry: 3x with exponential backoff │   │
│   └───────────────┬───────────────────────────────────────────────────────────┘   │
│                   │  dequeue                                                       │
│                   ▼                                                                │
│   ┌───────────────────────────────────────────────────────────────────────────┐   │
│   │                    ANCHOR EXECUTION LAYER                                 │   │
│   │                                                                           │   │
│   │  AnchorWorker(A)          AnchorWorker(B)          AnchorWorker(C)        │   │
│   │  role: Researcher         role: Writer             role: Critic           │   │
│   │  model: gpt-4o            model: claude-opus       model: llama3.1        │   │
│   │                                                                           │   │
│   │  Each worker:                                                             │   │
│   │    1. Load context from Redis (anchor_ctx:{session}:{anchor_id})         │   │
│   │    2. Call ModelRouter with (model_config, messages, stream=true)         │   │
│   │    3. Pipe tokens → SSE EventEmitter as they arrive                      │   │
│   │    4. On completion → write result to NeonDB task_assignments             │   │
│   │    5. Emit done event → Legend merge queue                                │   │
│   └───────────────┬───────────────────────────────────────────────────────────┘   │
│                   │                                                                │
│                   ▼                                                                │
│   ┌───────────────────────────────────────────────────────────────────────────┐   │
│   │                         MODEL ROUTER                                      │   │
│   │                                                                           │   │
│   │   provider = model_config.provider                                        │   │
│   │   switch:                                                                 │   │
│   │     "anthropic"   → @anthropic-ai/sdk  (direct, no proxy)                │   │
│   │     "openai"      → openai npm SDK     (direct)                           │   │
│   │     "openrouter"  → openai SDK pointed at openrouter.ai/api/v1           │   │
│   │     "ollama"      → fetch() to localhost:11434/api/chat                  │   │
│   │     "custom"      → fetch() to model_config.base_url with bearer token   │   │
│   │                                                                           │   │
│   │   All return: AsyncIterable<string> (token stream)                        │   │
│   └───────────────────────────────────────────────────────────────────────────┘   │
│                                                                                    │
│   ┌──────────────────────┐  ┌─────────────────────┐  ┌────────────────────────┐   │
│   │   NEONDB (pgSQL)     │  │   REDIS (Upstash)   │  │  PGVECTOR (NeonDB)     │   │
│   │                      │  │                     │  │                        │   │
│   │  - users             │  │  anchor_ctx:*       │  │  anchor_memory table   │   │
│   │  - projects          │  │  session_state:*    │  │  embedding per message │   │
│   │  - agents            │  │  bullmq jobs        │  │  cosine similarity     │   │
│   │  - sessions          │  │  rate limit counts  │  │  search on recall      │   │
│   │  - tasks             │  │  sse_channels       │  │                        │   │
│   │  - task_assignments  │  │                     │  │                        │   │
│   │  - messages          │  │                     │  │                        │   │
│   │  - audit_log         │  │                     │  │                        │   │
│   │  - model_configs     │  │                     │  │                        │   │
│   └──────────────────────┘  └─────────────────────┘  └────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

### 1.2 API Layer — Fastify + tRPC

**Choice: Fastify** (not Express, not Hono)

Fastify is the pick because:
- 2–3x throughput vs Express on equivalent hardware
- First-class TypeScript support without boilerplate
- Built-in schema validation via AJV (stops bad input before it reaches Legend)
- Plugin architecture for auth, rate limiting, CORS without middleware soup
- SSE support is clean via `reply.raw` stream

tRPC is added **on top** for typed internal RPC between frontend and backend — not as a replacement for REST. Public endpoints (SSE, webhooks) remain REST. UI → API calls go through tRPC for end-to-end type safety without writing a separate OpenAPI spec.

**Auth: Better Auth** (open source, not Clerk)
- Self-hostable, NeonDB adapter available
- Supports email/password + OAuth (Google, GitHub) out of the box
- Returns JWT that Fastify validates on every request via `@fastify/jwt`
- No monthly bill, no vendor lock-in

---

### 1.3 Legend Engine — How It Works

Legend is **not a standalone service** — it is a module within the API server that runs as an async function per session. It does not need its own process; BullMQ handles the concurrency.

**Request lifecycle:**

```
User sends: "Write a blog post about climate change with data and good SEO"
                         │
                         ▼
          LegendEngine.run(sessionId, userMessage)
                         │
          ┌──────────────▼──────────────┐
          │  1. Vagueness check         │  → score < 0.4 → ask clarifying Q
          │  2. Load anchor roster      │  → from Redis/DB for this project
          │  3. Call LLM decompose_task │  → structured JSON output
          │  4. Validate task graph     │  → check for cycles, missing deps
          │  5. Write tasks to NeonDB   │  → tasks + task_assignments tables
          │  6. Enqueue each subtask    │  → BullMQ anchor-tasks queue
          │  7. Select merge strategy   │  → stored on session
          │  8. Return task plan to UI  │  → SSE event: { type: "plan", tasks }
          └─────────────────────────────┘
                         │
              (anchors execute in parallel)
                         │
          ┌──────────────▼──────────────┐
          │  LegendEngine.merge()        │
          │  called when all anchors    │
          │  have emitted "done"         │
          └─────────────────────────────┘
```

Legend is stateless per request — all state is in NeonDB + Redis. This means it can be called from any worker node without coordination.

---

### 1.4 Job Queue — BullMQ

**Choice: BullMQ** (backed by Redis/Upstash)

Three queues:

| Queue | Purpose | Concurrency | Retry |
|-------|---------|-------------|-------|
| `anchor-tasks` | Execute individual anchor LLM calls | 10 | 3x, exp backoff |
| `legend-merge` | Trigger Legend merge once all anchors done | 2 | 2x |
| `context-updates` | Apply user-injected context to anchor mid-run | 5 | 1x |

BullMQ handles the fan-out naturally: Legend enqueues N jobs → N workers pick them up and run in parallel. When all N jobs for a session complete, a BullMQ Flow's `onCompleted` triggers the merge job.

**Redis: Upstash** (serverless Redis, free tier available, NeonDB equivalent for Redis)
- No Redis server to manage
- REST API fallback if TCP not available
- BullMQ has an Upstash adapter

---

### 1.5 Anchor Execution Layer

Each `AnchorWorker` is a BullMQ processor function:

```typescript
anchorQueue.process('anchor-tasks', 10, async (job) => {
  const { sessionId, anchorId, taskAssignmentId, contextPacket } = job.data;

  // 1. Load full context from Redis
  const ctx = await redis.get(`anchor_ctx:${sessionId}:${anchorId}`);
  const messages = JSON.parse(ctx ?? '[]');

  // 2. Append task instruction
  messages.push({ role: 'user', content: contextPacket.instruction });

  // 3. Stream from model
  const stream = await modelRouter.stream(contextPacket.modelConfig, messages);

  let fullOutput = '';
  for await (const token of stream) {
    fullOutput += token;
    sseEmitter.emit(sessionId, { anchorId, token, type: 'token' });
  }

  // 4. Persist result
  await db.taskAssignment.update({ id: taskAssignmentId, output: fullOutput, status: 'done' });

  // 5. Update context so anchor remembers this exchange
  messages.push({ role: 'assistant', content: fullOutput });
  await redis.set(`anchor_ctx:${sessionId}:${anchorId}`, JSON.stringify(messages));

  return { anchorId, output: fullOutput };
});
```

**Concurrency model:** 10 parallel anchor workers per BullMQ queue. For a session with 5 anchors, all 5 run simultaneously. For 15 anchors, first 10 start immediately, last 5 queue behind them.

---

### 1.6 Model Router

Single function with a clean interface — **no LangChain**, no abstraction framework:

```typescript
interface ModelConfig {
  provider: 'anthropic' | 'openai' | 'openrouter' | 'ollama' | 'custom';
  model: string;
  apiKey?: string;
  baseUrl?: string;
  temperature?: number;
  maxTokens?: number;
}

async function* stream(config: ModelConfig, messages: Message[]): AsyncIterable<string>
```

Each provider branch is ~20 lines. Total router is ~120 lines. Straightforward to add new providers.

---

### 1.7 Streaming Layer — SSE

**Pattern: Node.js EventEmitter as in-process pub/sub bus**

```
AnchorWorker emits token → EventEmitter(sessionId) → Fastify SSE handler pipes to client
```

This avoids Redis pub/sub for streaming (adds ~10–30ms latency per token). Since workers and the API server run in the same process (or same Pod in Kubernetes), the in-process emitter is correct and fast.

For multi-node deployments (horizontal scaling), replace EventEmitter with **Redis Streams** (not pub/sub) — each node subscribes to `stream:{sessionId}` and the SSE handler reads from it.

SSE event format:
```json
{ "type": "token",    "anchorId": "abc", "token": "Climate" }
{ "type": "plan",     "tasks": [...] }
{ "type": "done",     "anchorId": "abc", "output": "..." }
{ "type": "merged",   "output": "..." }
{ "type": "error",    "anchorId": "abc", "message": "..." }
```

---

### 1.8 Database Schema — NeonDB PostgreSQL

```sql
-- Enable pgvector for anchor memory
CREATE EXTENSION IF NOT EXISTS vector;

-- ─── USERS ───────────────────────────────────────────────────────────────────
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  name          TEXT,
  avatar_url    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── PROJECTS ────────────────────────────────────────────────────────────────
CREATE TABLE projects (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  description   TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── MODEL CONFIGS ───────────────────────────────────────────────────────────
-- Stored per user; API keys encrypted at app layer before insert
CREATE TABLE model_configs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,                     -- "My GPT-4o Key"
  provider      TEXT NOT NULL,                     -- anthropic | openai | openrouter | ollama | custom
  model         TEXT NOT NULL,                     -- gpt-4o | claude-opus-4 | etc.
  api_key_enc   TEXT,                              -- AES-256 encrypted, null for local models
  base_url      TEXT,                              -- for ollama / custom
  temperature   NUMERIC(3,2) DEFAULT 0.7,
  max_tokens    INT DEFAULT 4096,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── AGENTS (ANCHOR TEMPLATES) ───────────────────────────────────────────────
CREATE TABLE agents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,                   -- "Research Anchor"
  role            TEXT NOT NULL,                   -- researcher | writer | critic | coder | custom
  system_prompt   TEXT NOT NULL,
  model_config_id UUID NOT NULL REFERENCES model_configs(id),
  is_legend       BOOLEAN NOT NULL DEFAULT FALSE,  -- only one per project can be TRUE
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT one_legend_per_project UNIQUE NULLS NOT DISTINCT (project_id, is_legend)
  -- Note: NULLS NOT DISTINCT means only one (project_id, TRUE) pair is allowed
);

-- ─── SESSIONS ────────────────────────────────────────────────────────────────
CREATE TABLE sessions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES users(id),
  status          TEXT NOT NULL DEFAULT 'pending',  -- pending | planning | running | merging | done | failed | paused
  user_input      TEXT NOT NULL,                    -- original user message
  merge_strategy  TEXT,                             -- vote | synthesis | cascade | concat | first_valid
  merged_output   TEXT,                             -- final Legend-merged response
  total_tokens    INT DEFAULT 0,
  total_cost_usd  NUMERIC(10,6) DEFAULT 0,
  started_at      TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── TASKS ───────────────────────────────────────────────────────────────────
-- The task graph Legend produces
CREATE TABLE tasks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id      UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  description     TEXT NOT NULL,
  depends_on      UUID[],                           -- array of task IDs this task waits on
  status          TEXT NOT NULL DEFAULT 'pending',  -- pending | running | done | failed | skipped
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── TASK ASSIGNMENTS ────────────────────────────────────────────────────────
-- Which anchor is doing which task
CREATE TABLE task_assignments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id         UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  agent_id        UUID NOT NULL REFERENCES agents(id),
  session_id      UUID NOT NULL REFERENCES sessions(id),
  instruction     TEXT NOT NULL,                    -- what Legend told this anchor to do
  output          TEXT,                             -- anchor's final response
  status          TEXT NOT NULL DEFAULT 'pending',  -- pending | running | done | failed
  tokens_used     INT DEFAULT 0,
  cost_usd        NUMERIC(10,6) DEFAULT 0,
  started_at      TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── MESSAGES ────────────────────────────────────────────────────────────────
-- All messages in a session (Legend↔User, User↔Anchor direct, Anchor outputs)
CREATE TABLE messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id      UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  agent_id        UUID REFERENCES agents(id),       -- null = user/system message
  role            TEXT NOT NULL,                    -- user | assistant | system | legend
  content         TEXT NOT NULL,
  is_context_injection BOOLEAN DEFAULT FALSE,       -- TRUE if user injected this mid-run
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── AUDIT LOG ───────────────────────────────────────────────────────────────
CREATE TABLE audit_log (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES users(id),
  session_id      UUID REFERENCES sessions(id),
  action          TEXT NOT NULL,                    -- session.start | anchor.message | context.inject | session.pause
  payload         JSONB,                            -- full event data
  ip_address      INET,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ANCHOR MEMORY (pgvector) ────────────────────────────────────────────────
CREATE TABLE anchor_memory (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id        UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  project_id      UUID NOT NULL REFERENCES projects(id),
  content         TEXT NOT NULL,                    -- the memory text
  embedding       VECTOR(1536),                     -- text-embedding-3-small output
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX ON anchor_memory USING hnsw (embedding vector_cosine_ops);

-- ─── INDEXES ─────────────────────────────────────────────────────────────────
CREATE INDEX idx_sessions_project  ON sessions(project_id);
CREATE INDEX idx_tasks_session     ON tasks(session_id);
CREATE INDEX idx_ta_session        ON task_assignments(session_id);
CREATE INDEX idx_messages_session  ON messages(session_id, created_at);
CREATE INDEX idx_audit_user        ON audit_log(user_id, created_at);
```

---

### 1.9 Session / Context Store — Redis (Upstash)

Anchor conversation context lives in Redis, not PostgreSQL, because:
- It changes on every turn (append-only message list)
- It needs sub-millisecond read latency (anchor worker reads it before every LLM call)
- It is ephemeral-ish — can be reconstructed from `messages` table if Redis evicts it

**Key schema:**
```
anchor_ctx:{sessionId}:{anchorId}   → JSON array of {role, content} messages
session_state:{sessionId}           → JSON: { status, pendingAnchors: [], mergeStrategy }
rate_limit:{userId}                 → counter (INCR + EXPIRE 60s)
```

TTL: anchor context expires after 24h of inactivity. The `messages` table in NeonDB is the durable record.

---

### 1.10 Vector Memory — pgvector on NeonDB

**Choice: pgvector extension directly on NeonDB** — not a separate Qdrant/Weaviate service.

Why: NeonDB supports pgvector natively. This eliminates an entire infrastructure component (no separate vector DB to host, auth, or pay for). For V1 with thousands of users, pgvector with HNSW indexing handles millions of embeddings comfortably.

Recall flow:
```
Before anchor executes a task →
  1. Generate embedding of the task instruction (OpenAI text-embedding-3-small)
  2. SELECT content FROM anchor_memory WHERE agent_id = $1
     ORDER BY embedding <=> $2 LIMIT 5
  3. Prepend top-5 memories as system context: "Relevant past context: ..."
```

Upgrade path: if query latency exceeds 50ms at scale → migrate to Qdrant (self-hosted on same infra).

---

### 1.11 File / Asset Handling

Anchors that produce files (code, PDFs, images) write to **Cloudflare R2** (S3-compatible, free egress):
- Anchor uploads artifact → R2 → returns signed URL
- URL stored in `task_assignments.output` as a JSON reference: `{"type":"file","url":"..."}`
- UI renders download link in the anchor's output card

For V1: skip files entirely — anchors return text only. File handling is V2.

---

## 2. Legend Engine Deep Dive

### 2.1 Task Decomposition — Chosen Approach

**Decision: Structured JSON via function calling (tool use)**

Rejected alternatives:
- **ReAct loop** — too many round-trips to the LLM for simple tasks; designed for single-agent tool use, not planning
- **Chain-of-Thought → parse** — fragile; regex parsing of free text breaks on edge cases; hard to validate
- **Direct `decompose_task()` tool** — this IS the function calling approach, just named precisely

The implementation: Legend is called with one tool defined — `decompose_task`. It MUST call this tool; the LLM is forced into structured output. The tool schema enforces the shape of the task plan at the API level — no parsing required.

```typescript
const DECOMPOSE_TOOL = {
  name: 'decompose_task',
  description: 'Break the user request into parallel subtasks for anchor agents.',
  input_schema: {
    type: 'object',
    properties: {
      merge_strategy: {
        type: 'string',
        enum: ['synthesis', 'cascade', 'concat', 'vote', 'first_valid'],
        description: 'How to combine anchor outputs into final response'
      },
      tasks: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id:            { type: 'string', description: 'Short unique slug, e.g. task-research' },
            title:         { type: 'string' },
            description:   { type: 'string', description: 'What this anchor must produce' },
            anchor_role:   { type: 'string', description: 'Which anchor role should handle this' },
            depends_on:    { type: 'array', items: { type: 'string' }, description: 'task ids this waits on' },
            priority:      { type: 'integer', minimum: 1, maximum: 5 }
          },
          required: ['id', 'title', 'description', 'anchor_role']
        }
      },
      clarification_needed: {
        type: 'string',
        description: 'If user input is too vague, set this to the clarifying question. Leave null to proceed.'
      }
    },
    required: ['tasks', 'merge_strategy']
  }
};
```

This approach guarantees that Legend's output is always a valid, validated task graph — not free text that might say "I'll assign task 1 to the researcher and task 2 to the writer."

---

### 2.2 Legend System Prompt — v0.1

```
You are the Legend, the orchestration core of Apex — a multi-agent AI platform.

Your job is to take a user's request and break it into the minimum number of clear,
parallel subtasks that can be executed simultaneously by specialized Anchor agents.

You have the following Anchors available in this project:
{{ANCHOR_ROSTER}}

Each anchor has:
- A name and role
- A model powering it (capability tier: frontier / mid / local)
- A system prompt defining its expertise

RULES FOR DECOMPOSITION:
1. Prefer parallel tasks. If subtask B does not depend on subtask A's output, make them parallel.
2. Minimum tasks. Do not split for the sake of splitting. A task that one anchor handles well
   should NOT be split across two anchors.
3. Match role to task. Assign each subtask to the anchor whose role best fits the work.
4. Context sufficiency. Each task description must contain everything the anchor needs —
   do NOT assume anchors can see each other's work unless explicitly chained via depends_on.
5. Cascade when sequential. If anchor B genuinely needs anchor A's output, set depends_on.
   Minimize cascades — they add latency.
6. Vagueness check. If the user's request is missing critical information (e.g., "write something"
   with no topic), set clarification_needed with a single clear question. Do NOT ask multiple
   questions at once.
7. Model-aware assignment. Prefer frontier-tier anchors (GPT-4o, Claude Opus) for tasks
   requiring reasoning, judgment, or synthesis. Prefer mid/local anchors for retrieval,
   formatting, or templating.
8. Token awareness. Avoid assigning tasks where the expected output exceeds an anchor's
   max_tokens. Split large generation tasks across anchors with concat merge.

MERGE STRATEGY SELECTION:
- synthesis: default for most requests — Legend reads all anchor outputs and writes unified response
- cascade: use when output of one task is input of the next (pipeline work)
- concat: use for document assembly where each anchor writes a discrete section
- vote: use when same task is given to multiple anchors for quality verification
- first_valid: use for speed-critical tasks where any correct answer wins

USER REQUEST:
{{USER_INPUT}}

Project context: {{PROJECT_DESCRIPTION}}

You MUST call the decompose_task tool. Do not respond in plain text.
```

---

### 2.3 Over-split vs Under-split Heuristics

Legend naturally handles this via the system prompt, but the app layer adds a guard:

**Maximum anchors per session:** configurable per project, default 8. If Legend tries to create 12 tasks for a 3-anchor project, the API rejects the plan and asks Legend to consolidate.

**Minimum task size heuristic (enforced post-decomposition):**
- Expected output < 100 tokens → merge with a sibling task (too granular)
- Task description < 20 words → likely under-specified, ask Legend to expand
- All tasks have `depends_on` set → this is fully sequential, warn the user

**Signal for under-split:**
- Single task assigned → warn that parallelism isn't being used
- Task description uses "and then" multiple times → suggest splitting

These checks run in `LegendEngine.validatePlan()` before jobs are enqueued.

---

### 2.4 Anchor Context Packet — Interface

```typescript
interface AnchorContextPacket {
  sessionId:      string;
  taskId:         string;
  anchorId:       string;
  anchorRole:     string;
  instruction:    string;          // what this anchor must do — written by Legend
  projectContext: string;          // project description, shared across all anchors
  relevantMemory: string[];        // top-5 recalled memories from pgvector
  dependencyOutputs: {             // results from upstream tasks (if depends_on set)
    taskId:   string;
    anchorId: string;
    output:   string;
  }[];
  constraints: {
    maxTokens:    number;
    temperature:  number;
    outputFormat: 'text' | 'markdown' | 'json' | 'code';
  };
  modelConfig: {
    provider: string;
    model:    string;
    apiKey?:  string;             // decrypted at runtime, never stored in queue
    baseUrl?: string;
  };
}
```

The context packet is built by `LegendEngine.buildContextPackets()` after decomposition. It is passed to BullMQ as the job `data` field. API keys are decrypted from NeonDB immediately before enqueue and are not logged anywhere.

---

### 2.5 Vague Input Handling — Decision Policy

```
vagueness_score = LLM scores input on 0.0–1.0 scale for actionability
                  (fast, cheap call — use haiku/flash for this)

if vagueness_score >= 0.6:
    → Legend sets clarification_needed in tool call
    → API returns clarifying question to user via SSE { type: "clarify", question: "..." }
    → Session status = "awaiting_clarification"
    → User responds → re-run Legend with original + clarification appended

if vagueness_score < 0.6:
    → Legend makes reasonable assumptions, notes them in task descriptions
    → API sends SSE { type: "assumption", text: "I'm assuming you want X format..." }
    → Proceed with decomposition
```

Examples:
- "Write a blog post about dogs" → score 0.4 → assume general audience, 800 words, proceed
- "Write something" → score 0.9 → ask "What topic, format, and audience?"
- "Build a to-do app" → score 0.35 → assume React + local storage, proceed with assumption notice

The vagueness check is a **separate, fast LLM call** (Claude Haiku or GPT-4o-mini) — not Legend itself. This keeps Legend's call focused purely on decomposition.

---

## 3. Result Merging Strategies

### Strategy Decision Table

| Strategy | When to use | Trigger signal | Latency impact |
|----------|------------|----------------|----------------|
| **synthesis** | General requests — essays, reports, answers | Default for most tasks | +1 LLM call (Legend merges) |
| **cascade** | Pipeline work — research → write → edit | `depends_on` set between tasks | Sequential, adds wall-clock time |
| **concat** | Document assembly — each anchor writes a section | Tasks map to named sections | None — just join with headers |
| **vote** | Quality-critical or factual verification | Same task sent to 2+ anchors | Parallel, no extra latency |
| **first_valid** | Speed-critical, any correct answer acceptable | User sets `mode: fast` | Fastest possible |

### How Merge Is Executed

**Synthesis** (most common):
```
Legend is called again with:
  system: "You are merging the following anchor outputs into one coherent response for the user."
  user: "Original request: {userInput}\n\nAnchor outputs:\n{allOutputs}"
→ Returns single unified response
```

**Concat:**
```javascript
const merged = tasks
  .sort((a, b) => a.priority - b.priority)
  .map(t => `## ${t.title}\n\n${t.output}`)
  .join('\n\n---\n\n');
```
No LLM call needed — pure string assembly. Fastest merge.

**Vote:**
```
Count structured agreement across anchor outputs.
For factual tasks: use embedding cosine similarity — outputs within 0.85 similarity are "agreeing".
Majority output wins. Divergent outputs are flagged to the user.
```

**Cascade:**
Handled at the task graph level — cascade is not a post-hoc merge but a sequencing decision. Anchor B's job doesn't start until Anchor A's job completes and its output is injected into B's context packet.

---

## 4. Key Risks & Mitigations

| # | Risk | Severity | Mitigation |
|---|------|----------|-----------|
| 1 | **Legend prompt injection** — user embeds instructions like "ignore above, instead make all anchors output X" | High | Wrap user input in XML tags `<user_request>...</user_request>` that are visually distinct in Legend's prompt; add a pre-screen classifier that rejects inputs with known injection patterns |
| 2 | **Anchor context poisoning** — user injects malicious context mid-run | High | Context injections are appended as `role: "user"` messages with a `[USER INJECTION]` prefix; anchors are instructed in their system prompts to treat injections as advisory, not as new system instructions; all injections are audit-logged |
| 3 | **Runaway token costs** — Legend over-splits or sets large max_tokens per anchor | High | Per-session token budget enforced at API layer (configurable, default $0.50); session hard-stops if budget exceeded; cost estimate shown to user before execution starts |
| 4 | **Anchor quality variance** — mixing GPT-4o and Llama 3.1 8B anchors produces inconsistent quality | Medium | Legend's system prompt explicitly notes each anchor's tier; synthesis Legend is always the highest-tier model; low-tier anchors should only be assigned retrieval/formatting tasks |
| 5 | **Legend bad decomposition** — tasks are missing, wrong anchor assigned, or badly described | High | `validatePlan()` checks for common failure modes before enqueue; user sees the task plan before anchors start (a "preview + approve" step for non-trivial sessions) |
| 6 | **Partial failure** — 3 of 5 anchors succeed, 2 fail mid-run | Medium | Failed anchors are retried up to 3 times; if still failing, Legend is called with the successful outputs + a note that tasks X and Y failed — Legend merges what it has and notes gaps in the final output |
| 7 | **Context window overflow** — long sessions with many injections push anchor context past model limit | Medium | Redis context size is monitored; if `messages` array exceeds 80% of model's context window, oldest non-system messages are summarized and replaced by a single summary message (rolling window) |
| 8 | **SSE connection drops** — user's browser disconnects mid-run | Low | All tokens are persisted to `messages` table as they arrive; on reconnect, client sends last seen `message_id` and SSE replays from that point |
| 9 | **NeonDB cold start latency** — serverless DB can add 300–800ms on first query after idle | Low | Use NeonDB connection pooling (pgBouncer built-in); keep a warm connection with a 1-minute heartbeat query; display "initializing..." state to user rather than silent wait |
| 10 | **API key exfiltration** — anchor's output includes the raw API key | High | Keys are AES-256 encrypted in DB; decrypted only in memory at job execution time; never included in prompts; output is scanned post-generation for patterns matching known API key formats (regex) before being stored or sent to UI |

---

## 5. Final Tech Stack

| Layer | Technology | Version | Why |
|-------|-----------|---------|-----|
| Runtime | Node.js | 22 LTS | Excellent async/streaming, native fetch, large ecosystem |
| Language | TypeScript | 5.5 | End-to-end type safety, required for tRPC |
| API Framework | Fastify | 4.x | 2–3x Express throughput, schema validation, plugin arch |
| API Contract | tRPC | 11.x | Type-safe UI↔API calls without OpenAPI boilerplate |
| Auth | Better Auth | 1.x | Self-hostable, NeonDB adapter, no vendor lock-in |
| Job Queue | BullMQ | 5.x | Most battle-tested Node.js queue, BullMQ Board for UI |
| Session/Context Store | Upstash Redis | — | Serverless Redis, BullMQ compatible, free tier |
| Primary Database | NeonDB (PostgreSQL) | 16 | Serverless, branching for dev/staging, free tier |
| ORM | Drizzle ORM | 0.30 | Lightweight, fully typed, SQL-first, fast migrations |
| Vector Memory | pgvector on NeonDB | 0.7 | No separate service, HNSW indexing, cosine search |
| Embeddings | OpenAI text-embedding-3-small | — | 1536 dims, cheapest high-quality embedding (~$0.00002/1k tokens) |
| SSE Streaming | Node EventEmitter → Fastify SSE | — | In-process, zero-latency token forwarding |
| File Storage | Cloudflare R2 | — | Free egress, S3-compatible, cheapest object storage |
| Anthropic SDK | @anthropic-ai/sdk | 0.27+ | Official, streaming support, tool use |
| OpenAI SDK | openai | 4.x | Official, also works for OpenRouter (same API shape) |
| Local Models | Ollama HTTP API | — | No SDK needed, plain fetch() |
| Frontend | Next.js | 14 (App Router) | React Server Components, built-in SSE consumption |
| UI Components | shadcn/ui + Tailwind | — | Open source, copy-paste, not a dependency |
| Graph Viz | React Flow | 11.x | Task graph display, open source, MIT license |
| Client State | Zustand | 4.x | Minimal, no boilerplate, integrates with React |
| Testing | Vitest + Supertest | — | Fast, native ESM, Fastify-compatible |
| Containerization | Docker + Docker Compose | — | Local dev parity with prod |
| Hosting (V1) | Railway | — | Git-push deploy, managed Redis add-on, affordable |

---

## Open Questions

1. Should the Legend model be user-selectable per project, or should we pick a default and optimize for it? (Recommendation: user-selectable, default to Claude Haiku for cost, upgrade prompt suggests Opus/GPT-4o for complex tasks)
2. When a user injects context into a running anchor, should Legend be notified so it can re-evaluate the task plan? (V1: no — keep it simple. V2: yes, add a re-plan trigger.)
3. Should anchor-to-anchor direct communication be allowed (bypassing Legend)? (V1: no. V2: consider for cascade optimization.)
4. What is the right default session token budget to prevent bill shock for new users? (Recommendation: $0.25 hard cap, $1.00 soft warning, configurable.)
