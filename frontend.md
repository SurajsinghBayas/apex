# Apex — Frontend Reference

**Owners:** Aman Rahangdale (@AmanRahangdale2005), Pratik Amane (@PratikAmane05)  
**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Zustand · Framer Motion · React Flow  
**Backend:** `http://localhost:3001` in dev

---

## 1. Design Philosophy

Apex has two types of users sitting in the same seat:

- **Non-technical** — a marketer, founder, or researcher. They want to describe a task in plain English and watch agents work. They don't know what a "system prompt" is and they shouldn't need to.
- **Technical** — a developer or AI engineer. They want to configure models, inspect token counts, inject context mid-run, and see the raw task graph.

The UI must serve both **without compromise**. The solution is **progressive disclosure** — the surface is simple, but depth is always one step away.

### What this is NOT

- Not another purple-gradient "AI tool" (no `from-purple-500 to-blue-600`)
- Not a developer tool that intimidates non-technical users
- Not a generic SaaS dashboard with stock sidebar components
- Not icon-heavy or animation-for-the-sake-of-it

### What it IS

- **Dense but not cluttered** — every pixel earns its place
- **Status is felt** — users understand what's happening without reading labels
- **Warm dark theme** — not cold blue-black, not hacker-green
- **Typography-driven** — hierarchy comes from type, not decoration
- **Unique** — looks like it was designed for this product, not assembled from a template

---

## 2. Design Tokens

### Color System

```typescript
// tailwind.config.ts — extend these, don't override defaults entirely
colors: {
  // Backgrounds
  bg: {
    base:    '#0A0A0B',   // page background
    surface: '#111113',   // card / panel backgrounds
    raised:  '#1A1A1F',   // elevated elements (modals, dropdowns)
    hover:   '#222228',   // hover states
  },
  // Borders
  border: {
    subtle: '#1E1E26',    // very subtle dividers
    base:   '#2A2A35',    // standard borders
    strong: '#3A3A48',    // emphasized borders
  },
  // Text
  text: {
    primary:   '#F0F0F2', // headings, important content
    secondary: '#8B8B9A', // supporting text, labels
    muted:     '#52525F', // placeholders, disabled states
    inverse:   '#0A0A0B', // text on light backgrounds
  },
  // Accent — amber, not blue or purple
  amber: {
    DEFAULT: '#F59E0B',
    hover:   '#D97706',
    subtle:  '#F59E0B1A', // 10% opacity for backgrounds
  },
  // Semantic
  success: '#10B981',
  error:   '#EF4444',
  warning: '#F59E0B',
  info:    '#3B82F6',
}
```

**Why amber?** It reads as active, decisive, warm — not "AI blue" or "productivity purple". It contrasts cleanly on dark backgrounds without feeling neon.

### Typography

```typescript
// globals.css or tailwind fontFamily
fontFamily: {
  sans:  ['Inter', 'system-ui', 'sans-serif'],
  display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
  mono:  ['JetBrains Mono', 'Fira Code', 'monospace'],
}
```

**Rules:**
- Headings (h1–h3): `font-display font-semibold`
- Body, labels, UI text: `font-sans`
- Agent output, code, prompts: `font-mono text-sm`
- Never use font-weight 400 for headings — minimum 600

### Spacing & Radius

```
Base unit: 4px (Tailwind default)
Card radius: rounded-xl (12px)
Button radius: rounded-lg (8px)
Input radius: rounded-md (6px)
Pill/badge radius: rounded-full
```

### Shadows

No `box-shadow` on dark backgrounds — use borders instead:
```css
/* Good */
border border-border-base

/* For elevation: slightly lighter background + border */
bg-bg-raised border border-border-strong
```

---

