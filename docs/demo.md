# Apex — Demo Guide

Everything you can show right now, in order of impact.

---

## Setup (run before demo)

```bash
cd /Users/surajbayas/Developer/apex/backend
npm run dev
# Server: http://localhost:3001
```

Set a base URL for curl commands:
```bash
BASE="http://localhost:3001"
```

---

## 1. System Health

**What it shows:** all three infrastructure services (API, NeonDB, Redis) are live.

```bash
curl $BASE/health
```

```json
{
  "status": "ok",
  "db": "fulfilled",
  "redis": "fulfilled",
  "time": "2026-08-31T16:30:54.324Z"
}
```

**Talking point:** not a fake ping — actually queries NeonDB with `SELECT 1` and Redis with `PING`. Degrades gracefully if a service is down.

---

## 2. Auth — Register & Login

### Register
```bash
curl -s -X POST $BASE/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@apex.ai","password":"demopassword","name":"Demo User"}' | python3 -m json.tool
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "uuid", "email": "demo@apex.ai", "name": "Demo User" }
}
```

Save the token:
```bash
TOKEN="paste_token_here"
```

### Login
```bash
curl -s -X POST $BASE/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@apex.ai","password":"demopassword"}' | python3 -m json.tool
```

**Talking points:**
- Passwords hashed with bcrypt (cost factor 12) — never stored in plaintext
- JWT expires in 7 days
- Login is rate-limited to 10 attempts / 5 minutes (brute-force protected)

### Auth enforcement
```bash
# No token → 401
curl -s $BASE/projects
```
```json
{ "error": "Unauthorized" }
```

---

## 3. Projects

### Create a project
```bash
curl -s -X POST $BASE/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"name":"Climate Blog","description":"Multi-agent blog writing system"}' | python3 -m json.tool
```

Save the ID:
```bash
PROJECT_ID="paste_project_id_here"
```

### List projects
```bash
curl -s $BASE/projects \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

### Ownership enforcement
Register a second user, try to access the first user's project:
```bash
TOKEN2=$(curl -s -X POST $BASE/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"other@apex.ai","password":"otherpassword"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")

curl -s $BASE/projects/$PROJECT_ID \
  -H "Authorization: Bearer $TOKEN2"
```
```json
{ "error": "Project not found" }
```

**Talking point:** returns 404 (not 403) — doesn't reveal that the resource exists.

---

## 4. Model Configs — API Keys Encrypted at Rest

### Save a model config with an API key
```bash
curl -s -X POST $BASE/model-configs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "Groq Free",
    "provider": "groq",
    "model": "qwen/qwen3.8-27b",
    "apiKey": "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"
  }' | python3 -m json.tool
```

**Response:**
```json
{
  "id": "uuid",
  "name": "Groq Free",
  "provider": "groq",
  "model": "qwen/qwen3.8-27b",
  "hasApiKey": true
}
```

**Talking point:** The raw API key is **never returned** by the API. The `apiKeyEnc` column is stripped in every response — only `hasApiKey: true` is exposed. Keys are encrypted with AES-256-CBC, unique IV per encryption, stored as `iv:ciphertext` hex.

Save the model config ID:
```bash
MODEL_CONFIG_ID="paste_model_config_id_here"
```

---

## 5. Anchor Agents

### Create a Researcher anchor
```bash
curl -s -X POST $BASE/anchors \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"projectId\": \"$PROJECT_ID\",
    \"name\": \"Researcher\",
    \"role\": \"researcher\",
    \"systemPrompt\": \"You are a research specialist. Find facts, data, and credible sources. Be thorough and cite specifics.\",
    \"modelConfigId\": \"$MODEL_CONFIG_ID\"
  }" | python3 -m json.tool
```

### Create a Writer anchor
```bash
curl -s -X POST $BASE/anchors \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"projectId\": \"$PROJECT_ID\",
    \"name\": \"Writer\",
    \"role\": \"writer\",
    \"systemPrompt\": \"You are a content writer. Turn research and data into engaging, clear, well-structured prose.\",
    \"modelConfigId\": \"$MODEL_CONFIG_ID\"
  }" | python3 -m json.tool
```

### Create an SEO anchor
```bash
curl -s -X POST $BASE/anchors \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"projectId\": \"$PROJECT_ID\",
    \"name\": \"SEO Specialist\",
    \"role\": \"seo\",
    \"systemPrompt\": \"You optimize content for search engines. Identify keywords, improve meta descriptions, suggest headings.\",
    \"modelConfigId\": \"$MODEL_CONFIG_ID\"
  }" | python3 -m json.tool
