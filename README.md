# CodeForge — Placement-Focused Coding Judge & Interactive DSA Platform

CodeForge is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) coding interview preparation and online judge platform built for the Indian placement journey (**3 LPA to 25+ LPA**). It combines an interactive **58-day guided curriculum** (18 visual concept lessons with step-by-step custom-input dry runs and checkpoint-gated progression), **175 LeetCode-style problems** graded inside **per-submission Docker sandboxes**, real-time **contests**, and full progress persistence in **MongoDB**.

---

## Table of Contents

- [Key Features](#key-features)
- [58-Day Sprint Roadmap & Interactive Lessons](#58-day-sprint-roadmap--interactive-lessons)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Overview](#api-overview)
- [Local Development Setup](#local-development-setup)
- [Testing, Validation & Build](#testing-validation--build)
- [Deployment](#deployment)
- [Architecture Docs](#architecture-docs)

---

## Key Features

### 1. Guided Placement Sprints & Interactive Lesson Player
- **4 Target Package Tiers:** `3 LPA` (Days 1–24), `6 LPA` (Days 25–36), `12 LPA` (Days 37–47), and `25+ LPA` (Days 48–58).
- **18 Concept Modules Across All 58 Plan Days:** Every day pairs concept theory with hands-on problem sets:
  - **Real-life story & mental model** (`story` / `explain`) with clean visual diagrams (`array`, `grid`, `list`, heap-indexed `tree`, weighted/directed `graph`, `vars`).
  - **Multi-language Syntax Reference** (`Python`, `Java`, `C++17`, `JavaScript`) with line-by-line notes.
  - **Common Mistakes** (`Wrong` vs `Right`) highlighting off-by-one bugs, infinite binary-search loops, forward 0/1 Knapsack loops, and shallow-copy bugs.
  - **Interactive Dry-Run Simulator (`DryRun`):** Step forward/back, auto-play/pause, type your own custom inputs (validated safely), and answer mid-trace prediction questions before continuing.
  - **Checkpoint Gating:** Passing the concept's checkpoint problem (`Accepted`) automatically unlocks the next concept server-side.
- **Persistent Progress in MongoDB:** Lesson reading position (`User.lessonProgress`), solved problems (`solvedProblemIds`), difficulty breakdowns, streaks, points, and sprint completion (`completed`) sync across devices for authenticated users (with `localStorage` fallback for guests).

### 2. Coding Workspace & Problem Bank
- **175 Placement Problems** (`51 Easy`, `108 Medium`, `16 Hard`) ordered across the 58-day study plan, backed by **1,134 hidden test cases** verified against reference solutions.
- **Resizable Split-Pane Workspace:** Problem prompt, constraints, examples, bookmarks, editorials, and threaded discussions alongside a **Monaco Editor** (`@monaco-editor/react`).
- **4 Supported Languages:** `Python 3`, `JavaScript (Node)`, `Java 17`, and `C++17`, with local code-draft persistence, formatting, reset, fullscreen mode, and keyboard shortcuts (`Ctrl/Cmd + Enter` to Run samples, `Ctrl/Cmd + Shift + Enter` to Submit).

### 3. Isolated Docker Sandbox Judge (`sandbox/`)
Every run and submission executes inside a disposable Docker container hardened with:
- `--network none` (zero outbound or local network access)
- `--read-only` root filesystem (ephemeral writable scratch dir only)
- `--memory 512m` hard memory limit with swap disabled
- `--pids-limit 128` process/thread cap to stop fork bombs
- `--user nobody` non-root execution

Supported verdicts: `Accepted`, `Wrong Answer`, `Time Limit Exceeded`, `Memory Limit Exceeded`, `Output Limit Exceeded`, `Runtime Error`, and `Compilation Error`, streamed via **Socket.io** with polling fallback.

### 4. Analytics, Contests, Leaderboards & RBAC
- **Dashboard (`DashboardPage`):** Solved problem stats, **Sprints Done** counter + per-LPA completion bars, current streak, global rank, difficulty progress, Recharts 30-day submission bar chart, recommended unsolved problems, and recent submissions.
- **Profile (`ProfilePage`):** Public stats, 12-week coding activity heatmap, acceptance rate, and language breakdown.
- **Live Contests (`ContestsPage` / `ContestDetailPage`):** Server-timed contests (`upcoming`, `live`, `completed`), registration, countdown timers, and real-time Socket.io leaderboards.
- **Global, Weekly & Monthly Leaderboards** (`LeaderboardPage`).
- **Role-Based Access Control:** `student`, `contest_manager` (admin-approved), and `admin` roles; JWT access + `HttpOnly` refresh token rotation with reuse detection, password reset flow, and full **Admin Console** (`AdminDashboardPage`).

---

## 58-Day Sprint Roadmap & Interactive Lessons

| Tier | Days | Focus | Concepts Covered |
| :--- | :--- | :--- | :--- |
| **3 LPA** | Days 1–24 | Foundation & Core Patterns | Programming basics · Time & space complexity · Hashmaps & sets · Two pointers · Sliding window · Prefix sum · Kadane's algorithm · Linked lists · Merge intervals · Stacks |
| **6 LPA** | Days 25–36 | Core Algorithms | Binary search · Heaps · Recursion & backtracking |
| **12 LPA** | Days 37–47 | Trees & Graphs | Binary trees & BSTs · Graphs (BFS, Multi-source BFS, Topo Sort, Bipartite, Dijkstra, Bellman-Ford, MST, Union-Find) |
| **25+ LPA** | Days 48–58 | DP, Bits, Greedy & Mocks | Dynamic programming · Bit manipulation & greedy · Timed mock interview rounds (LRU Cache, Trie+Grid, State Machines) |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 7, Tailwind CSS 3, React Router 7, Redux Toolkit, Axios, Monaco Editor (`@monaco-editor/react`), Recharts, Socket.io Client, Lucide React |
| **Backend** | Node.js, Express.js, Mongoose 8, Socket.io, JWT, bcrypt, Zod, Helmet, Express Rate Limit |
| **Database** | MongoDB (`User`, `Problem`, `ProblemTestCase`, `Submission`, `Contest`, `ContestParticipant`, `Discussion`, `Bookmark`, `Notification`) |
| **Judge Sandbox** | Docker (`Python 3.11`, `Node.js`, `Java 17`, `GCC C++17`) — see [sandbox/Dockerfile](sandbox/Dockerfile) & [sandbox/run.sh](sandbox/run.sh) |
| **Testing & QA** | Jest, Supertest, `mongodb-memory-server`, ESLint, custom interactive lesson verifier (`frontend/scripts/check-lessons.mjs`) |

---

## Project Structure

```text
CODEFORGE/
├── .env.example                 # Environment variable template for backend & frontend
├── firebase.json                # Firebase Hosting SPA configuration
├── sandbox/                     # Docker execution environment (Dockerfile + runner script)
├── docs/
│   ├── ARCHITECTURE.md          # System architecture, schema design & RBAC
│   └── notes/
│       ├── 01-sandbox-engine.md
│       └── 02-function-harness-and-problem-pipeline.md
├── backend/
│   ├── problems/
│   │   ├── path.js              # 58-day problem study ordering (175 problems)
│   │   ├── build.js             # Generates verified test suites using sandbox reference runs
│   │   └── set/                 # Standalone problem modules with reference solutions
│   ├── src/
│   │   ├── config/              # Env validation & MongoDB connection
│   │   ├── controllers/         # HTTP request handlers
│   │   ├── judge/               # Docker sandbox runner & language harness/type encoders
│   │   ├── middleware/          # Auth (JWT protect/optionalAuth), RBAC, rate limiters, errors
│   │   ├── models/              # Mongoose schemas (User incl. lessonProgress, Problem, etc.)
│   │   ├── routes/              # Express API routers mounted under /api
│   │   ├── services/            # Business logic (sprintService, submissionService, userService...)
│   │   └── utils/               # Sprint definitions (sprints.js), seeders, constants
│   └── tests/                   # Jest + Supertest suites
└── frontend/
    ├── public/favicon.svg       # CodeForge two-tone mark
    ├── scripts/check-lessons.mjs# Validates every lesson block, 4-lang syntax & dry-run input
    └── src/
        ├── api/                 # Axios API clients (sprintApi, problemApi, userApi, etc.)
        ├── components/
        │   ├── brand/           # Logo, Notebook, RunTerminal, SprintShowcase
        │   ├── lesson/          # LessonPlayer, DryRun simulator, Visuals (Array/Grid/List/Tree/Graph)
        │   └── problem/         # Editor, testcases, visualizer, submission verdict panels
        ├── lessons/             # All 18 interactive lesson modules + shared _kit.js & lang.js
        ├── pages/               # Landing, Sprints, Concept, DayLesson, Workspace, Dashboard, Contests, Admin
        └── store/               # Redux slices (authSlice, themeSlice)
```

---

## API Overview

Base route: `/api`

- **Health:** `GET /api/health` (service + live MongoDB readyState)
- **Auth:** `POST /api/auth/register | login | logout | refresh | forgot-password | reset-password`, `GET /api/auth/me`
- **Sprints & Lesson Progress:**
  - `GET /api/sprints` — list all 4 LPA levels with cumulative counts & `completed` state
  - `GET /api/sprints/:id` — detailed concepts, unlock/checkpoint states & persisted `lessonProgress`
  - `PUT /api/sprints/:id/progress` — persist day lesson step index to MongoDB (`{ conceptId, day, step }`)
- **Problems & Bookmarks:** `GET /api/problems`, `GET /api/problems/:slug`, `POST|PUT|DELETE /api/problems`, `GET|POST|DELETE /api/problems/:id/testcases`, `GET|POST|DELETE /api/bookmarks`, `GET|POST /api/problems/:id/discussions`
- **Submissions:** `POST /api/submissions/run`, `POST /api/submissions`, `GET /api/submissions`, `GET /api/submissions/:id`
- **Users & Analytics:** `GET /api/users/dashboard` (includes `sprints` completion & stats), `GET /api/users/:username`, `GET /api/users/:username/stats`, `PUT /api/users/profile`
- **Leaderboards & Contests:** `GET /api/leaderboard`, `/weekly`, `/monthly`; `GET|POST /api/contests`, `/contests/:id`, `/register`, `/leaderboard`
- **Notifications & Admin:** `GET|PATCH /api/notifications`, `GET /api/admin/stats`, `/users`, `/submissions`, `PATCH /api/admin/users/:id/role`

---

## Local Development Setup

### Prerequisites
- **Node.js** `>= 18`
- **MongoDB** (local `mongod` or MongoDB Atlas URI)
- **Docker** running locally (required for code execution and `problems:build`)

### 1. Build the Code Execution Sandbox Image
```bash
docker build -t codeforge-sandbox:latest sandbox/
```

### 2. Configure & Start the Backend
```bash
cd backend
cp ../.env.example .env
# Edit backend/.env with your PORT (e.g. 5050), MONGODB_URI, and strong JWT secrets
npm install

# Build hidden test cases (requires Docker running) & seed problems + admin account
npm run problems:build
npm run seed

npm run dev
```

### 3. Configure & Start the Frontend
Note: [frontend/vite.config.js](frontend/vite.config.js) configures the dev server (`port: 5175`) and proxies `/api` and `/socket.io` requests to `http://localhost:5050`. Adjust `VITE_API_BASE_URL` / `vite.config.js` if your backend runs on a different port.

```bash
cd frontend
npm install
npm run dev
```

---

## Testing, Validation & Build

### Frontend Validation
```bash
cd frontend
npm run check:lessons   # Validates all 18 lessons, 58 plan days, 4-lang syntax notes & dry-run simulations
npm run lint            # ESLint check across src/
npm run build           # Production Vite bundle -> frontend/dist
```

### Backend Tests & Linting
```bash
cd backend
npm run lint            # ESLint check across src/ and tests/
npm test                # Jest + Supertest + mongodb-memory-server test suite
npm run test:sandbox    # Real Docker security, limit & multi-language harness integration tests
```

---

## Deployment

### Free Cloud Stack (Vercel + Render + MongoDB Atlas)
1. **Database (MongoDB Atlas):** Create a free M0 cluster, add a DB user, allow network access (`0.0.0.0/0`), and copy your `MONGODB_URI`.
2. **Seed Atlas Once from Local Machine** (since `problems:build` needs local Docker):
   ```bash
   cd backend
   npm run problems:build
   MONGODB_URI="<your-atlas-uri>" npm run seed
   ```
3. **Backend on Render (Docker Web Service via [render.yaml](render.yaml) & [backend/Dockerfile](backend/Dockerfile)):**
   - Create a Web Service from this repo with **Root Directory: `backend`**, **Runtime: Docker**, **Free Plan**, and Health Check Path `/api/health`.
   - Set environment variables: `NODE_ENV=production`, `JUDGE_MODE=process`, `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none`, `CLIENT_URL=https://<your-vercel-app>.vercel.app`.
4. **Frontend on Vercel ([frontend/vercel.json](frontend/vercel.json)):**
   - Import the repo on Vercel with **Root Directory: `frontend`**.
   - Set environment variables:
     - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`
     - `VITE_SOCKET_URL=https://<your-render-service>.onrender.com`
   - Deploy! SPA routes (`/problems`, `/sprint/...`, `/dashboard`) rewrite cleanly via `frontend/vercel.json`.

### Alternative: Firebase Hosting + Docker VM
```bash
cd frontend && npm run build
cd .. && npx -y firebase-tools@latest deploy --only hosting
```
For full per-submission Docker container isolation (`JUDGE_MODE=docker`), deploy `backend/` to a Docker-enabled VM (GCP/AWS/DigitalOcean) after running `docker build -t codeforge-sandbox:latest sandbox/`.

---

## Architecture Docs

- [System Architecture & Schema Design](docs/ARCHITECTURE.md)
- [Sandbox Engine Notes](docs/notes/01-sandbox-engine.md)
- [Function Harness & Problem Pipeline](docs/notes/02-function-harness-and-problem-pipeline.md)
