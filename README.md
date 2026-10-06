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

---

## Running on Windows

Windows is supported via **WSL 2** (recommended) or natively. WSL 2 is strongly preferred because `node-pty` (used for agent terminals) works reliably on Linux but can have driver issues on bare Windows.

### Option A — WSL 2 (Recommended)

1. **Install WSL 2** (Windows 10 21H2+ or Windows 11):
   ```powershell
   wsl --install
   ```
   Reboot when prompted, then open the Ubuntu terminal that appears.

2. **Install Node.js inside WSL** using `nvm`:
   ```bash
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
   source ~/.bashrc
   nvm install 20
   nvm use 20
   ```

3. **Install Redis inside WSL**:
   ```bash
   sudo apt-get update && sudo apt-get install -y redis-server
   sudo service redis-server start
   ```

4. **Clone and run Apex inside WSL**:
   ```bash
   git clone https://github.com/SurajsinghBayas/apex.git
   cd apex
   npm install
   npm run dev
   ```

5. **Access the Electron window**: when running under WSL 2 with an X server (e.g. [VcXsrv](https://sourceforge.net/projects/vcxsrv/) or Windows 11's built-in WSLg), the Electron window opens automatically. On WSL without a display server, use the web frontend at `http://localhost:3000` instead.

### Option B — Native Windows

1. **Install Node.js** (v18+): download the LTS installer from [nodejs.org](https://nodejs.org). Verify:
   ```powershell
   node -v
   npm -v
   ```

2. **Install Redis for Windows**: use the [Memurai](https://www.memurai.com/) community edition or run Redis via Docker Desktop:
   ```powershell
   docker run -d -p 6379:6379 redis:7-alpine
   ```

3. **Install Git for Windows**: download from [git-scm.com](https://git-scm.com/download/win). During setup, choose **"Checkout as-is, commit Unix-style line endings"** to avoid CRLF issues.

4. **Set environment variables** in a `.env` file (same format as `.env.example`). On Windows, the `.env` file is loaded by `dotenv` — you do not need to `set` variables in PowerShell.

5. **Run**:
   ```powershell
   npm install
   npm run dev
   ```

### Windows-specific notes

| Issue | Fix |
|-------|-----|
| `node-pty` build fails | Run `npm install --global windows-build-tools` (requires admin) |
| Workspace `local` path on Windows | Use forward slashes or escape backslashes: `C:/Users/you/project` |
| Redis connection refused | Make sure Redis/Memurai/Docker is running before `npm run dev` |
| `realpath` errors with network drives | Use a local drive path — network UNC paths (`\\server\share`) are not supported |
| `ENOENT git` during GitHub workspace clone | Add Git to `PATH`; confirm with `git --version` in the same terminal |