```

### List all anchors for a project
```bash
curl -s "$BASE/anchors?projectId=$PROJECT_ID" \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
```

**Talking point:** Each anchor is a specialized AI worker with its own model, persona, and system prompt. The same project can mix GPT-4o, Claude, Llama — or all free models via Groq/OpenRouter.

---

## 6. The Main Event — Start a Session

This fires the full Legend → BullMQ → Anchor → SSE pipeline.

### Open the SSE stream first (in a separate terminal)
```bash
curl -s -N "$BASE/session/SESSION_ID/stream" \
  -H "Authorization: Bearer $TOKEN"
# (fill in SESSION_ID after creating the session)
```

### Start the session
```bash
curl -s -X POST $BASE/session/start \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"projectId\": \"$PROJECT_ID\",
    \"userInput\": \"Write a comprehensive blog post about the impact of AI on climate change research. Include recent data, make it SEO-optimized, and target a general audience.\"
  }" | python3 -m json.tool
```

**Response:**
```json
{ "sessionId": "uuid" }
```

### Watch the SSE stream

In the other terminal (replace SESSION_ID), you'll see events arriving in real time:

```
data: {"type":"assumption","text":"Assuming 800-1200 word count, general audience, English language"}

data: {"type":"plan","tasks":[
  {"id":"task-research","title":"Research AI & Climate Data","anchor_role":"researcher","priority":1},
  {"id":"task-write","title":"Draft Blog Post","anchor_role":"writer","priority":2,"depends_on":["task-research"]},
  {"id":"task-seo","title":"SEO Optimization","anchor_role":"seo","priority":2}
]}

data: {"type":"token","anchorId":"uuid","token":"Climate"}
data: {"type":"token","anchorId":"uuid","token":" change"}
data: {"type":"token","anchorId":"uuid","token":" research"}
...
data: {"type":"done","anchorId":"uuid","output":"Climate change research has been..."}
...
data: {"type":"merged","output":"# AI's Role in Climate Change Research\n\n..."}
```

**What this demonstrates:**
1. **Legend decomposed the task** into parallel subtasks automatically
2. **Agents worked in parallel** — Researcher and SEO ran simultaneously
3. **Real-time token streaming** — every token appears as it's generated
4. **Automatic merging** — Legend combined all outputs into a unified result
5. **No hardcoded models** — all running free via Groq (`qwen3.8-27b`)

---

## 7. Context Injection (Power Feature)

While a session is running, inject a message directly into a specific anchor:

```bash
ANCHOR_ID="paste_anchor_id_here"

curl -s -X POST "$BASE/anchors/$ANCHOR_ID/inject?sessionId=$SESSION_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"content":"Focus specifically on carbon capture technologies and include 2024 statistics."}'
```

**Talking point:** this is a differentiator no other orchestration tool exposes. You can steer a running agent mid-task without stopping the session. The injection is queued if the anchor is mid-LLM call and applied before its next exchange.

---

## 8. Security Demo

### Rate limiting (brute force protection)
```bash
# Try 11 login attempts in quick succession
for i in {1..11}; do
  curl -s -X POST $BASE/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"demo@apex.ai","password":"wrongpassword"}' \
    | python3 -c "import sys,json; d=json.load(sys.stdin); print(f'Attempt {$i}:', d.get('error','OK'))"
done
```

On attempt 11 you get:
```json
{ "message": "Rate limit exceeded, retry in 5 minutes" }
```

### API key never exposed
```bash
# GET model-configs — key is never returned
curl -s $BASE/model-configs \
  -H "Authorization: Bearer $TOKEN" | python3 -m json.tool
# Note: no apiKey field, only hasApiKey: true
```

---

## What You Can Show — Summary

| Demo moment | What it proves |
|---|---|
| `/health` → all green | Real infrastructure, not a mockup |
| Register → login → JWT | Production auth, not hardcoded |
| 401 on no token | Every route is protected |
| 404 on other user's project | Authorization (not just authentication) |
| Model config → `hasApiKey: true` | AES-256 encryption, keys never exposed |
| `POST /session/start` → SSE stream | Full pipeline live |
| SSE `plan` event | Legend decomposed task in real time |
| SSE `token` events | Parallel agents streaming simultaneously |
| SSE `merged` event | Legend synthesized a final result |
| Context injection | Steer a running agent mid-session |
| Rate limit on login | Brute-force protection |
| DB + Redis health checks | Real dependency monitoring |

---

## Limitations to Acknowledge

- No frontend yet (Aman & Pratik are on it)
- Free models (Groq/OpenRouter) are capable but not GPT-4o quality
- No file output support yet (text only in V1)
- Email verification and password reset not implemented yet
