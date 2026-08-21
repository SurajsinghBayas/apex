# Apex — Multi-Agent Harness Platform

## The Core Idea

Apex is a multi-agent orchestration harness where anyone — technical or not — can spin up a fleet of AI agents, each backed by any model (OpenAI, Anthropic, local via Ollama, OpenRouter, custom API key, etc.), and run complex tasks in parallel.

The system has two roles:

- **Legend** — the orchestrator model. Interprets the user's request, breaks it into subtasks, and assigns work to anchors. Acts as the "manager brain."
- **Anchors** — worker agents. Each has its own model, persona, system prompt, and memory context. They execute tasks assigned by the Legend. Users can also message any anchor directly and inject/modify their context mid-session.

Because anchors work in parallel, a task that would take one model 10 minutes sequentially can be done across 5 anchors in ~2 minutes.

---

## Honest Assessment

**What's strong:**
- The Legend/Anchor model is intuitive — it maps directly to how real teams work (manager + specialists)
- Model-agnostic design is a real differentiator; most platforms lock you in
- Direct context injection into anchors is a power feature that most orchestrators don't expose
- Non-technical accessibility is a genuine market gap — most multi-agent tools require Python

**What needs sharpening:**
- "Legend assigns work" is vague — the hard part is *how* Legend decides what to split and how much context to share per anchor
- Parallel anchors create a results-merging problem: Legend needs to reconcile outputs from N agents coherently
- Context modification mid-session is powerful but also the highest risk feature (bad inputs → bad outputs with no audit trail)

---

## What Can Be Added

### Near-term (V1 scope)
- **Agent templates/library** — pre-built anchor roles (Researcher, Coder, Writer, Critic, Summarizer) so users don't start from zero
- **Task graph visualizer** — show the dependency tree Legend created in real time, which anchor is doing what
- **Replay & audit log** — every message between Legend and anchors stored and replayable
- **Result merge strategies** — Legend can merge via vote (majority), synthesis (combine), or cascade (chain outputs)
- **Pause/resume** — stop a running orchestration, inspect anchor state, then continue

### Medium-term (V2)
- **Anchor memory persistence** — anchors remember past sessions (per-project vector store)
- **Tool use per anchor** — anchors can call tools (web search, code execution, file read/write, APIs)
- **Human-in-the-loop nodes** — flag a point in the workflow where a human must approve before continuing
- **Anchor personas marketplace** — community-shared anchor configs (like a plugin store)
- **Cost tracking** — real-time token cost per anchor, per session, per project

### Power features (V3+)
- **Recursive orchestration** — an anchor can itself become a Legend for a sub-swarm
- **Scheduled/triggered runs** — "every morning, Legend runs a briefing using these 3 anchors"
- **Multi-modal anchors** — anchors that handle images, code execution, voice
- **SLA-aware routing** — Legend picks the cheapest anchor that can do the job within quality threshold
- **Diff-based context updates** — instead of rewriting anchor context, send minimal diffs

---

## Feasibility

**Technical feasibility: High.**
All the primitives exist — LLM APIs, streaming, tool use, context windows, local inference. The engineering challenge is in orchestration reliability (Legend making good split decisions) and UX (making this feel simple for non-technical users). Nothing here requires novel research.

**Product feasibility: Medium-High.**
The hard part is the Legend's task decomposition quality. A bad Legend split creates garbage anchor work and confused results. This needs careful prompt engineering + possibly fine-tuning Legend for coordination tasks. The non-technical UX layer requires significant design investment.

**Risk areas:**
- Legend prompt quality — this is the single biggest leverage point and the hardest to get right
- Anchor result merging — N outputs → 1 coherent response is an unsolved UX problem
- Non-technical users will struggle if any anchor fails mid-task without clear recovery paths
- Local model quality — Ollama models are weaker; anchors backed by them may drag overall quality

---

## Applications

| Domain | Use Case |
|--------|----------|
| Content | Legend splits "write a product blog post" → Researcher anchor + Writer anchor + Editor anchor, all in parallel |
| Software | Legend splits "build me a REST API" → Architect anchor, Backend anchor, Test-writer anchor |
| Research | Legend splits a thesis question → Literature anchor, Data anchor, Synthesis anchor |
| Customer ops | Each anchor handles a different support ticket category simultaneously |
| Data analysis | Legend routes different dataset slices to parallel analyst anchors |
| Legal/Finance | Legend fans out document review to N anchors, each reviewing a section |
| Personal productivity | Morning briefing: News anchor + Calendar anchor + Email anchor → Legend summarizes |
| Education | Tutor anchor + Explainer anchor + Quiz anchor working together on a topic |