## 3. Folder Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (app)/
│   │   ├── layout.tsx           # app shell (sidebar + topbar)
│   │   ├── onboarding/page.tsx  # first-time setup wizard
│   │   ├── page.tsx             # projects home
│   │   ├── projects/[id]/
│   │   │   ├── page.tsx         # project overview
│   │   │   └── session/[id]/
│   │   │       └── page.tsx     # live session (main workspace)
│   │   └── settings/page.tsx    # model configs, account
│   └── layout.tsx               # root layout
├── components/
│   ├── ui/                      # shadcn base components (customized)
│   ├── onboarding/
│   │   ├── OnboardingWizard.tsx
│   │   ├── StepCreateProject.tsx
│   │   ├── StepAddAnchors.tsx
│   │   └── StepFirstRun.tsx
│   ├── session/
│   │   ├── SessionWorkspace.tsx  # root layout for session page
│   │   ├── LegendPanel.tsx       # left panel: input + task plan
│   │   ├── TaskPlanCard.tsx      # individual task in the plan
│   │   ├── AnchorGrid.tsx        # right panel: grid of anchor cards
│   │   ├── AnchorCard.tsx        # individual anchor with streaming output
│   │   ├── AnchorStatusDot.tsx   # animated status indicator
│   │   ├── ContextInjector.tsx   # inject message into running anchor
│   │   └── TaskGraphOverlay.tsx  # React Flow graph (optional view)
│   ├── anchors/
│   │   ├── AnchorConfigDrawer.tsx
│   │   ├── AnchorForm.tsx
│   │   └── AnchorTemplates.tsx
│   └── shared/
│       ├── PageHeader.tsx
│       ├── EmptyState.tsx
│       └── TokenBadge.tsx
├── store/
│   ├── sessionStore.ts
│   ├── anchorStore.ts
│   └── legendStore.ts
├── hooks/
│   ├── useSessionStream.ts    # SSE consumer — abstract this now, V2 WebSocket swap
│   ├── useSession.ts          # React Query session data
│   └── useAnchors.ts          # React Query anchor CRUD
├── lib/
│   ├── api.ts                 # typed fetch wrapper
│   └── utils.ts
└── types/
    └── index.ts               # shared TypeScript types
