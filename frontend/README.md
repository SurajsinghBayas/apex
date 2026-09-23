# APEX — Multi-Agent AI Orchestration Platform (Frontend)

The complete control-room web application for **APEX**, a multi-agent AI orchestration platform. Designed with a dark mission-control aesthetic, rich visual state feedback, live task graphs, and real-time streaming interfaces.

---

## 🚀 Tech Stack

- **Framework**: Next.js 14/16 (App Router) & React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 & Custom CSS Design Tokens (`globals.css`)
- **State Management**: Zustand
- **Task Graph Visualization**: React Flow (`@xyflow/react`)
- **Icons**: Lucide React
- **Typography**: Space Grotesk / Plus Jakarta Sans (UI) & JetBrains Mono (Code/Outputs/IDs)

---

## 🎨 Design System & Aesthetic

APEX features a **Dark Control-Room Aesthetic** inspired by mission control and high-end developer tooling.

- **Primary Accent**: Amber (`#F59E0B`)
- **Orchestrator Glow / Accent**: Indigo (`#6C63FF`)
- **Status Colors**:
  - 🟢 **Running**: Green (`#00E5A0`)
  - 🔵 **Done**: Teal / Ice (`#00C9C9` / `#E8EEFF`)
  - 🔴 **Failed**: Red (`#FF5757`)
  - 🟡 **Inject / Warning**: Amber (`#FFB347`)

---

## 🎯 Key Features & Application Structure

### 1. **Project Dashboard (`/dashboard`)**
- High-level overview of projects with interactive sparklines representing agent activity.
- Project cards displaying active agent counts, total sessions, and execution recency.
- Quick actions for starting new sessions or inspecting project logs.

### 2. **Session Setup Wizard (`/session/new`)**
- **Step 1: Task Goal**: Prompt input field with fast example prompt presets.
- **Step 2: Agent Selection**: Multi-agent selection grid featuring specialized agent personas (Researcher, Writer, Coder, Critic, Summarizer).
- **Step 3: Preview & Launch**: Breakdown of task distribution and Legend Orchestrator routing before launch.

### 3. **3-Panel Session Control Room (`/session/[id]`)**
- **Left Panel (220px)**: `AgentStatusSidebar` — Real-time agent status list (running/done/failed) with status rings and token budget usage progress indicators.
- **Center Panel (Flexible)**:
  - **Graph Tab**: Interactive React Flow visualizer showing the Legend orchestrator node, running anchor nodes, and dashed dependency edges.
  - **Anchors Tab**: Detailed card layout of active agents.
  - **Outputs Tab**: Full-screen stream feed.
  - **Audit Tab**: In-session audit trail log.
- **Right Panel (320px)**: `LiveOutputStream` — Per-anchor output tabs streaming agent responses with blinking cursors and `InterruptInput` for mid-session context injection.
- **Bottom Status Bar (24px)**: VSCode-style status bar displaying session status, active agent count, total token usage, total cost, merge strategy, and active session ID.

### 4. **Audit Log (`/audit`)**
- Interactive log table of platform events (session starts, task assignments, context injections, merges).
- Expandable JSON payloads for full event inspection.
- Filterable by action type, session ID, and agent persona.

### 5. **Model Configurations (`/settings/models`)**
- Manage LLM backends (Anthropic, OpenAI, OpenRouter, Ollama, Custom).
- Provider badge styling, temperature, max token limits, and ping/reachability indicators.
- Slide-in modal/drawer to configure new model endpoints and credentials.

---

## 📁 Folder Structure

```text
frontend/
├── app/
│   ├── (app)/              # Main app shell layout (Topbar + Sidebar)
│   ├── audit/              # Audit Log page & layout
│   ├── dashboard/          # Project Hub dashboard page & layout
│   ├── session/
│   │   ├── [id]/           # 3-Panel Control Room workspace
│   │   └── new/            # 3-Step Session creation wizard
│   ├── settings/
│   │   └── models/         # Model configuration page & drawer
│   ├── globals.css         # Custom tokens, theme variables, & keyframe animations
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Root redirect to /dashboard
├── components/
│   ├── layout/             # Topbar, Sidebar, & App Shell components
│   ├── session/            # SessionGraph, LiveOutputStream, AgentStatusSidebar, BottomStatusBar, InterruptInput
│   └── shared/             # RBAC wrappers & utility UI components
├── hooks/                  # Custom hooks (e.g. useSessionStream for SSE handling)
├── store/                  # Zustand state stores (anchorStore, sessionStore, uiStore)
└── public/                 # Static assets
```

---

## 🛠️ Getting Started

### Prerequisites

Ensure you have **Node.js** (v18+ recommended) and **npm** installed.

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd apex/frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables (Optional):
   Create a `.env.local` file in the `frontend` root:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001
   ```

4. Start the Development Server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to:
   ```text
   http://localhost:3000
   ```

---

## 🔧 Build & Verification

To verify or build for production:

```bash
npm run build
npm run start
```