---

## Competition

| Tool | What they do | Gap Apex fills |
|------|-------------|----------------|
| **CrewAI** | Multi-agent framework (Python) | Code-only, no UI, technical users only |
| **AutoGen (Microsoft)** | Multi-agent conversations (Python) | Code-only, complex setup, no non-technical layer |
| **LangGraph** | Graph-based agent orchestration | Developer-only, no model-agnostic UI |
| **Dify** | LLM app builder with agent flows | Flow-based, limited parallel orchestration, no Legend/Anchor model |
| **Flowise** | Visual LLM chain builder | Node-based, not designed for parallel agent fleets |
| **OpenAI Assistants** | OpenAI-only agents | Locked to OpenAI, no custom model support |
| **Claude Code** | Coding agent (single agent) | Single agent, coding-focused only |
| **AgentGPT / SuperAGI** | Autonomous agent UIs | Single-agent focus, limited parallelism, abandoned/slow |

**The whitespace:** No existing tool combines (a) model-agnostic backing, (b) a Legend/orchestrator that dynamically routes, (c) direct anchor context manipulation, and (d) a UI accessible to non-technical users — all in one product.

---

## Our Differentiators

1. **Model-agnostic by design** — use GPT-4o as Legend, Mistral as cheap anchors, a local Llama for sensitive tasks. No vendor lock-in.
2. **Legend/Anchor mental model** — more intuitive than "nodes and edges." Users think in teams, not graphs.
3. **Direct anchor messaging** — power users can bypass Legend and talk to any anchor directly, like messaging a specific team member.
4. **Live context injection** — modify any anchor's context mid-run without stopping the session. No other tool exposes this.
5. **Non-technical first** — the UI abstracts all of this behind natural language. "I want 3 agents to research this topic" is all a user needs to say.
6. **Cost-aware routing** — Legend can be instructed to minimize cost, maximize speed, or maximize quality, and will route accordingly.

---

## Tech Stack

### Backend
- **Runtime**: Node.js (TypeScript) or Python (FastAPI) — Node preferred for streaming latency
- **Agent orchestration**: Custom Legend engine (prompt-based task planner) — do not use LangChain, own the core
- **LLM routing**: Direct SDK calls per provider (Anthropic SDK, OpenAI SDK) + OpenRouter for unified fallback
- **Local models**: Ollama HTTP API
- **Streaming**: Server-Sent Events (SSE) for real-time anchor output to UI
- **Session state**: Redis (anchor context, task state, in-flight jobs)
- **Persistence**: PostgreSQL (users, projects, anchor configs, audit logs)
- **Queue**: BullMQ (job queue for anchor tasks, retry logic)
- **Vector store**: pgvector or Qdrant (anchor long-term memory)

### Frontend
- **Framework**: Next.js (App Router) + TypeScript
- **UI components**: shadcn/ui + Tailwind CSS
- **Agent dashboard**: React Flow (task graph visualization)
- **Real-time**: SSE consumer for live streaming anchor outputs
- **State**: Zustand (client-side session state)
- **Auth**: Clerk or NextAuth.js