```

---

## 4. Screens & UX Flows

### 4.1 Onboarding Wizard

First-time users land here after registration. **Do not drop them into an empty dashboard.**

**3 steps, full-screen wizard with progress indicator:**

```
[1] Name your project  →  [2] Add your first agents  →  [3] Run a quick test
```

**Step 1 — Create Project**
- Large centered text input: `"What are you building?"`
- Sub-label (non-tech friendly): *"Give your workspace a name — you can always change it"*
- Optional description textarea
- Continue button activates once name is filled (3+ chars)
- No sidebar, no nav — full focus

**Step 2 — Add Anchors**
- Headline: *"Add your AI agents"*
- Sub-label: *"Each agent specializes in one thing. You'll need at least two."*
- Show **Template Cards** first — pre-built anchor types:
  ```
  [🔍 Researcher]  [✍️ Writer]  [🔧 Coder]  [🎯 Critic]  [📋 Summarizer]
  ```
  Click a template → it snaps into the "added" list on the right with a checkmark
- "Build custom" option below for technical users
- Each added anchor shows name + role + a one-line description in plain language

**Step 3 — First Run**
- Pre-filled example task in the input (relevant to the project name if possible)
- Big "Run it" button
- Animated preview showing what will happen: "Legend will plan → agents will work → you get results"
- This fires a real session and transitions directly into the session workspace

**Wizard design:**
- Background: `bg-bg-base`
- Content centered, max-width 560px
- Step transitions: slide right (forward) / slide left (back) with `framer-motion`
- Step indicator: 3 small dots at top, amber fill for completed/current
- No "skip" — wizard takes 90 seconds, it's worth it

---

### 4.2 Projects Home

After onboarding (or direct navigation). This is the "home" of the app.

**Layout:**
- Top: `PageHeader` with "New Project" button (amber, right-aligned)
- Below: grid of `ProjectCard` components (2 cols on desktop, 1 on mobile)

**ProjectCard:**
```
┌─────────────────────────────────┐
│ Apex Research               ··· │  ← name + 3-dot menu
│ 3 agents · Last run 2h ago      │  ← metadata, muted text
│                                 │
│ [Run] [Sessions]                │  ← actions on hover
└─────────────────────────────────┘
```
- Card background: `bg-bg-surface border border-border-base`
- Hover: border brightens to `border-border-strong`
- No image, no color header — just clean type
- "Run" button → opens session input inline or navigates to project → session

---

### 4.3 Session Workspace (Main Screen)

This is where Apex lives. **Design this like a command center, not a chat UI.**

```
┌──────────────────────────────────────────────────────────────────┐
│ TOPBAR: [← Projects]  Apex Research  [Session #14]  [Graph View] │
├───────────────────────┬──────────────────────────────────────────┤
│                       │                                          │
│   LEGEND PANEL        │   ANCHOR GRID                            │
│   (35% width)         │   (65% width)                            │
│                       │                                          │
│   [Task Input]        │   ┌──────────┐  ┌──────────┐            │
│                       │   │ Anchor A │  │ Anchor B │            │
│   ─────────────────── │   │ Running● │  │ Done ✓   │            │
│                       │   │          │  │          │            │
│   Task Plan:          │   │ output.. │  │ output   │            │
│   ┌──────────────┐    │   └──────────┘  └──────────┘            │
│   │ task-research│    │                                          │
│   │ task-write   │    │   ┌──────────┐                          │
│   │ task-seo     │    │   │ Anchor C │                          │
│   └──────────────┘    │   │ Pending  │                          │
│                       │   └──────────┘                          │
│   [Merged Output]     │                                          │
└───────────────────────┴──────────────────────────────────────────┘
```

**Legend Panel:**
- Input at top: multiline textarea, `cmd+enter` to submit
- Placeholder (non-tech): *"Describe what you want done..."*
- Placeholder (after first run): *"Ask a follow-up or start a new task"*
- Below input: task plan cards appear here once Legend responds
- Below plan: merged output (final result) appears at end of session
- Scrollable

**Task Plan Card:**
```
┌────────────────────────────────────┐
│ ● task-research                    │
│   Find recent climate data         │  ← description in plain English
│   → Researcher                     │  ← which anchor handles it
└────────────────────────────────────┘
```
Cards slide in from bottom one by one using `framer-motion` when the plan arrives via SSE.

**AnchorCard:**
```
┌──────────────────────────────────────────┐
│ ● Researcher          [inject context]   │
│ gpt-4o · openrouter                      │  ← subtle, muted
│ ──────────────────────────────────────── │
│ Climate change has accelerated since...▋ │  ← streaming output, cursor blink
│                                          │
└──────────────────────────────────────────┘
```
- Status dot: grey (idle) → pulsing blue (running) → green (done) → red (error)
- `▋` cursor blinks at end of streaming text only while running
- Output uses `font-mono text-sm text-text-primary leading-relaxed`
- "inject context" button: only visible on hover while anchor is running
- Card height: auto (grows with content), overflow hidden with expand button if > 300px

---

### 4.4 Anchor Configuration Drawer

Opens from the right side (not a modal — doesn't block the workspace).

**For non-technical users:**
```
Anchor name:        [Researcher              ]
What it does:       [Finds and summarizes information  ]
Model:              [Auto (recommended)  ▾]
```

**For technical users (expanded section):**
```
▸ Advanced
  Provider:         [openrouter  ▾]
  Model:            [meta-llama/llama-3.3-70b:free]
  System prompt:    [textarea                      ]
  Temperature:      0.7 ─────●──────── 2.0
  Max tokens:       [4096]
  API Key:          [••••••••••••••••  👁]
```

"Advanced" section is collapsed by default — non-tech users never see it unless they want to.

---

### 4.5 Task Graph Overlay

Triggered by "Graph View" button in the topbar. Renders as a full-screen overlay over the workspace.

Built with React Flow (`@xyflow/react`):
- Legend = root node (amber border, slightly larger)
- Each anchor = child node (border color = status color)
- Edges animate when tasks are dispatched (dashed → solid → completed)
- Close button top-right returns to workspace

This is a **power feature** — non-tech users may never open it.

---

### 4.6 Settings

Minimal page, two sections:

**Model Configs**
- Table of saved model configs (name, provider, model)
- "Add config" opens a form: provider, model, API key (masked input)
- API keys masked by default, reveal on click

**Account**
- Email, change password, danger zone (delete account)

---

## 5. State Management

Three Zustand stores:

```typescript
// store/sessionStore.ts
interface SessionStore {
  sessionId:    string | null;
  status:       SessionStatus;
  taskPlan:     TaskPlan[];
  mergedOutput: string | null;
  clarification: string | null;
  setSessionId: (id: string) => void;
  applySSEEvent: (event: SseEvent) => void;
  reset: () => void;
}

// store/anchorStore.ts
interface AnchorStore {
  anchors:        Record<string, AnchorState>;  // keyed by anchorId
  updateAnchor:   (anchorId: string, patch: Partial<AnchorState>) => void;
  appendToken:    (anchorId: string, token: string) => void;
  resetAnchors:   () => void;
}

interface AnchorState {
  id:       string;
  name:     string;
  role:     string;
  status:   'idle' | 'running' | 'done' | 'error';
  output:   string;
  error?:   string;
}

// store/legendStore.ts
interface LegendStore {
  input:       string;
  setInput:    (v: string) => void;
  isSubmitting: boolean;
}
```

**Rule:** All SSE events flow through `sessionStore.applySSEEvent()` and `anchorStore`. Never dispatch SSE events directly to component state — keep the stores as the single source of truth.

---

## 6. SSE Hook — `useSessionStream`

**Abstract this behind a hook from day one.** V2 will upgrade to WebSockets — the hook is the only thing that changes.

```typescript
// hooks/useSessionStream.ts
import { useEffect } from 'react';
import { useSessionStore } from '@/store/sessionStore';
import { useAnchorStore }  from '@/store/anchorStore';

export function useSessionStream(sessionId: string | null) {
  const applySSEEvent  = useSessionStore((s) => s.applySSEEvent);
  const appendToken    = useAnchorStore((s) => s.appendToken);
  const updateAnchor   = useAnchorStore((s) => s.updateAnchor);

  useEffect(() => {
    if (!sessionId) return;

    const source = new EventSource(`/api/session/${sessionId}/stream`);

    source.onmessage = (e) => {
      const event = JSON.parse(e.data);

      switch (event.type) {
        case 'plan':
          applySSEEvent(event);
          break;
        case 'token':
          appendToken(event.anchorId, event.token);
          updateAnchor(event.anchorId, { status: 'running' });
          break;
        case 'done':
          updateAnchor(event.anchorId, { status: 'done', output: event.output });
          break;
        case 'merged':
          applySSEEvent(event);
          break;
        case 'error':
          if (event.anchorId) updateAnchor(event.anchorId, { status: 'error', error: event.message });
          applySSEEvent(event);
          break;
        case 'clarify':
        case 'assumption':
        case 'warning':
          applySSEEvent(event);
          break;
      }
    };

    source.onerror = () => source.close();

    return () => source.close();
  }, [sessionId]);
}
```

---

## 7. Animations (Framer Motion)

**Use sparingly. Animate state transitions, not decoration.**

### Task plan cards sliding in
```typescript
// TaskPlanCard.tsx
<motion.div
  initial={{ opacity: 0, y: 12 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: index * 0.08, duration: 0.25, ease: 'easeOut' }}
>
```

### Anchor card status dot pulsing
```typescript
// AnchorStatusDot.tsx — only pulse when running
{status === 'running' && (
  <motion.span
    className="absolute inset-0 rounded-full bg-info"
    animate={{ scale: [1, 1.8, 1], opacity: [0.8, 0, 0.8] }}
    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
  />
)}
```

### Onboarding step transitions
```typescript
<AnimatePresence mode="wait">
  <motion.div
    key={step}
    initial={{ opacity: 0, x: direction * 40 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: direction * -40 }}
    transition={{ duration: 0.2, ease: 'easeInOut' }}
  >
    {stepContent}
  </motion.div>
</AnimatePresence>
```

### Merged output appearing
```typescript
<motion.div
  initial={{ opacity: 0, scale: 0.98 }}
  animate={{ opacity: 1, scale: 1 }}
  transition={{ duration: 0.3, ease: 'easeOut' }}
>
```

---

## 8. Plain Language Guide

Non-technical users should never feel confused. Replace jargon everywhere in the UI:

| Technical term | Plain language |
|---|---|
| System prompt | Agent instructions |
| Legend | Orchestrator / Project manager |
| Anchor | Agent |
| Context injection | Send a message |
| SSE stream | Live updates |
| Merge strategy | How results are combined |
| Token budget | Usage limit |
| Model config | AI model settings |
| task_assignment | Agent task |

**Status messages (shown in the Legend panel):**
- `planning` → *"Planning your task..."*
- `running` → *"Agents are working..."*
- `merging` → *"Combining results..."*
- `done` → *"Done!"*
- `awaiting_clarification` → *"One quick question before we start:"*
- `failed` → *"Something went wrong — see details below"*

---

## 9. Empty States

Every empty state needs three things: what's missing, why it matters, what to do next.

```
// No anchors yet
┌────────────────────────────────────────┐
│                                        │
│   No agents yet                        │
│   Add agents to start running tasks.   │
│                                        │
│   [+ Add your first agent]             │
│                                        │
└────────────────────────────────────────┘
```

No stock illustrations. Use a single subtle icon (`lucide-react`) and clean copy.

---

## 10. API Integration

```typescript
// lib/api.ts
const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem('apex_token');
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? 'Request failed');
  }
  return res.json();
}

