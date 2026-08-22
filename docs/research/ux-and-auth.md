# UX, Design System & Auth — Research Document

**Issue:** #16 — UI/UX Design Patterns for AI Agent Dashboards
**Owner:** Aman Rahangdale (@AmanRahangdale2005)
**Team:** Suraj Bayas, Pratik Amane, Aman Rahangdale, Tarang Shah
**Status:** Complete — v1.0
**Date:** 2026-08-22

> **Context:** This document covers how Apex should look, feel, and authenticate users. It is informed by competitor product research (Dify, Flowise, LangSmith), shadcn/ui component analysis, auth library evaluation, and onboarding UX principles. Read [`frontend-realtime.md`](./frontend-realtime.md) for the real-time streaming layer that sits beneath this UI.

---

## Table of Contents

1. [AI Dashboard UX Patterns — Competitor Analysis](#1-ai-dashboard-ux-patterns--competitor-analysis)
2. [shadcn/ui Deep Dive — Component Plan for Apex](#2-shadcnui-deep-dive--component-plan-for-apex)
3. [Auth Library Comparison & Recommendation](#3-auth-library-comparison--recommendation)
4. [Onboarding Flow Design](#4-onboarding-flow-design)
5. [Decision Summary](#5-decision-summary)
6. [Open Questions](#6-open-questions)

---

## 1. AI Dashboard UX Patterns — Competitor Analysis

### 1.1 Dify (dify.ai)

**Category:** Full AI workflow platform (workflows, RAG, agents, API deployment)

**What they do well:**
- **Visual execution paths** — Canvas-based node system where every LLM call, tool use, and RAG retrieval is a visible node. Users can trace the entire data flow without reading logs.
- **Progressive disclosure on the canvas** — A relationships panel highlights connected nodes while fading unrelated ones. Prevents cognitive overload in large graphs (50+ nodes).
- **Unified environment** — Prompt IDE, RAG pipeline config, and orchestration live in one sidebar. Zero context switching for a developer building a production agent.
- **Native observability** — Langfuse integration built in. Token usage, latency, and execution logs visible within the dashboard without a third-party tab.
- **`Cmd+K` quick search** — Navigate to any app, knowledge base, or workflow node instantly. Power-user first.

**Their biggest weakness:**
- Designed for developers, not end users. Non-technical people cannot configure agents without training.
- Workflow canvas becomes overwhelming for complex graphs. No smart clustering or grouping.
- Output display is simple text blocks — no token-by-token streaming feel in the main dashboard.

**What Apex does differently / better:**
- Apex splits the "builder" concern (Legend config) from the "execution" concern (live AnchorCards). Users don't see the workflow builder at all during a run.
- Token-by-token streaming with live card updates (the cursor-blink experience) is Apex's core differentiator vs. Dify's block output.
- Apex's Legend → N Anchors mental model is dramatically simpler than Dify's arbitrary graph.

**Key UX patterns to borrow:**
1. **Node status badges** — Color-coded status (idle/running/done/error) per node. We use this on `AnchorCard` and `AnchorNode` in React Flow.
2. **Side panel for configuration** — Keep the main canvas clean; push all config into a collapsible side panel.
3. **Relationships highlight** — When a user clicks an AnchorCard, highlight its edge in the React Flow graph.

---

### 1.2 Flowise (flowiseai.com)

> **⚠️ Important:** Flowise is **sunsetting** as of 2026 (acquired by Workday). Their cloud is closing. The self-hosted open-source repo remains but is no longer actively developed for commercial use.

**Category:** Visual drag-and-drop LLM orchestration builder (node-based)

**What they did well:**
- Drag-and-drop node builder that made LangChain concepts accessible to non-developers.
- Each "node" maps to an LLM, tool, vector store, or chain. Connections between nodes define data flow.
- Low barrier to entry — you can build a RAG chatbot in minutes.
- Output preview panel next to the builder — immediate feedback loop.

**Their biggest weakness:**
- No parallel execution — chains are sequential by design.
- Canvas gets messy quickly. No auto-layout; users manually drag nodes.
- No real-time streaming output panel. You submit and wait.
- Visual complexity explodes once you add more than 10 nodes.
- Designed for building, not running at scale.

**What Apex does differently / better:**
- Apex is explicitly parallel-first (N Anchors run concurrently via BullMQ).
- Auto-layout via dagre (see `frontend-realtime.md` §1.5) vs. Flowise's manual placement.
- Apex's execution UI (AnchorCard grid with live tokens) is a dedicated read-optimized view — Flowise mixed builder and runner.

**Key UX patterns to borrow:**
1. **Instant output preview** — As soon as a Legend run starts, surface AnchorCards. Don't wait for all agents to complete.
2. **Node type color-coding** — Different colors for different anchor personas (e.g., researcher = blue, writer = purple). Dify does this; Flowise did too.

---

### 1.3 LangSmith

**Category:** LLM observability, tracing, and evaluation platform

**What they do well:**
- **Deep trace visualization** — Every nested LLM call, tool execution, and step has a dedicated trace entry with inputs, outputs, latency, and token count.
- **Real-time streaming trace capture** — When using `graph.stream()`, LangSmith captures each node's execution as it runs, not after the run completes.
- **LangSmith Engine** — Autonomous component that clusters recurring failures and proposes fixes. Turns observability into actionability.
- **Side-by-side comparison** — Compare two agent runs with different prompts/models. Essential for iteration.
- **Time-to-first-byte tracking** — Latency visible per node. Users know which agent is the bottleneck.

**Their biggest weakness:**
- Purely a developer/ops tool. No UI for end users.
- Requires LangChain/LangGraph to get the most value. Works with other frameworks but integration is manual.
- Focused on post-hoc debugging, not live real-time UX for end users.

**What Apex does differently / better:**
- Apex's SSE streaming gives users a live, real-time feel during execution. LangSmith shows traces after-the-fact.
- Apex is for end users running tasks, not developers debugging agent chains.

**Key UX patterns to borrow:**
1. **Per-agent latency display** — Show time elapsed per AnchorCard. "Agent 2 responded in 3.2s" feels professional.
2. **Token counter per agent** — LangSmith tracks tokens per step. Our `tokenCount` field in `anchorStore` mirrors this. Surface it on AnchorCard.
3. **Error detail panel** — When an anchor fails, show the error message in a collapsible panel, not just a red badge.

---

### 1.4 Top 3 UX Patterns Apex Must Implement (synthesized)

| # | Pattern | Source | Implementation |
|---|---------|--------|----------------|
| 1 | **Status badges with color semantics** | Dify, LangSmith | `idle=gray`, `running=amber (pulse)`, `done=green`, `error=red` on all AnchorCards and React Flow nodes |
| 2 | **Token-by-token streaming with cursor** | Apex differentiator (gap in all competitors) | `cursor-blink` animation on running AnchorCards; token counter displayed live |
| 3 | **Progressive disclosure of agent detail** | Dify, LangSmith | Default: card view shows name + status + preview. Expand: shows full output, token count, latency, error detail |

---

## 2. shadcn/ui Deep Dive — Component Plan for Apex

### 2.1 Why shadcn/ui

shadcn/ui is not a component library — it is a **component distribution system**. Code is copied into your project, not imported from `node_modules`. This means:
- Full ownership — you modify components without forking a library.
- No version mismatch breakage.
- CSS variables for theming — change your entire palette in one file.
- TypeScript-first with Radix UI accessibility primitives underneath.

For Apex's dark-mode-first, dense dashboard, shadcn/ui is the correct choice. Alternatives like Mantine or Chakra introduce unnecessary abstraction; raw HTML/CSS lacks accessible primitives for dropdowns and modals.

### 2.2 Installation

```bash
npx shadcn@latest init
# Choose: TypeScript, Next.js App Router, dark mode, CSS variables
```

### 2.3 Component Inventory for Apex

| Component | shadcn Name | Used For | Priority |
|-----------|-------------|----------|----------|
| `Button` | `button` | Run Legend, Add Anchor, Toggle view | P0 |
| `Badge` | `badge` | Status badges (idle/running/done/error) | P0 |
| `Card` | `card` | AnchorCard container | P0 |
| `Input` | `input` | Legend prompt input | P0 |
| `Textarea` | `textarea` | System prompt editor in Anchor config | P0 |
| `Select` | `select` | Model selector (gpt-4o, claude-3.5, etc.) | P0 |
| `Dialog` | `dialog` | Add/Edit/Delete Anchor modal | P0 |
| `Sheet` | `sheet` | Mobile sidebar, config side panel | P1 |
| `Tooltip` | `tooltip` | Explain status codes, show full anchor name | P1 |
| `Separator` | `separator` | Section dividers in sidebar | P1 |
| `ScrollArea` | `scroll-area` | Scrollable AnchorCard output body | P1 |
| `Skeleton` | `skeleton` | Loading states before first SSE event | P1 |
| `Alert` | `alert` | Warning events from backend | P1 |
| `Tabs` | `tabs` | Toggle between Graph View / Card View | P2 |
| `Avatar` | `avatar` | Agent persona icon in AnchorCard header | P2 |
| `DropdownMenu` | `dropdown-menu` | Anchor card context menu (edit/delete/pin) | P2 |
| `Switch` | `switch` | Theme toggle dark/light | P2 |
| `Progress` | `progress` | Optional: estimated completion bar | P3 |
| `Command` | `command` | Cmd+K search (like Dify) for power users | P3 |

### 2.4 Theming Strategy

```css
/* globals.css — Apex design tokens */
:root {
  --background: 222 47% 7%;       /* near-black */
  --foreground: 210 40% 95%;      /* near-white */
  --primary: 261 80% 60%;         /* Apex purple */
  --primary-foreground: 0 0% 100%;
  --muted: 217 33% 15%;           /* subtle card bg */
  --muted-foreground: 215 20% 55%;
  --border: 217 33% 18%;
  --ring: 261 80% 60%;

  /* Status semantic tokens */
  --status-idle: 220 14% 45%;     /* gray */
  --status-running: 38 92% 55%;   /* amber */
  --status-done: 142 70% 45%;     /* green */
  --status-error: 0 84% 60%;      /* red */
}
```

> **Rule:** Always use semantic tokens (e.g., `bg-primary`, `text-muted-foreground`) in component styles. Never hardcode hex values in component JSX. This ensures dark mode and theme changes work globally.

### 2.5 Extending Components: StatusBadge Example

```tsx
// components/ui/StatusBadge.tsx
import { Badge } from '@/components/ui/badge';
import { cva } from 'class-variance-authority';

const statusVariants = cva('', {
  variants: {
    status: {
      idle:     'bg-[hsl(var(--status-idle))] text-white',
      running:  'bg-[hsl(var(--status-running))] text-black animate-pulse',
      done:     'bg-[hsl(var(--status-done))] text-white',
      error:    'bg-[hsl(var(--status-error))] text-white',
    },
  },
});

export function StatusBadge({ status }) {
  return (
    <Badge className={statusVariants({ status })}>
      {status.toUpperCase()}
    </Badge>
  );
}
```

---

## 3. Auth Library Comparison & Recommendation

### 3.1 Options Evaluated

| Library | Type | Pricing | Data Ownership | Setup | Verdict |
|---------|------|---------|----------------|-------|---------|
| **Clerk** | Hosted SaaS | Free ≤50K MAU; paid beyond | Managed by Clerk | Very fast | **Recommended for V1** |
| **Auth.js (NextAuth v5)** | Self-hosted OSS | Free | Yours | Moderate | Maintenance-only as of 2025 |
| **Better Auth** | Self-hosted OSS | Free | Yours | Moderate | Best OSS option for V2 |
| **Supabase Auth** | Hosted (optional) | Free tier; paid | Yours (Supabase DB) | Fast if using Supabase | Skip — adds Supabase dependency |

### 3.2 Detailed Analysis

#### Clerk

**Pros:**
- Pre-built `<SignIn>`, `<SignUp>`, `<UserButton>` components. UI is production-quality out of the box — consistent with Apex's dark theme (Clerk supports custom appearance).
- Managed session rotation, CSRF protection, and JWT handling — zero security footguns for the team.
- Organization / team support built in — useful if Apex adds multi-team workspaces in V2.
- Next.js App Router integration is first-class (`auth()` in server components, `useAuth()` in client).
- **50,000 MAU free** — Apex V1 will not approach this limit.

**Cons:**
- Vendor lock-in. If Clerk changes pricing, migration is painful.
- User data lives on Clerk's servers — potential compliance issue for enterprise customers in V2.
- Costs scale at $0.02/MAU beyond 50K. At 100K MAU: ~$1,000/month just for auth.

#### Auth.js / NextAuth.js

**Pros:**
- Full data ownership — users stored in your own DB (Prisma compatible).
- Completely free at any scale.
- Framework-agnostic.

**Cons:**
- Entered **maintenance-only mode** in September 2025. No new features.
- No built-in UI — you build every auth screen (login, signup, password reset, email verify).
- Session revalidation bugs have historically existed; requires careful implementation in server actions.

#### Better Auth (new recommendation for V2 OSS path)

- Modern TypeScript-first replacement for Auth.js.
- Self-hosted, RBAC, passkeys, organizations — all built in.
- Active development as of 2026.
- **Recommended migration target if moving off Clerk in V2.**

### 3.3 Recommendation

**V1: Use Clerk.**

Rationale:
1. Apex V1 team is small (4 people). Auth should not be a development concern in V1 — use a managed solution.
2. 50K MAU free tier is sufficient for beta and early growth.
3. Clerk's Next.js App Router integration (`auth()` in Server Components) is seamless with our route structure (see `frontend-realtime.md` §4.2).
4. Built-in `<UserButton>` fits our sidebar nav without additional UI work.

**V2: Evaluate Better Auth** when Apex needs self-hosting for enterprise compliance or exceeds Clerk's free tier in a way that makes $1K+/month auth costs unreasonable.

### 3.4 Clerk Integration Points in Apex

```tsx
// middleware.ts — protect all dashboard routes
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
const isPublicRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)']);
export default clerkMiddleware((auth, req) => {
  if (!isPublicRoute(req)) auth().protect();
});

// app/dashboard/layout.tsx (Server Component)
import { auth } from '@clerk/nextjs/server';
export default async function DashboardLayout({ children }) {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');
  return <div>{children}</div>;
}
```

---

## 4. Onboarding Flow Design

### 4.1 Goal

> A first-time user should reach their **"wow moment"** — watching multiple AI agents work in parallel on their task — in under **3 minutes**.

The wow moment in Apex is: *you typed a prompt, and now 3 AI agents are simultaneously streaming responses, each with a different perspective. No waiting. Real-time. Parallel.*

### 4.2 Core Principle: Show Before You Ask

Competitors (Dify, Flowise) front-load configuration. Users must build a workflow before seeing any output. This is wrong for Apex.

Apex flips this: **preload sensible defaults**. First-time user sees a working Legend with 3 pre-configured Anchors and just needs to type a prompt.

### 4.3 Onboarding Flow

```
Step 1: Landing Page
├── Hero: "Run multiple AI agents in parallel, in seconds"
├── CTA: "Try it free" → Clerk sign-up
└── Demo video (15s autoplay, no sound): show AnchorCards streaming

Step 2: Sign Up (Clerk-handled)
└── Name, email, password OR Google OAuth

Step 3: Dashboard — First Visit
├── Pre-seeded Legend with 3 default Anchors:
│   ├── Anchor 1: "Researcher" — GPT-4o, "Research this topic thoroughly"
│   ├── Anchor 2: "Devil's Advocate" — Claude 3.5, "Challenge assumptions"
│   └── Anchor 3: "Summarizer" — Gemini 1.5 Pro, "Summarize key insights"
├── Floating tooltip: "Type your question below and hit Run ↓"
└── Input box is focused and pulsing

Step 4: User Types First Prompt → Hits Run
├── AnchorCards animate in (stagger 150ms each)
├── Status badges flip to "RUNNING" (amber pulse)
├── Tokens start streaming instantly (no waiting)
└── Subtle confetti or glow effect on first successful run ✨

Step 5: Run Completes
├── All cards show "DONE" (green)
├── Merged output panel slides in from bottom
└── Tooltip: "Add more agents → Customize prompts → Save as template"
```

### 4.4 Progressive Disclosure Layers

| Layer | What's Visible | When |
|-------|----------------|------|
| **L1: First run** | Prompt box, 3 pre-seeded AnchorCards, Run button | Always — new user |
| **L2: Post-run** | Merged output, export button, "Edit Anchors" hint | After first successful run |
| **L3: Advanced** | Add anchor, change model, custom system prompt, view mode toggle | User clicks "Customize" |
| **L4: Power** | React Flow graph view, token counts, latency, session history | User enables in settings |

### 4.5 Empty State Design

Never show a blank dashboard. Empty states for each context:

| Context | Empty State Message |
|---------|---------------------|
| No anchors | "Add your first AI agent to get started →" + CTA button |
| No sessions | "Run your first Legend task — type anything below" |
| Anchor errors all | "All agents hit an error. Check your API keys in Settings." |
| Waiting for plan | Skeleton pulsing cards + "Legend is planning your task…" |

### 4.6 Onboarding Anti-Patterns to Avoid

- ❌ **Feature tours** (Shepherd.js tooltips over every button) — users skip them
- ❌ **"Watch this 5-minute video"** — too much friction
- ❌ **Blank canvas on first login** — Flowise made this mistake
- ❌ **Requiring API key setup before first run** — use Apex's own keys for the first demo run, then ask users to bring their own

---

## 5. Decision Summary

| Decision | Chosen | Rejected | Rationale |
|----------|--------|----------|-----------|
| UI component library | `shadcn/ui` | Mantine, Chakra, raw CSS | Code ownership; Radix accessibility; CSS variable theming |
| Auth — V1 | Clerk | Auth.js, Better Auth, Supabase Auth | 50K MAU free; pre-built UI; App Router native; zero implementation risk |
| Auth — V2 target | Better Auth | Auth.js (maintenance-only) | Modern OSS replacement; self-hostable; RBAC built-in |
| Onboarding approach | Show-first, configure-later | Tutorial-first, blank canvas | Competitors show users fail with blank canvases; wow moment < 3 min |
| Status UX | Color-coded animated badges | Text-only status labels | Borrowed from Dify + LangSmith; instant at-a-glance legibility |
| Progressive disclosure | 4-layer reveal | Show all features upfront | Prevents cognitive overload; borrowed from Dify's relationships panel |
| Dark mode | CSS variables + `next-themes` | Hardcoded dark styles | Runtime toggle; FOUC prevention; shadcn/ui native pattern |

---

## 6. Open Questions

1. **Clerk appearance customization:** Clerk's pre-built components support a `appearance` prop for theming. Do we spend time making Clerk's sign-in page match Apex's dark purple theme, or accept default Clerk UI for V1?

2. **First-run Anchor API keys:** Should Apex provide free credits for the first 3 demo runs to remove the "bring your own key" friction? This requires backend work (usage tracking, rate limiting). Worth it for conversion?

3. **AnchorCard expand behavior:** When a user clicks an AnchorCard to expand (L3 progressive disclosure), does it expand in-place (pushing other cards down) or open a side sheet? Side sheet feels cleaner for dense grids.

4. **Onboarding for returning users:** What happens on second login? Do we always show the pre-seeded default anchors, or remember the user's last session? Remembering is better UX but requires a "New Session" CTA to be prominent.

5. **shadcn/ui `Command` palette (Cmd+K):** Is this in V1 scope? It would allow power users to navigate fast (like Dify). Low implementation cost; high perceived quality.