### Infrastructure
- **Containerization**: Docker + Docker Compose (local), Kubernetes (prod)
- **Hosting**: Railway or Render (V1), AWS/GCP (scale)
- **Secrets**: Environment-based API key storage (no plaintext), encrypted at rest

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          APEX PLATFORM                              │
│                                                                     │
│  ┌─────────────┐    User request / natural language                 │
│  │   USER UI   │──────────────────────────────────────┐            │
│  │  (Next.js)  │◄─── streaming output ───────────────┐│            │
│  └─────────────┘                                      ││            │
│         │                                             ││            │
│         ▼                                             ││            │
│  ┌─────────────────────────────────────────────────┐ ││            │
│  │               LEGEND ENGINE                     │ ││            │
│  │                                                 │ ││            │
│  │  ┌──────────┐   Task Plan    ┌───────────────┐  │ ││            │
│  │  │  Planner │──────────────► │ Task Splitter │  │ ││            │
│  │  │ (model)  │                └───────┬───────┘  │ ││            │
│  │  └──────────┘                        │           │ ││            │
│  │                              [Task Graph]         │ ││            │
│  │                          ┌───────┴────────┐      │ ││            │
│  │                      Job Queue (BullMQ)    │      │ ││            │
│  └──────────────────────────┬───────┬────────┘──────┘ │            │
│                             │       │       │           │            │
│         ┌───────────────────┘       │       └─────────────────────┐ │
│         ▼                           ▼                             ▼ │
│  ┌─────────────┐          ┌─────────────┐              ┌──────────┐ │
│  │  ANCHOR A   │          │  ANCHOR B   │              │ ANCHOR C │ │
│  │ [Researcher]│          │  [Writer]   │              │ [Critic] │ │
│  │             │          │             │              │          │ │
│  │ model: GPT4 │          │ model: Opus │              │ Ollama / │ │
│  │             │          │             │              │ local    │ │
│  │ [context]   │          │ [context]   │              │ [context]│ │
│  └──────┬──────┘          └──────┬──────┘              └────┬─────┘ │
│         │                        │                           │       │
│         │◄── user can msg ───────┤◄── user can msg ─────────┤       │
│         │    + inject ctx        │    + inject ctx           │       │
│         │                        │                           │       │
│  ┌──────┴────────────────────────┴───────────────────────────┴────┐  │
│  │                    MODEL ROUTER LAYER                          │  │
│  │                                                                │  │
│  │  ┌──────────┐  ┌────────────┐  ┌─────────┐  ┌─────────────┐  │  │
│  │  │ Anthropic│  │  OpenAI    │  │Ollama   │  │ OpenRouter  │  │  │
│  │  │   SDK    │  │   SDK      │  │HTTP API │  │  (unified)  │  │  │
│  │  └──────────┘  └────────────┘  └─────────┘  └─────────────┘  │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  ┌────────────────┐   ┌──────────────┐   ┌──────────────────────┐   │
│  │  PostgreSQL    │   │    Redis     │   │  Vector Store        │   │
│  │  (users,       │   │  (session    │   │  (anchor memory,     │   │
│  │   projects,    │   │   state,     │   │   pgvector/Qdrant)   │   │
│  │   audit log)   │   │   context)   │   │                      │   │
│  └────────────────┘   └──────────────┘   └──────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## How to Build — Phased Roadmap

### Phase 1 — Core (4–6 weeks, 1–2 devs)
- [ ] Basic backend: session management, Legend + 1 anchor, SSE streaming
- [ ] Model router: OpenAI + Anthropic + Ollama support
- [ ] Legend prompt: task decomposition into subtasks → assign to anchors
- [ ] Simple UI: create agents, see outputs, configure model/key per anchor
- [ ] Anchor direct messaging from UI

**Milestone:** Demo where Legend splits "write a report on X" into 3 parallel anchors

### Phase 2 — Platform (4–6 weeks)
- [ ] User auth, projects, saved agent configs
- [ ] Agent template library (pre-built anchor roles)
- [ ] Task graph visualizer (React Flow)
- [ ] Audit log / replay
- [ ] Result merge strategies in Legend
- [ ] BullMQ job queue, retry, error handling

**Milestone:** Non-technical user can onboard in < 5 minutes and complete a real task

### Phase 3 — Scale (4–8 weeks)
- [ ] Anchor memory (vector store)
- [ ] Tool use per anchor (web search, code exec, file I/O)
- [ ] Cost tracking per session
- [ ] Human-in-the-loop approval nodes
- [ ] Anchor marketplace / sharing

**Milestone:** End-to-end research + write + review workflow with cost dashboard

### Total estimate: 12–20 weeks solo, 6–10 weeks with 2 devs moving fast

---

## What Would Make This Win

1. **The Legend prompt is everything** — invest disproportionately here. A great Legend that splits tasks well is the entire product moat.
2. **Onboarding to first "wow" in < 3 minutes** — the non-technical pitch lives or dies here.
3. **Transparency** — users need to see what Legend decided and why. Black-box orchestration is terrifying.
4. **Open-source the core** — build trust, get contributors, anchors marketplace becomes community-driven.
5. **Pricing around agents, not tokens** — non-technical users don't understand tokens. "5 anchors included, $X/month for more" is intuitive.
