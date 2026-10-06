# Apex

**Multi-agent orchestration for everyone.** Spin up a Legend (orchestrator) and a fleet of Anchors (worker agents), each backed by any model — OpenAI, Anthropic, Ollama, OpenRouter, or any custom API — and run complex tasks in parallel.

---

## The Idea

Most AI tools give you one model doing one thing at a time. Apex gives you a team.

- **Legend** — the orchestrator. It breaks your request into subtasks and assigns work to Anchors. The manager brain.
- **Anchors** — worker agents. Each has its own model, persona, and context. They execute tasks in parallel and report back to Legend.

A task that takes one model 10 minutes can be done across 5 Anchors in ~2 minutes.

---

## Why Apex

| Tool | Gap Apex fills |
|------|----------------|
| CrewAI, AutoGen, LangGraph | Code-only, no UI, technical users only |
| Dify, Flowise | Limited parallelism, not model-agnostic |
| OpenAI Assistants | Locked to OpenAI |
| Claude Code, Cursor | Single-agent, coding-focused |

**The whitespace:** No existing tool combines model-agnostic backing, a Legend/orchestrator that dynamically routes, direct Anchor context manipulation, and a UI accessible to non-technical users — all in one product.

---

## Key Features

- **Model-agnostic** — use GPT-4o as Legend, Mistral as cheap Anchors, a local Llama for sensitive tasks. No vendor lock-in.
- **Legend/Anchor mental model** — maps to how real teams work (manager + specialists). More intuitive than nodes and graphs.
- **Direct Anchor messaging** — talk to any Anchor directly, bypassing Legend. Like messaging a specific team member.
- **Live context injection** — modify any Anchor's context mid-run without stopping the session.
- **Non-technical first** — "I want 3 agents to research this topic" is all you need to say.

---

## Running Locally

```bash
npm install
npm run dev
```

Requires Node.js 18+ and [Claude Code](https://claude.ai/code) installed (`npm install -g @anthropic-ai/claude-code`).

---

## Status

Prototype — core Legend + Anchor orchestration is working. Building towards V1.

**Team:** SurajsinghBayas and contributors  
**Built on:** Electron + Vite + React
