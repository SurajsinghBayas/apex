# Frontend Real-Time — Research Document

**Issue:** #15 — React Flow, Zustand & Real-Time SSE on Frontend
**Owner:** Pratik Amane (@PratikAmane05)
**Team:** Suraj Bayas, Pratik Amane, Aman Rahangdale, Tarang Shah
**Status:** Complete — v1.0
**Date:** 2026-08-21

> **Context:** This document is written in direct reference to the SSE event schema defined in [`backend-infra.md`](./backend-infra.md) Section 3.4 and the Legend Engine task plan structure in [`legend-engine.md`](./legend-engine.md). Read those first. This doc covers how the frontend consumes real-time SSE streams, manages global state with Zustand, visualizes the agent task graph using React Flow, and navigates the Next.js App Router correctly.

---

## Table of Contents

1. [React Flow — Task Graph Visualizer](#1-react-flow--task-graph-visualizer)
2. [SSE Consumption in React (Next.js App Router)](#2-sse-consumption-in-react-nextjs-app-router)
3. [Zustand — Global State Design](#3-zustand--global-state-design)
4. [Next.js App Router Patterns](#4-nextjs-app-router-patterns)
5. [Decision Summary](#5-decision-summary)
6. [Open Questions](#6-open-questions)

---

## 1. React Flow — Task Graph Visualizer

### 1.1 What is React Flow and Why We Chose It

React Flow (`@xyflow/react`) is a library for building node-based graph UIs in React. It handles all the hard parts: panning, zooming, edge routing, node dragging, and selection — while exposing a fully controlled, React-idiomatic API.

**Alternatives evaluated:**

| Library | Verdict |
|---------|---------|
| `@xyflow/react` (React Flow v12) | Chosen — best DX, active maintenance, TypeScript-first |
| `vis-network` | Rejected — jQuery-era API, no React integration |
| `d3-force` | Rejected — Too low-level; we would rebuild what React Flow gives for free |
| `cytoscape.js` | Rejected — Canvas-based, harder to embed custom React components inside nodes |
| `reagraph` | Rejected — WebGL-based, overkill, poor custom node support |

React Flow wins because custom node components (embedding React components inside graph nodes — like a live token counter, status badge, or streaming preview) are first-class. Our `AnchorNode` is a React component rendered inside the graph.

### 1.2 Installation & Setup

```bash
npm install @xyflow/react
```

```tsx
import { ReactFlow, Background, Controls, MiniMap } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
```

> **Important:** The CSS import is mandatory. Without it, nodes render at position 0,0 and edges do not draw. Always import from `@xyflow/react/dist/style.css`.

### 1.3 Core Concepts

```
Nodes    — the boxes (LegendNode, AnchorNode)
Edges    — the arrows connecting them
Handles  — the connection points on nodes (source / target)
Viewport — the pan/zoom canvas
```

React Flow is **fully controlled** — you own `nodes` and `edges` arrays in state. React Flow renders them; you update them in response to SSE events.

```tsx
const [nodes, setNodes, onNodesChange] = useNodesState([]);
const [edges, setEdges, onEdgesChange] = useEdgesState([]);

<ReactFlow
  nodes={nodes}
  edges={edges}
  onNodesChange={onNodesChange}
  onEdgesChange={onEdgesChange}
  nodeTypes={nodeTypes}
  fitView
/>
```

### 1.4 Custom Node Types — Full Definition

**Never use default nodes in production.** Always define custom node types. Default nodes look generic; custom nodes let us embed status badges, live token counts, and streaming previews.

```tsx
// components/graph/LegendNode.tsx
import { Handle, Position } from '@xyflow/react';

export function LegendNode({ data }) {
  return (
    <div className="legend-node">
      <div className="legend-node__header">Legend</div>
      <div className="legend-node__label">{data.label}</div>
      <StatusBadge status={data.status} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
```

```tsx
// components/graph/AnchorNode.tsx
import { Handle, Position } from '@xyflow/react';

export function AnchorNode({ data }) {
  const statusColor = {
    idle:    'status-gray',
    running: 'status-yellow animate-pulse',
    done:    'status-green',
    error:   'status-red',
  }[data.status];

  return (
    <div className="anchor-node">
      <Handle type="target" position={Position.Top} />
      <div className="anchor-node__header">
        <span className={statusColor} />
        <span>{data.name}</span>
      </div>
      <div className="anchor-node__model">{data.model}</div>
      <div className="anchor-node__preview">{data.preview || '...'}</div>
      <div className="anchor-node__tokens">{data.tokenCount} tokens</div>
    </div>
  );
}
```

```tsx
// CRITICAL: define nodeTypes OUTSIDE the component
const nodeTypes = {
  legend: LegendNode,
  anchor: AnchorNode,
};
```

> **Critical:** Define `nodeTypes` outside your component. If defined inside, React creates a new object every render, React Flow treats all nodes as new, and every node re-mounts — causing a flickering disaster during streaming.

### 1.5 Auto-Layout with Dagre

React Flow does not auto-position nodes. We use `dagre` to compute `x, y` positions automatically.

```bash
npm install @dagrejs/dagre
```

```ts
// lib/graph/layout.ts
import dagre from '@dagrejs/dagre';

const NODE_WIDTH  = 200;
const NODE_HEIGHT = 120;

export function applyDagreLayout(nodes, edges) {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', nodesep: 60, ranksep: 80 });

  nodes.forEach(node => g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT }));
  edges.forEach(edge => g.setEdge(edge.source, edge.target));

  dagre.layout(g);

  return nodes.map(node => {
    const { x, y } = g.node(node.id);
    return {
      ...node,
      position: { x: x - NODE_WIDTH / 2, y: y - NODE_HEIGHT / 2 },
    };
  });
}
```

**Why dagre over elkjs:**
- `dagre` is 40KB; `elkjs` is 1.2MB+ (a Java-to-JS compiled engine)
- `elkjs` runs in a Web Worker by default, adding complexity
- For our flat Legend to N Anchors tree, dagre TB layout is perfect
- `elkjs` only wins for hundreds of nodes with complex cross-dependencies — V3 territory

### 1.6 Animating Edges When Tasks Are Active

React Flow edges support `animated: true` which renders a moving dashed line via CSS.

```ts
function buildEdges(tasks, activeAnchorIds) {
  return tasks.map(task => ({
    id:       `legend-${task.anchorId}`,
    source:   'legend',
    target:   task.anchorId,
    animated: activeAnchorIds.includes(task.anchorId),
    style:    { stroke: activeAnchorIds.includes(task.anchorId) ? '#f59e0b' : '#6b7280' },
  }));
}
```

### 1.7 Building the Graph from SSE Events

The graph is built entirely from SSE events — no separate API call needed.

```ts
// Inside the SSE event switch in useSessionStream:

case 'plan': {
  const legendNode = {
    id: 'legend', type: 'legend',
    data: { label: 'Legend', status: 'done' },
    position: { x: 0, y: 0 },
  };
  const anchorNodes = event.tasks.map(task => ({
    id: task.anchorId, type: 'anchor',
    data: { anchorId: task.anchorId, name: task.persona, model: task.model,
            status: 'idle', tokenCount: 0, preview: '' },
    position: { x: 0, y: 0 },
  }));
  const edges = event.tasks.map(task => ({
    id: `legend-${task.anchorId}`, source: 'legend', target: task.anchorId,
  }));
  setNodes(applyDagreLayout([legendNode, ...anchorNodes], edges));
  setEdges(edges);
  break;
}

case 'token': {
  setNodes(prev => prev.map(n =>
    n.id !== event.anchorId ? n : {
      ...n, data: {
        ...n.data,
        status:     'running',
        tokenCount: n.data.tokenCount + 1,
        preview:    (n.data.preview + event.token).slice(-60),
      },
    }
  ));
  break;
}

case 'done': {
  setNodes(prev => prev.map(n =>
    n.id === event.anchorId ? { ...n, data: { ...n.data, status: 'done' } } : n
  ));
  break;
}

case 'error': {
  setNodes(prev => prev.map(n =>
    n.id === event.anchorId ? { ...n, data: { ...n.data, status: 'error' } } : n
  ));
  break;
}
```

### 1.8 Toggle: Graph View vs Card View

```tsx
const [viewMode, setViewMode] = useState('cards');

{viewMode === 'graph'
  ? <TaskGraphView nodes={nodes} edges={edges} />
  : <AnchorCardGrid anchors={anchors} />
}

<button onClick={() => setViewMode(v => v === 'graph' ? 'cards' : 'graph')}>
  {viewMode === 'graph' ? 'Card View' : 'Graph View'}
</button>
```

---

## 2. SSE Consumption in React (Next.js App Router)

### 2.1 The `EventSource` API

`EventSource` is the browser native SSE client. No library needed.

```ts
const es = new EventSource(`/api/session/${sessionId}/stream`);

es.onmessage = (event) => {
  const data = JSON.parse(event.data);
  // handle data
};

es.onerror = (err) => {
  // browser auto-reconnects — this fires during reconnect attempts, not fatal
  console.warn('SSE reconnecting...', err);
};

es.close(); // call when session ends or component unmounts
```

**Key `EventSource` facts:**
- Automatically reconnects with exponential backoff when connection drops
- Sends `Last-Event-ID` header on reconnect — backend replays missed events
- Uses `GET` only — session ID must be in the URL path, no request body
- Not available in Node.js (server components) — only in browser (client components)

### 2.2 Why Not `fetch()` with `ReadableStream`?

`fetch()` streaming has two critical problems for our use case:
- No auto-reconnect — you must implement backoff yourself
- No `Last-Event-ID` support — missed events on reconnect are gone

Use `EventSource` for SSE. Use `fetch()` streams only when you control reconnection yourself.

### 2.3 The `useSessionStream` Custom Hook

Encapsulate all SSE logic in one hook. This is the **critical abstraction** — if we upgrade to WebSockets in V2, this is the only file that changes.

```tsx
// hooks/useSessionStream.ts
'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useSessionStore } from '@/store/sessionStore';
import { useAnchorStore }  from '@/store/anchorStore';

export function useSessionStream(sessionId) {
  const esRef = useRef(null);

  const setLegendPlan    = useSessionStore(s => s.setLegendPlan);
  const setSessionStatus = useSessionStore(s => s.setStatus);
  const updateAnchor     = useAnchorStore(s  => s.updateAnchor);
  const appendToken      = useAnchorStore(s  => s.appendToken);

  const connect = useCallback(() => {
    if (esRef.current) esRef.current.close();

    const es = new EventSource(`/api/session/${sessionId}/stream`);
    esRef.current = es;

    es.onmessage = (raw) => {
      const event = JSON.parse(raw.data);

      switch (event.type) {
        case 'plan':
          setLegendPlan(event.tasks);
          setSessionStatus('running');
          break;
        case 'assumption':
        case 'clarify':
          useSessionStore.getState().addLegendMessage(event);
          break;
        case 'token':
          appendToken(event.anchorId, event.token, raw.lastEventId ?? '');
          break;
        case 'done':
          updateAnchor(event.anchorId, { status: 'done', output: event.output });
          break;
        case 'merged':
          useSessionStore.getState().setMergedOutput(event.output);
          setSessionStatus('done');
          break;
        case 'error':
          if (event.anchorId) updateAnchor(event.anchorId, { status: 'error', error: event.message });
          else setSessionStatus('failed');
          break;
        case 'warning':
          useSessionStore.getState().addWarning(event);
          break;
        case 'heartbeat':
          break; // no-op — keeps connection alive through load balancers
      }
    };

    es.onerror = () => setSessionStatus('reconnecting');

  }, [sessionId]);

  useEffect(() => {
    connect();
    return () => {
      esRef.current?.close();
      esRef.current = null;
    };
  }, [connect]);
}
```

### 2.4 How to Route SSE Events to the Right Anchor Card

Each `AnchorCard` subscribes to only its own slice of Zustand. This prevents all cards from re-rendering when any one anchor receives a token.

```tsx
// components/AnchorCard.tsx
'use client';
import { useAnchorStore } from '@/store/anchorStore';

export function AnchorCard({ anchorId }) {
  // Selector — only this anchor's data. Only this card re-renders on token.
  const anchor = useAnchorStore(s => s.anchors[anchorId]);

  return (
    <div className="anchor-card">
      <div className="anchor-card__header">
        <StatusBadge status={anchor.status} />
        <span>{anchor.name}</span>
        <span className="model-tag">{anchor.model}</span>
      </div>
      <div className="anchor-card__output">
        {anchor.output}
        {anchor.status === 'running' && <span className="cursor-blink">|</span>}
      </div>
    </div>
  );
}
```

### 2.5 What Happens on Reconnect

When the browser reconnects, `EventSource` sends:
```
GET /api/session/{id}/stream
Last-Event-ID: 47
```

The backend replays all events from ID 47 onward from the database. The Zustand store processes them again. Deduplication in `appendToken` (via `receivedEventIds` Set) ensures tokens are not double-appended.

```ts
appendToken: (anchorId, token, eventId) => {
  const anchor = get().anchors[anchorId];
  if (anchor.receivedEventIds.has(eventId)) return; // already processed on first receive
  set(state => ({
    anchors: {
      ...state.anchors,
      [anchorId]: {
        ...state.anchors[anchorId],
        output:           state.anchors[anchorId].output + token,
        receivedEventIds: new Set([...state.anchors[anchorId].receivedEventIds, eventId]),
      },
    },
  }));
},
```

---

## 3. Zustand — Global State Design

### 3.1 Why Zustand (not Redux, Context, or Jotai)

| Library | Re-render Control | SSE Integration | Boilerplate | Devtools |
|---------|------------------|-----------------|-------------|----------|
| Redux Toolkit | Good (selectors) | Awkward dispatch | High | Yes |
| React Context | Poor (rerenders all) | Very awkward | Low | No |
| Jotai | Good (atoms) | Good | Very low | Yes |
| Zustand | Excellent (slice selectors) | Perfect (getState) | Low | Yes |

**Zustand wins** because:
- SSE events fire in `es.onmessage` — outside React. Zustand's `getState()` works outside components. Context and Redux dispatch cannot be called outside the React tree cleanly.
- Per-anchor slice selectors mean only the relevant `AnchorCard` re-renders on a token event, not the whole dashboard.

### 3.2 Store Architecture — Three Stores

```
sessionStore  — active session, Legend plan, merged output, status
anchorStore   — all anchor configs, live output, status per anchor
uiStore       — sidebar, view mode, theme, modals, notifications
```

### 3.3 `sessionStore` — Full Definition

```ts
// store/sessionStore.ts
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

const initialState = {
  sessionId:      null,
  status:         'idle',   // idle | planning | running | merging | done | failed | reconnecting
  legendPlan:     [],
  legendMessages: [],
  mergedOutput:   '',
  warnings:       [],
};

export const useSessionStore = create(
  devtools(
    (set) => ({
      ...initialState,
      setSessionId:     (id)     => set({ sessionId: id }),
      setStatus:        (status) => set({ status }),
      setLegendPlan:    (tasks)  => set({ legendPlan: tasks }),
      addLegendMessage: (msg)    => set(s => ({
        legendMessages: [...s.legendMessages, { ...msg, id: crypto.randomUUID() }],
      })),
      setMergedOutput:  (output) => set({ mergedOutput: output }),
      addWarning:       (w)      => set(s => ({ warnings: [...s.warnings, w] })),
      reset:            ()       => set(initialState),
    }),
    { name: 'sessionStore' }
  )
);
```

### 3.4 `anchorStore` — Full Definition

```ts
// store/anchorStore.ts
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export const useAnchorStore = create(
  devtools(
    (set, get) => ({
      anchors: {},
      // anchors shape: Record<anchorId, { name, model, persona, systemPrompt,
      //   status: 'idle'|'running'|'done'|'error', output, error, tokenCount,
      //   receivedEventIds: Set<string> }>

      initAnchors: (configs) => set({
        anchors: Object.fromEntries(
          configs.map(c => [c.anchorId, {
            ...c,
            status:           'idle',
            output:           '',
            error:            null,
            tokenCount:       0,
            receivedEventIds: new Set(),
          }])
        ),
      }),

      updateAnchor: (anchorId, patch) => set(state => ({
        anchors: {
          ...state.anchors,
          [anchorId]: { ...state.anchors[anchorId], ...patch },
        },
      })),

      appendToken: (anchorId, token, eventId) => {
        const anchor = get().anchors[anchorId];
        if (!anchor || anchor.receivedEventIds.has(eventId)) return;
        set(state => ({
          anchors: {
            ...state.anchors,
            [anchorId]: {
              ...state.anchors[anchorId],
              output:           state.anchors[anchorId].output + token,
              tokenCount:       state.anchors[anchorId].tokenCount + 1,
              receivedEventIds: new Set([...state.anchors[anchorId].receivedEventIds, eventId]),
            },
          },
        }));
      },

      resetAnchors: () => set({ anchors: {} }),
    }),
    { name: 'anchorStore' }
  )
);
```

### 3.5 `uiStore` — Full Definition

```ts
// store/uiStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useUiStore = create(
  persist(
    (set) => ({
      sidebarOpen:   true,
      viewMode:      'cards',   // 'cards' | 'graph'
      theme:         'dark',    // 'dark'  | 'light'
      activeModal:   null,      // 'add-anchor' | 'edit-anchor' | 'confirm-delete' | null
      notifications: [],

      toggleSidebar:      () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
      setViewMode:        (m) => set({ viewMode: m }),
      openModal:          (m) => set({ activeModal: m }),
      closeModal:         ()  => set({ activeModal: null }),
      addNotification:    (n) => set(s => ({
        notifications: [...s.notifications, { ...n, id: crypto.randomUUID() }],
      })),
      removeNotification: (id) => set(s => ({
        notifications: s.notifications.filter(n => n.id !== id),
      })),
    }),
    {
      name:       'apex-ui',
      partialize: (s) => ({ viewMode: s.viewMode, theme: s.theme }),
      // Only persist viewMode and theme. Modals and notifications reset on page load.
    }
  )
);
```

> **`persist` middleware** saves `viewMode` and `theme` to `localStorage` automatically. `partialize` ensures only those two keys are persisted.

### 3.6 How to Update Zustand from SSE (Outside React)

```ts
// Inside es.onmessage — this is a plain browser callback, not a React component.

case 'token':
  // Correct: getState() works anywhere
  useAnchorStore.getState().appendToken(event.anchorId, event.token, raw.lastEventId ?? '');
  break;

// Wrong: cannot call a hook outside a React component
// const appendToken = useAnchorStore(s => s.appendToken);
```

---

## 4. Next.js App Router Patterns

### 4.1 Server Components vs Client Components

| Component | Type | Reason |
|-----------|------|--------|
| Dashboard layout | Server | Layout only, no interactivity |
| Session page | Server | Initial data fetch (session metadata from DB) |
| `TaskGraphView` | Client | React Flow uses `useRef`, `useEffect`, browser resize |
| `AnchorCard` | Client | Subscribes to Zustand, renders live tokens |
| `LegendPanel` | Client | User input, SSE subscription |
| `useSessionStream` | Client | `EventSource` is browser-only |
| Sidebar navigation | Server | Static list of sessions |

**The boundary rule:** Place `'use client'` as deep in the component tree as possible. Server Components have no JS bundle cost. Only promote to client when you actually need hooks or browser APIs.

### 4.2 Route Structure

```
app/
├── (auth)/
│   ├── login/page.tsx
│   └── signup/page.tsx
├── dashboard/
│   ├── layout.tsx                     <- Server: sidebar + auth check
│   ├── page.tsx                       <- Server: list of past sessions
│   └── session/
│       └── [id]/
│           ├── page.tsx               <- Server: fetch session metadata, pass to client shell
│           └── _components/
│               ├── SessionShell.tsx   <- Client: mounts useSessionStream, seeds Zustand
│               ├── LegendPanel.tsx    <- Client: input box + Legend messages
│               ├── AnchorGrid.tsx     <- Client: grid of AnchorCards
│               ├── TaskGraphView.tsx  <- Client: React Flow graph
│               └── AnchorCard.tsx     <- Client: individual anchor output card
├── anchors/
│   ├── page.tsx                       <- Server: list anchor configs from DB
│   └── _components/
│       └── AnchorManager.tsx          <- Client: add / edit / delete anchors
└── api/
    └── session/
        └── [id]/
            └── stream/
                └── route.ts           <- SSE proxy route (for cross-domain setups)
```

### 4.3 Passing Server Data to Client Components

```tsx
// app/dashboard/session/[id]/page.tsx  (SERVER)
import { SessionShell } from './_components/SessionShell';
import { db } from '@/lib/db';

export default async function SessionPage({ params }) {
  // Runs on server — no useEffect, no loading state
  const session = await db.query.sessions.findFirst({
    where: eq(sessions.id, params.id),
  });

  if (!session) notFound();

  // Pass only serializable data (no class instances, no functions)
  return <SessionShell sessionId={session.id} initialAnchors={session.anchors} />;
}
```

```tsx
// app/dashboard/session/[id]/_components/SessionShell.tsx  (CLIENT)
'use client';
import { useSessionStream } from '@/hooks/useSessionStream';
import { useEffect } from 'react';
import { useAnchorStore } from '@/store/anchorStore';

export function SessionShell({ sessionId, initialAnchors }) {
  const initAnchors = useAnchorStore(s => s.initAnchors);

  useEffect(() => {
    initAnchors(initialAnchors); // seed Zustand with server-fetched anchor configs
  }, []);

  useSessionStream(sessionId); // open SSE connection

  return (
    <div className="session-layout">
      <LegendPanel />
      <AnchorGrid  />
    </div>
  );
}
```

### 4.4 SSE via Next.js API Route (Proxy)

If backend runs on a different domain, use a Next.js API route as proxy to avoid CORS:

```ts
// app/api/session/[id]/stream/route.ts
import { NextRequest } from 'next/server';

export async function GET(req, { params }) {
  const backendResponse = await fetch(
    `${process.env.BACKEND_URL}/session/${params.id}/stream`,
    { headers: { Authorization: req.headers.get('Authorization') ?? '' } }
  );

  return new Response(backendResponse.body, {
    headers: {
      'Content-Type':  'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection':    'keep-alive',
    },
  });
}
```

> **Note:** In V1 monorepo where frontend and backend share a server, skip this proxy entirely. Add when splitting to separate deployments.

### 4.5 Avoiding the Common App Router SSE Mistake

**Do NOT stream SSE from a React Server Component using `ReadableStream` / `StreamingResponse`.** That pattern is for RSC HTML streaming during initial page load — not for live dashboard events.

```
Correct: Client Component -> EventSource -> backend SSE endpoint
Wrong:   Server Component -> StreamingResponse -> client
```

The `StreamingResponse` from a Server Component delivers one-shot HTML to the browser during page load. Once rendered, that connection closes. For a live dashboard that needs ongoing token streaming after page load, `EventSource` in a Client Component is the only correct approach.

---

## 5. Decision Summary

| Decision | Chosen | Rejected | Rationale |
|----------|--------|----------|-----------|
| Graph library | `@xyflow/react` v12 | vis-network, d3-force, cytoscape | Best custom node support; React-native; TypeScript-first |
| Auto-layout | `dagre` | `elkjs` | 40KB vs 1.2MB; simpler API; perfect for top-bottom tree |
| Node definition | Custom node types | Default nodes | Full control + embed live data inside nodes |
| `nodeTypes` placement | Outside component | Inside component | Prevents node remount flickering on every render |
| SSE client | Browser `EventSource` | `fetch()` stream | Auto-reconnect + `Last-Event-ID` replay built-in |
| SSE abstraction | `useSessionStream()` hook | Inline in component | V2 WebSocket upgrade = one-file swap |
| State library | Zustand | Redux, Context, Jotai | Best SSE integration via `getState()`; minimal boilerplate |
| Store count | 3 focused stores | 1 monolithic store | Separation of concerns; smaller selectors; fewer re-renders |
| Token deduplication | `Set<string>` of `eventId` | None | SSE reconnect replays events; must deduplicate |
| Server/Client split | Server by default | All-client | Smaller JS bundle; faster initial load |
| SSE in App Router | Client + EventSource | RSC streaming | RSC streaming is for HTML; EventSource is for live dashboard data |
| UI persistence | Zustand `persist` middleware | Manual localStorage | Zero boilerplate; automatic serialization via partialize |

---

## 6. Open Questions

1. **React Flow performance at scale:** V1 has 3-10 anchors per session. If V3 recursive orchestration creates 50+ nodes, will React Flow DOM-based rendering handle it? Options: `onlyRenderVisibleElements`, `nodesDraggable={false}`. Revisit canvas renderer if needed.

2. **Token deduplication memory:** `receivedEventIds` is a `Set<string>` in Zustand. For 10,000 tokens, this holds 10,000 IDs. Should we cap at 1,000 entries and rely on backend dedup for older events?

3. **`useSessionStream` hook placement:** Currently mounted in `SessionShell`. Should it live in the dashboard layout instead so the stream survives navigation within a session (e.g., switching to graph view)? Needs testing in App Router.

4. **Zustand + React 18 Strict Mode:** React 18 mounts/unmounts effects twice in development. `useSessionStream` opens and closes `EventSource` twice on startup. This is harmless in dev but confirm it does not cause duplicate listeners on the backend (the backend Map handles multiple listeners per session — see `backend-infra.md` section 3.2).

5. **SSE event batching:** 5 rapid token events trigger 5 separate Zustand `setState` calls and 5 `AnchorCard` re-renders. Should we batch token events for 16ms (one frame) before flushing to Zustand? This could make high-speed streaming feel smoother at cost of slight latency.
