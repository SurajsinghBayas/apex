# Apex Backend — API Reference

**Base URL:** `http://localhost:3001` (dev) · `https://api.apex.ai` (prod)  
**Auth:** Bearer token in `Authorization` header (`Authorization: Bearer <token>`)  
**Content-Type:** `application/json` for all request bodies  
**All timestamps:** ISO 8601 UTC strings

---

## Authentication

### POST /auth/register

Create a new account. Returns a JWT valid for 7 days.

**Rate limit:** 5 requests / hour per IP

**Request body**
```json
{
  "email": "user@example.com",
  "password": "min8chars",
  "name": "Ada Lovelace"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| email | string | yes | must be valid email |
| password | string | yes | minimum 8 characters |
| name | string | no | 1–100 chars |

**201 Created**
```json
{
  "token": "eyJhbGci...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Ada Lovelace"
  }
}
```

**Errors:** `400` validation failed · `409` email already registered

---

### POST /auth/login

Authenticate an existing account. Returns a fresh 7-day JWT.

**Rate limit:** 10 requests / 5 minutes per IP

**Request body**
```json
{
  "email": "user@example.com",
  "password": "min8chars"
}
```

**200 OK**
```json
{
  "token": "eyJhbGci...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Ada Lovelace"
  }
}
```

**Errors:** `400` validation failed · `401` invalid credentials · `429` rate limit exceeded

---

## Projects

All project endpoints require `Authorization: Bearer <token>`. Users can only access their own projects; missing or foreign projects return `404` (not `403` — does not reveal existence).

### GET /projects

List all projects for the authenticated user.

**200 OK**
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "name": "Climate Blog",
    "description": "Multi-agent blog writing system",
    "createdAt": "2026-08-31T12:00:00.000Z",
    "updatedAt": "2026-08-31T12:00:00.000Z"
  }
]
```

---

### GET /projects/:id

Get a single project by ID.

**200 OK** — project object (same shape as above)  
**Errors:** `404` project not found or not owned by caller

---

### POST /projects

Create a new project.

