# Apex — Backend

Multi-agent AI harness. A **Legend** (orchestrator) decomposes a user request into parallel subtasks and fans them out to **Anchor** workers via BullMQ. Results are synthesized back into a single output and streamed to the client over SSE in real time.

**Stack:** Fastify 4 · TypeScript 5.5 · Drizzle ORM · NeonDB (PostgreSQL) · BullMQ 5 · Upstash Redis · Groq / OpenRouter (free LLMs)

---

## Quick Start

### 1. Install dependencies

```bash
npm install --legacy-peer-deps
```

> **Note**: `--legacy-peer-deps` is required to bypass the optional peer dependency constraint between `better-call` and `zod`.


### 2. Configure environment

```bash
cp .env.example .env
```

Fill in `.env` (see [Environment Variables](#environment-variables) below). At minimum you need `DATABASE_URL`, `REDIS_URL`, `BULLMQ_REDIS_URL`, `JWT_SECRET`, `ENCRYPTION_KEY`, and one of `GROQ_API_KEY` or `OPENROUTER_API_KEY`.

### 3. Push schema to database

```bash
npm run db:generate   # generate SQL migration files from schema
npm run db:migrate    # apply migrations to NeonDB
```

Or push directly without migration files (good for initial setup):

```bash
npx drizzle-kit push
```

### 4. Run

```bash
# Development — hot reload via tsx watch
npm run dev

# Production build
npm run build        # compiles TypeScript → dist/
npm run start        # runs dist/index.js

# Run tests (hits real NeonDB + Redis)
npm test
```

Server starts on `http://localhost:3001` by default (set `PORT` in `.env` to change).

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | yes | NeonDB PostgreSQL connection string |
| `REDIS_URL` | yes | Upstash Redis TCP URL — no `/1` suffix, db 0 only |
| `BULLMQ_REDIS_URL` | yes | Separate Redis connection for BullMQ (avoids BLPOP blocking) |
| `JWT_SECRET` | yes | HS256 signing secret — `openssl rand -hex 32` |
| `ENCRYPTION_KEY` | yes | Exactly 64 hex chars (32 bytes) for AES-256 — `openssl rand -hex 32` |
| `GROQ_API_KEY` | one of | Groq API key — primary free LLM provider |
| `OPENROUTER_API_KEY` | one of | OpenRouter API key — fallback free provider |
| `FRONTEND_URL` | prod | CORS allowed origin e.g. `https://app.apex.ai` |
| `PORT` | no | Default `3001` |
| `NODE_ENV` | no | Set to `production` to suppress stack traces in error responses |

---

## Folder Structure

```
backend/
├── src/
│   ├── index.ts                    # Server entry point
│   ├── schema/
│   │   └── index.ts                # All Drizzle table + relation definitions
│   ├── lib/                        # Shared infrastructure singletons
│   │   ├── db.ts                   # Drizzle + NeonDB client
│   │   ├── redis.ts                # Two ioredis connections
│   │   ├── sse.ts                  # In-process EventEmitter SSE bus
│   │   ├── crypto.ts               # AES-256-CBC encrypt / decrypt
│   │   ├── env.ts                  # Startup env validation
│   │   └── legend-client.ts        # Free LLM client (Groq → OpenRouter)
│   ├── middleware/
│   │   └── auth.ts                 # requireAuth preHandler (JWT verify)
│   ├── routes/                     # Fastify route registrations
│   │   ├── auth.ts                 # POST /auth/register, POST /auth/login
│   │   ├── projects.ts             # CRUD /projects
│   │   ├── model-configs.ts        # CRUD /model-configs
│   │   ├── anchors.ts              # CRUD /anchors + POST /anchors/:id/inject
│   │   ├── sessions.ts             # POST /session/start, GET /session/:id
│   │   ├── stream.ts               # GET /session/:id/stream (SSE)
│   │   └── health.ts               # GET /health
│   ├── services/                   # Business logic, no HTTP concerns
│   │   ├── legend-engine/
│   │   │   ├── index.ts            # LegendEngine — orchestrates a full session
│   │   │   ├── decompose.ts        # LLM call: user input → task plan (JSON mode)
│   │   │   ├── validate.ts         # Plan validation + context packet builder
│   │   │   ├── merge.ts            # LLM call: anchor outputs → unified result
│   │   │   └── prompt.ts           # Prompt templates + AnchorRosterEntry type
│   │   ├── anchor-service/
│   │   │   └── index.ts            # Anchor CRUD + injectContext
│   │   ├── context-service/
│   │   │   └── index.ts            # Redis session state + rate limit checks
│   │   └── model-router/
│   │       ├── index.ts            # Routes LLM calls to the right provider
│   │       ├── types.ts            # Shared provider types
│   │       └── providers/          # One file per provider
│   │           ├── openai.ts
│   │           ├── anthropic.ts
│   │           ├── openrouter.ts
│   │           ├── ollama.ts
│   │           └── custom.ts
│   ├── queues/
│   │   └── index.ts                # BullMQ Queue + FlowProducer setup
│   ├── workers/                    # BullMQ worker processes (started via import in index.ts)
│   │   ├── anchor-worker.ts        # Runs anchor LLM call, streams tokens to SSE
│   │   ├── merge-worker.ts         # Runs after all anchors complete, calls Legend merge
│   │   └── context-worker.ts       # Drains context injection queue
│   └── test/
│       ├── helpers.ts              # buildApp() + cleanupTestData()
│       ├── auth.test.ts            # 9 tests — register, login, edge cases
│       ├── projects.test.ts        # 15 tests — CRUD + ownership isolation
│       ├── model-configs.test.ts   # 11 tests — CRUD + key encryption
│       ├── crypto.test.ts          # 7 tests — AES roundtrip, random IV
│       ├── validate.test.ts        # 9 tests — plan validation + context packets
│       └── health.test.ts          # 1 test — live DB + Redis connectivity
├── drizzle/                        # Generated SQL migration files
├── drizzle.config.ts               # Drizzle Kit config (schema path, dialect, db URL)
├── tsconfig.json
├── package.json
├── .env                            # Local secrets — gitignored
└── .env.example                    # Template for .env
```

---

## File-by-file Reference

### `src/index.ts`

Server entry point. Registers all Fastify plugins (cors, jwt, sensible, rate-limit), mounts all route handlers, starts the BullMQ workers via side-effect imports, and wires up `SIGTERM`/`SIGINT` for graceful shutdown. `validateEnv()` is the very first call — the process exits with a clear message if any required variable is missing.

---

### `src/schema/index.ts`

Single source of truth for all 10 database tables. Defined with Drizzle ORM's `pgTable` helper.

| Table | Purpose |
|---|---|
| `users` | Accounts — email, name, bcrypt password hash |
| `projects` | Containers for agents and sessions |
| `model_configs` | LLM provider credentials — API key stored AES-256 encrypted |
| `agents` | Anchor (worker) and Legend (orchestrator) agent records |
| `sessions` | A single run of the Legend pipeline for a given project + input |
| `tasks` | Subtasks decomposed by Legend for a session |
| `task_assignments` | Maps a task to a specific anchor agent with its instruction |
| `messages` | Anchor message history per session |
| `audit_log` | Append-only record of significant system events |
| `anchor_memory` | Persisted per-anchor memory across sessions |

Also exports Drizzle `relations()` definitions for all tables, enabling `db.query.*...with:{}` relational queries.

---

### `src/lib/`

**`db.ts`** — Drizzle client wrapping the NeonDB serverless driver. Passes the full schema so relational queries work: `drizzle(sql, { schema })`.

**`redis.ts`** — Two separate `ioredis` connections:
- `sessionRedis` — for session state and rate limiting
- `bullmqRedis` — dedicated to BullMQ to avoid BLPOP blocking the main connection

Both point to the Upstash TCP URL (`rediss://...`). Upstash only supports database 0 — no `/1` suffix.

**`sse.ts`** — In-process `EventEmitter` map keyed by `sessionId`. Zero-latency event fan-out from workers to HTTP stream handlers. `cleanupSession()` removes listeners and the emitter after merge to prevent memory leaks. Upgradeable to Redis Streams in V2 without changing the emit API.

**`crypto.ts`** — AES-256-CBC with a random 16-byte IV per encryption. Stored as `iv_hex:ciphertext_hex`. `encryptKey` / `decryptKey` are used exclusively for model config API keys.

**`env.ts`** — Called at startup before any other code. Validates all required vars are present and that `ENCRYPTION_KEY` is exactly 64 hex characters. Calls `process.exit(1)` with a descriptive message on failure.

**`legend-client.ts`** — Returns an OpenAI-compatible SDK client pointed at either Groq (primary) or OpenRouter (fallback). Uses `qwen/qwen3.8-27b` on Groq. The LLM never changes without this file changing — no scattered `new OpenAI()` calls elsewhere.

---

### `src/middleware/auth.ts`

Single `requireAuth` Fastify preHandler. Calls `request.jwtVerify()` and returns `401` on failure. Used as `{ preHandler: requireAuth }` on every protected route.

---

### `src/routes/`

Each file is a Fastify plugin registered in `src/index.ts`.

**`auth.ts`** — Register (bcrypt 12, JWT sign, 201) and login (bcrypt compare, JWT sign, 200). Rate limited: 5/hr on register, 10/5min on login.

**`projects.ts`** — Full CRUD. All mutations use `and(eq(projects.id, id), eq(projects.userId, userId))` — ownership is enforced at the query level. Foreign or missing projects return 404, not 403.

**`model-configs.ts`** — Full CRUD. `encryptKey()` on create/update. Responses go through `sanitize()` which strips `apiKeyEnc` and adds `hasApiKey: boolean`.

**`anchors.ts`** — Full CRUD plus `POST /anchors/:id/inject`. Ownership is checked via `assertProjectOwner()` which loads the project and compares `userId`. Cursor-based pagination on list.

**`sessions.ts`** — `POST /session/start` verifies project ownership, checks the per-user rate limit via `contextService.checkRateLimit()`, inserts the session row, seeds Redis state, then fires `legendEngine.run()` detached (no `await`). Returns `{ sessionId }` immediately. `GET /session/:id` returns persisted session state.

**`stream.ts`** — SSE endpoint. Sets `text/event-stream` headers, attaches a listener to the session's EventEmitter, writes a heartbeat every 15s, and cleans up on socket close.

**`health.ts`** — Runs `Promise.allSettled([SELECT 1, PING])` and returns `{ status, db, redis, time }`. Returns 200 even on partial degradation so load balancers don't drop the instance.

---

### `src/services/legend-engine/`

The core orchestration layer.

**`decompose.ts`** — Sends the user's request to the LLM with JSON mode enabled. Returns a structured task plan with role assignments, priorities, and dependency edges. Strips Qwen3 `<think>` tags and markdown fences from the response before parsing (`cleanJson()`). Falls back to a clarification request if the input is too vague.

**`validate.ts`** — Validates the decomposed plan (checks for empty plans, all-sequential graphs, under-specified tasks). Builds `ContextPacket` objects — the per-anchor instruction bundles that become BullMQ job payloads.

**`merge.ts`** — Called after all anchor workers complete. Sends all outputs to the LLM for synthesis into a unified response. Also strips `<think>` tokens.

**`index.ts`** — `LegendEngine` class with two methods: `run()` (full pipeline: decompose → validate → DB transaction → BullMQ fan-out) and `merge()` (post-anchors synthesis). Task and assignment inserts are wrapped in a Drizzle transaction to prevent partial state on failure.

**`prompt.ts`** — System prompt templates for the Legend model and the `AnchorRosterEntry` type.

---

### `src/services/anchor-service/`

CRUD operations for anchor records plus `injectContext()`, which pushes a message onto the anchor's Redis injection queue for pickup by the context worker.

---

### `src/services/context-service/`

Manages Redis session state (status, pending/completed/failed anchors, token budget) and enforces the per-user session rate limit (20/min via a Redis sliding window counter).

---

### `src/services/model-router/`

Routes an LLM call to the correct provider SDK based on the `provider` field of a model config. Each provider (`openai`, `anthropic`, `groq`, `openrouter`, `ollama`, `custom`) has its own file under `providers/`. The router decrypts the API key before passing it to the provider.

---

### `src/queues/index.ts`

Lazy-initializes three BullMQ queues (all sharing `bullmqRedis`):

| Queue | Concurrency | Purpose |
|---|---|---|
| `anchor-tasks` | 10 | One job per anchor per session |
| `legend-merge` | 2 | One job per session, runs after all children complete |
| `context-updates` | 5 | Context injection messages |

Also exposes the `FlowProducer` used to create the parent-child fan-out pattern (N anchor jobs as children, 1 merge job as parent).

---

### `src/workers/`

Workers are started as side effects when `src/index.ts` imports them. They run in the same process as the HTTP server.

**`anchor-worker.ts`** — Picks up `anchor-tasks` jobs. Checks idempotency (skips if assignment is already `done`). Calls the anchor's model via the model router. Streams every token to SSE via `emitToSession`. Scrubs API key patterns from output before persistence. Marks assignment `done` in DB.

**`merge-worker.ts`** — Picks up `legend-merge` jobs once all child anchor jobs are complete (BullMQ FlowProducer guarantees this). Calls `legendEngine.merge()`, which synthesizes all anchor outputs and emits the `merged` SSE event. Calls `cleanupSession()` to release the EventEmitter.

**`context-worker.ts`** — Picks up `context-updates` jobs. Delivers injected context messages into the running anchor's exchange.

---

### `src/test/`

Integration tests using Vitest. All tests hit real NeonDB and Redis — no mocks.

**`helpers.ts`** — `buildApp()` builds the Fastify app without calling `listen()`. `cleanupTestData(email)` deletes a test user and all cascading rows after each test.

| File | Tests | What's covered |
|---|---|---|
| `auth.test.ts` | 9 | Register, login, duplicate email, bad creds, missing body |
| `projects.test.ts` | 15 | Full CRUD + cross-user ownership isolation |
| `model-configs.test.ts` | 11 | Full CRUD, `hasApiKey` flag, key never exposed |
| `crypto.test.ts` | 7 | AES roundtrip, random IV produces different ciphertext, malformed input throws |
| `validate.test.ts` | 9 | Plan validation warnings, context packet builder |
| `health.test.ts` | 1 | Live DB + Redis connectivity |

**52 / 52 tests pass** against real infrastructure.

---

## Architecture Overview

```
HTTP Request
     │
     ▼
Fastify + requireAuth
     │
     ▼
POST /session/start
     │  inserts session row
     │  seeds Redis state
     ▼
LegendEngine.run()          ← runs detached, response already sent
     │
     ├── decompose()         ← Groq / OpenRouter (JSON mode)
     ├── validatePlan()
     ├── DB transaction      ← tasks + task_assignments
     └── FlowProducer.add()  ← N anchor children + 1 merge parent
              │
              ├── anchor-worker (×N, concurrency 10)
              │       streams tokens → SSE EventEmitter → client
              │
              └── merge-worker (runs when all children done)
                      synthesizes outputs → SSE merged event
                      cleanupSession()
```

SSE events flow through an in-process `EventEmitter` map. The HTTP stream handler holds an open connection and writes each event as `data: {...}\n\n`.

---

## Docs

| File | Contents |
|---|---|
| `../docs/api.md` | Full HTTP API reference (Markdown) |
| `../docs/api.html` | Same reference as self-contained HTML (open in browser) |
| `../docs/frontend.md` | Frontend implementation guide for Aman & Pratik |
| `../docs/demo.md` | Step-by-step demo guide with curl commands |