export const api = {
  auth: {
    register: (body: { email: string; password: string; name?: string }) =>
      apiFetch<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body: { email: string; password: string }) =>
      apiFetch<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  },
  sessions: {
    start: (body: { projectId: string; userInput: string }) =>
      apiFetch<{ sessionId: string }>('/session/start', { method: 'POST', body: JSON.stringify(body) }),
    get: (id: string) =>
      apiFetch<Session>(`/session/${id}`),
  },
  anchors: {
    list: (projectId: string) =>
      apiFetch<Anchor[]>(`/anchors?projectId=${projectId}`),
    create: (body: CreateAnchorBody) =>
      apiFetch<Anchor>('/anchors', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: Partial<CreateAnchorBody>) =>
      apiFetch<Anchor>(`/anchors/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (id: string) =>
      apiFetch<void>(`/anchors/${id}`, { method: 'DELETE' }),
    inject: (id: string, sessionId: string, content: string) =>
      apiFetch<{ result: string }>(`/anchors/${id}/inject?sessionId=${sessionId}`, { method: 'POST', body: JSON.stringify({ content }) }),
  },
  modelConfigs: {
    list: () => apiFetch<ModelConfig[]>('/model-configs'),
    create: (body: CreateModelConfigBody) =>
      apiFetch<ModelConfig>('/model-configs', { method: 'POST', body: JSON.stringify(body) }),
    delete: (id: string) =>
      apiFetch<void>(`/model-configs/${id}`, { method: 'DELETE' }),
  },
};
```

---

## 11. shadcn/ui Customization

Install shadcn/ui components with `npx shadcn-ui@latest add`. The default theme tokens must be overridden to match the Apex palette. In `globals.css`:

```css
@layer base {
  :root {
    --background: 240 5% 4%;         /* #0A0A0B */
    --foreground: 240 5% 95%;        /* #F0F0F2 */
    --card: 240 5% 6%;               /* #111113 */
    --card-foreground: 240 5% 95%;
    --border: 240 6% 18%;            /* #2A2A35 */
    --input: 240 6% 18%;
    --primary: 38 92% 50%;           /* amber #F59E0B */
    --primary-foreground: 240 5% 4%;
    --secondary: 240 5% 10%;
    --secondary-foreground: 240 5% 70%;
    --muted: 240 5% 10%;
    --muted-foreground: 240 4% 54%;  /* #8B8B9A */
    --accent: 240 5% 14%;
    --accent-foreground: 240 5% 95%;
    --destructive: 0 84% 60%;
    --ring: 38 92% 50%;
    --radius: 0.5rem;
  }
}
```

---

## 12. Responsive Breakpoints

The session workspace is designed for desktop (min 1024px). On mobile:
- Legend panel becomes a bottom sheet
- Anchor grid becomes a vertical stack
- Task graph is not shown on mobile

Minimum supported viewport: **375px wide** (iPhone SE).

---

## 13. Key Engineering Rules

1. **`useSessionStream` is the only place EventSource is instantiated.** Don't create EventSource anywhere else.
2. **All Zustand mutations go through store actions.** Never mutate store state directly in components.
3. **Anchor output is append-only.** `appendToken` pushes to a string — never replace the full output from SSE, only append.
4. **Never show raw UUIDs to users.** Always show the human-readable name.
5. **Loading states everywhere.** Every async action needs a loading indicator — no silent waits.
6. **Error boundaries on every major section.** Wrap `LegendPanel`, `AnchorGrid`, and `TaskGraphOverlay` in individual error boundaries so one section crashing doesn't kill the whole workspace.
7. **`NEXT_PUBLIC_API_URL` in `.env.local`.** Never hardcode `localhost:3001`.

---

## 14. Getting Started (for Aman & Pratik)

```bash
# from the apex root
npx create-next-app@latest frontend --typescript --tailwind --app --src-dir

cd frontend

# Install core dependencies
npm install zustand framer-motion @xyflow/react lucide-react
npm install @tanstack/react-query

# shadcn/ui setup
npx shadcn-ui@latest init
# → TypeScript: yes
# → Style: Default
# → base color: Slate (we'll override in globals.css)
# → CSS variables: yes

# Add components you'll need
npx shadcn-ui@latest add button input textarea label card dialog drawer sheet badge tooltip

# Add fonts to layout.tsx
# → Inter from next/font/google
# → Plus Jakarta Sans from next/font/google
# → JetBrains Mono from next/font/google
```

Then override the shadcn color tokens in `globals.css` using the values from section 11.

**First thing to build:** The onboarding wizard (`/onboarding`). It defines the product's personality before anything else.