**Request body**
```json
{
  "name": "Climate Blog",
  "description": "Optional. Up to 500 chars."
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| name | string | yes | 1–100 chars |
| description | string | no | max 500 chars |

**201 Created** — project object  
**Errors:** `400` validation failed

---

### PATCH /projects/:id

Update project name or description. All fields optional.

**Request body** — any subset of `name` / `description`

**200 OK** — updated project object  
**Errors:** `400` · `404`

---

### DELETE /projects/:id

Permanently delete a project and all its data.

**204 No Content**  
**Errors:** `404`

---

## Model Configs

Store LLM provider credentials. API keys are encrypted at rest (AES-256-CBC) and **never returned** in responses — only `hasApiKey: true/false` is exposed.

Supported providers: `openai` · `anthropic` · `groq` · `openrouter` · `ollama` · `custom`

### POST /model-configs

**Request body**
```json
{
  "name": "Groq Free",
  "provider": "groq",
  "model": "qwen/qwen3.8-27b",
  "apiKey": "gsk_...",
  "baseUrl": "",
  "temperature": 0.7,
  "maxTokens": 4096
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| name | string | yes | 1–100 chars |
| provider | enum | yes | see values above |
| model | string | yes | model identifier string |
| apiKey | string | no | encrypted before storage |
| baseUrl | string | no | for custom/ollama endpoints |
| temperature | number | no | 0–2, default 0.7 |
| maxTokens | number | no | 1–200000, default 4096 |

**201 Created**
```json
{
  "id": "uuid",
  "userId": "uuid",
  "name": "Groq Free",
  "provider": "groq",
  "model": "qwen/qwen3.8-27b",
  "baseUrl": null,
  "temperature": "0.7",
  "maxTokens": 4096,
  "hasApiKey": true,
  "createdAt": "...",
  "updatedAt": "..."
}
```

---

### GET /model-configs

List all model configs for the caller.

**200 OK** — array of model config objects (same shape, `hasApiKey` bool, no raw key)

---

### GET /model-configs/:id

Get a single model config.

**200 OK** — model config object  
**Errors:** `404`

---

### PATCH /model-configs/:id

Update any field. Passing `apiKey` re-encrypts with a fresh IV.

**200 OK** — updated model config  
**Errors:** `400` · `404`

---

### DELETE /model-configs/:id

**204 No Content**

---

## Anchors (Agents)

Anchor agents are specialized AI workers. Each belongs to a project and references a model config. One anchor per project can be the Legend (orchestrator) — enforced by a unique partial index.

### POST /anchors

**Request body**
```json
{
  "projectId": "uuid",
  "name": "Researcher",
  "role": "researcher",
  "systemPrompt": "You are a research specialist...",
  "modelConfigId": "uuid",
  "isLegend": false
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| projectId | uuid | yes | must be owned by caller |
| name | string | yes | 1–100 chars |
| role | string | yes | e.g. `researcher`, `writer`, `seo` |
| systemPrompt | string | yes | 1–10000 chars |
| modelConfigId | uuid | yes | must belong to caller |
| isLegend | boolean | no | only one legend allowed per project |

**201 Created** — anchor object  
**Errors:** `400` · `403` project not owned · `409` legend already exists for this project

---

### GET /anchors?projectId=:id

List anchors for a project. Supports cursor-based pagination.

**Query params**

| Param | Type | Default | Notes |
|---|---|---|---|
| projectId | uuid | required | |
| limit | number | 50 | 1–100 |
| cursor | uuid | none | last anchor ID from previous page |

**200 OK**
```json
{
  "data": [ /* anchor objects */ ],
  "nextCursor": "uuid or null"
}
```

---

### GET /anchors/:id

Get a single anchor.

**200 OK** — anchor object  
**Errors:** `403` · `404`

---

### PATCH /anchors/:id

Update name, role, systemPrompt, or modelConfigId.

**200 OK** — updated anchor  
**Errors:** `400` · `403` · `404`

---

### DELETE /anchors/:id

**204 No Content**  
**Errors:** `403` · `404`

---

### POST /anchors/:id/inject?sessionId=:sid

Inject a context message into a running anchor mid-session. The message is queued if the anchor is mid-LLM call and applied before its next exchange.

**Query params:** `sessionId` (uuid, required)

**Request body**
```json
{
  "content": "Focus on carbon capture and include 2024 statistics."
}
```

**200 OK**
```json
{ "result": "queued" }
```

**Errors:** `400` missing sessionId · `403` · `404`

---

## Sessions

### POST /session/start

Kick off a Legend → BullMQ → Anchor pipeline. Returns immediately with a `sessionId`; the pipeline runs asynchronously and emits events over SSE.

**Rate limit:** 20 sessions / minute per user

**Request body**
```json
{
  "projectId": "uuid",
  "userInput": "Write a blog post about AI and climate change..."
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| projectId | uuid | yes | must be owned by caller |
| userInput | string | yes | 1–10000 chars |

**201 Created**
```json
{ "sessionId": "uuid" }
```

**Errors:** `400` · `403` project not owned · `429` rate limit

**What happens after 201:**
1. Legend Engine decomposes `userInput` into subtasks
2. Each task is assigned to the best-matched anchor role
3. Anchor jobs are enqueued in BullMQ (concurrency 10, 3× exponential backoff)
4. A merge job waits for all anchors to complete
5. All events stream over `GET /session/:id/stream`

---

### GET /session/:id

Get session state from the database.

**200 OK**
```json
{
  "id": "uuid",
  "projectId": "uuid",
  "userId": "uuid",
  "userInput": "...",
  "status": "running",
  "mergeStrategy": "synthesis",
  "mergedOutput": null,
  "startedAt": "...",
  "completedAt": null,
  "createdAt": "..."
}
```

Session `status` values: `pending` · `planning` · `awaiting_clarification` · `running` · `done` · `failed`

**Errors:** `403` · `404`

---

## SSE Stream

### GET /session/:id/stream

Server-Sent Events stream for a session. Connect **before or immediately after** `POST /session/start` to receive all events.

**Headers required:** `Authorization: Bearer <token>`  
**Response Content-Type:** `text/event-stream`

Each event is a single line:
```
data: {"type":"...","...":"..."}\n\n
```

**Event types:**

| type | Payload | When |
|---|---|---|
| `assumption` | `{ text: string }` | Legend notes an inferred constraint |
| `clarify` | `{ question: string }` | Input is too vague; session paused |
| `plan` | `{ tasks: Task[] }` | Legend finished decomposing |
| `token` | `{ anchorId, token }` | Each streaming token from an anchor |
| `done` | `{ anchorId, output }` | Anchor completed its task |
| `merged` | `{ output: string }` | Final synthesized output ready |
| `warning` | `{ message, failed[] }` | One or more anchors failed; partial merge |
| `error` | `{ anchorId?, message, retryable }` | Hard error |
| `heartbeat` | `{}` | Sent every 15s to keep connection alive |

**`plan` event task shape:**
```json
{
  "id": "task-research",
  "title": "Research AI & Climate Data",
  "description": "Find recent data on AI applications in climate science",
  "anchor_role": "researcher",
  "priority": 1,
  "depends_on": [],
  "dbId": "uuid"
}
```

**Example stream output:**
```
data: {"type":"assumption","text":"Assuming 800-1200 word count, general audience"}

data: {"type":"plan","tasks":[...]}

data: {"type":"token","anchorId":"uuid","token":"Climate"}
data: {"type":"token","anchorId":"uuid","token":" change"}

data: {"type":"done","anchorId":"uuid","output":"Climate change research..."}

data: {"type":"merged","output":"# AI and Climate Change\n\n..."}
```

---

## Health

### GET /health

Liveness check. Executes `SELECT 1` against NeonDB and `PING` against Redis.

No auth required.

**200 OK — all services up**
```json
{
  "status": "ok",
  "db": "fulfilled",
  "redis": "fulfilled",
  "time": "2026-08-31T16:30:54.324Z"
}
```

**200 OK — partial degradation**
```json
{
  "status": "degraded",
  "db": "fulfilled",
  "redis": "rejected",
  "time": "..."
}
```

---

## Error Responses

All errors follow this shape:
```json
{ "error": "Human-readable message" }
```

Validation errors (400) include field details:
```json
{
  "error": {
    "fieldErrors": { "email": ["Invalid email"] },
    "formErrors": []
  }
}
```

| Status | Meaning |
|---|---|
| 400 | Bad request / validation failed |
| 401 | Missing or invalid JWT |
| 403 | Authenticated but not authorized for this resource |
| 404 | Resource not found (or not owned — see Projects) |
| 409 | Conflict (duplicate email, duplicate legend) |
| 429 | Rate limit exceeded |
| 500 | Internal server error (stack trace hidden in production) |

---

## Rate Limits

| Endpoint | Limit | Window |
|---|---|---|
| POST /auth/register | 5 | 1 hour |
| POST /auth/login | 10 | 5 minutes |
| POST /session/start | 20 | 1 minute |

Rate limit state is stored in Redis — distributed, survives restarts.

---

## Security Notes

- **Passwords** hashed with bcrypt (cost factor 12)
- **JWTs** signed with HS256, expire in 7 days
- **API keys** encrypted with AES-256-CBC, random IV per encryption, stored as `iv_hex:ciphertext_hex`. Never returned in any response
- **CORS** locked to `FRONTEND_URL` in production
- **Ownership checks** on every resource — authentication alone is not sufficient
- **Project 404 masking** — foreign projects return 404, not 403, to prevent enumeration

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | yes | NeonDB PostgreSQL connection string |
| `REDIS_URL` | yes | Upstash Redis TCP URL (no `/1` suffix) |
| `BULLMQ_REDIS_URL` | yes | Separate Redis connection for BullMQ workers |
| `JWT_SECRET` | yes | HS256 signing secret |
| `ENCRYPTION_KEY` | yes | Exactly 64 hex chars (32 bytes) for AES-256 |
| `GROQ_API_KEY` | one of | Groq API key — free tier available |
| `OPENROUTER_API_KEY` | one of | OpenRouter API key — fallback provider |
| `FRONTEND_URL` | prod | CORS allowed origin |
| `PORT` | no | Default 3001 |
| `NODE_ENV` | no | `development` hides stack traces in errors |
