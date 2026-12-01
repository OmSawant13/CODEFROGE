# CodeForge — Online Coding Judge & Competitive Programming Platform

CodeForge is a full-stack MERN (MongoDB, Express.js, React, Node.js) LeetCode-inspired online coding judge platform featuring a Monaco split-pane coding workspace, a self-built Docker sandbox for multi-language code execution, isolated hidden test-case grading, live coding contests with Socket.io leaderboards, developer analytics, and role-based access control.

## Tech Stack

- **Frontend:** React 19, Vite, JavaScript, Tailwind CSS, React Router DOM, Redux Toolkit, Axios, Monaco Editor (`@monaco-editor/react`), Recharts, Socket.io Client, Lucide React
- **Backend:** Node.js, Express.js (MVC), Mongoose, JWT (Access + Rotating Refresh Tokens), bcrypt, Zod, Helmet, Express Rate Limit, Socket.io
- **Database:** MongoDB Atlas / MongoDB (`9` collections)
- **Code Execution:** Own Docker sandbox (`Python 3.11`, `Node.js 18`, `Java 17`, `C++17 / GCC 12`), see [docs/notes/01-sandbox-engine.md](docs/notes/01-sandbox-engine.md)
- **Hosting:** Firebase Hosting (`firebase.json` / `.firebaserc`) for SPA + Render/Node.js for Backend API
- **Testing:** Jest, Supertest

## Completed Modules

- **Authentication & RBAC:** Registration, login, logout, `HttpOnly` refresh token rotation with reuse detection, password reset workflow, and backend-enforced roles (`student`, `contest_manager`, `admin`).
- **LeetCode Problem Explorer & Details:** Search, difficulty/topic/status filters, sorting, pagination, bookmarking, editorials, and threaded problem discussions with upvoting.
- **Split-Pane Coding Workspace:** Resizable problem & Monaco Editor panes, 4-language templates (`Python 3`, `JavaScript`, `Java`, `C++17`) with draft persistence, dark/light editor theme, formatting, copy, reset, fullscreen, and keyboard shortcuts (`Ctrl/Cmd + Enter` to Run, `Ctrl/Cmd + Shift + Enter` to Submit).
- **Sandboxed Execution Pipeline:** One throwaway container per submission (no network, read-only FS, memory/CPU/process limits, non-root). Verdicts: AC, WA, TLE, MLE, OLE, RE, CE. Separate `Run` (sample cases) and async non-blocking `Submit` (hidden test cases in isolated `ProblemTestCase` collection) with real-time Socket.io + polling status updates and duplicate-proof point/streak tracking.
- **Problem set:** 175 placement-focused problems (51 Easy, 108 Medium, 16 Hard) in study-path order, LeetCode-style (`class Solution`) in Python, JavaScript, Java and C++, including design, linked-list, tree and graph problems. Statements are written independently and link to the originals; 1,134 hidden tests are generated and verified by reference solutions.
- **Analytics, Profile & Submissions:** Dashboard with Recharts 30-day activity chart, Easy/Medium/Hard breakdown, 12-week profile activity heatmap, language stats, and searchable submission history with source-code modal.
- **Contests & Leaderboards:** Global, Weekly, and Monthly deduplicated leaderboards; server-timed contests (`upcoming`, `live`, `completed`), registration, countdown timers, and real-time Socket.io contest standings.
- **Admin Console:** Platform metrics, user role & contest-manager approval management, problem & hidden test-case CRUD, and contest creation.

## Architecture & API Design

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for system architecture, database schema design, index strategy, and RBAC details.

### Key API Endpoints
- `GET /api/health` — Service & MongoDB health check
- `POST /api/auth/register | login | logout | refresh | forgot-password | reset-password`
- `GET /api/auth/me`
- `GET /api/problems`, `GET /api/problems/:slug`, `POST|PUT|DELETE /api/problems` (Admin)
- `GET|POST|DELETE /api/problems/:id/testcases` (Admin)
- `POST /api/submissions/run`, `POST /api/submissions`, `GET /api/submissions`, `GET /api/submissions/:id`
- `GET /api/users/dashboard`, `GET /api/users/:username`, `GET /api/users/:username/stats`, `PUT /api/users/profile`
- `GET|POST|DELETE /api/bookmarks`
- `GET|POST /api/problems/:id/discussions`, `POST /api/discussions/:id/upvote`, `DELETE /api/discussions/:id`
- `GET /api/leaderboard`, `GET /api/leaderboard/weekly`, `GET /api/leaderboard/monthly`
- `GET /api/contests`, `GET /api/contests/:id`, `POST /api/contests`, `POST /api/contests/:id/register`, `GET /api/contests/:id/leaderboard`
- `GET /api/admin/stats`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`, `GET /api/admin/submissions`

## Local Development Setup

### 0. Code sandbox (needs Docker running)
```bash
docker build -t codeforge-sandbox:latest sandbox/
```

### 1. Backend
```bash
cd backend
cp ../.env.example .env   # Configure MONGODB_URI and JWT secrets
npm install
npm run problems:build    # builds the problem set (needs Docker running)
npm run seed              # loads the built problems + an admin user
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Tests & Linting
```bash
cd backend && npm run lint && npm test
cd backend && npm run test:sandbox      # real-Docker security & verdict tests
cd backend && npm run problems:build    # generate tests + expected outputs from reference solutions
cd frontend && npm run lint && npm run build
```

### 4. Firebase Hosting Deploy (Frontend)
```bash
cd frontend && npm run build
cd .. && npx -y firebase-tools@latest deploy --only hosting
```
