# CodeForge — System Architecture & Database Design

## 1. Architectural Overview

CodeForge is a full-stack online coding judge and competitive programming platform built on the MERN stack (MongoDB, Express.js, React, Node.js) with a self-built Docker code-execution sandbox and real-time updates via Socket.io.

```
┌──────────────────────┐      HTTPS / REST & WS       ┌──────────────────────────────────┐
│   React + Vite SPA   │ ◄──────────────────────────► │       Express.js + Socket.io     │
│  (Redux Toolkit +    │                              │  Helmet · CORS · Rate Limiter    │
│   Monaco + Recharts  │                              │  Zod Validation · JWT + RBAC     │
│   + Tailwind CSS)    │                              └───────────┬──────────────┬───────┘
└──────────────────────┘                                          │              │
                                                      Mongoose    │              │ judge/ (docker CLI)
                                                                  ▼              ▼
                                                      ┌─────────────────┐  ┌──────────────────────────┐
                                                      │     MongoDB     │  │ codeforge-sandbox        │
                                                      │  (9 Collections)│  │ 1 container / submission │
                                                      └─────────────────┘  │ no network, read-only fs │
                                                                           │ mem/cpu/pids limits      │
                                                                           └──────────────────────────┘
```

### Core Architectural Principles

1. **Layered MVC Separation (Backend)**:
   - `routes/` — HTTP route definitions, rate limiters, auth/RBAC guards, and Zod validation hooks.
   - `controllers/` — Thin request/response handlers that extract validated input and delegate business logic.
   - `services/` — Domain logic (`authService`, `tokenService`, `problemService`, `submissionService`, `userService`, `leaderboardService`, `contestService`).
   - `models/` — Mongoose schemas, validation rules, and compound indexes across 9 collections.
   - `middleware/` — JWT verification (`protect`, `optionalAuth`), RBAC (`authorize`, `requireContestManagerOrAdmin`), Zod `validate`, rate limiters, centralized error handler.
   - `validators/` — Zod schemas ensuring strict input sanitization.

2. **Security-First Design**:
   - **Sandboxed Code Execution** (`backend/src/judge/`, `sandbox/`): each submission runs in a fresh Docker container with `--network none`, a read-only root filesystem, RAM-backed scratch space, memory/CPU/pids limits, all capabilities dropped, and user code running as `nobody`. See [notes/01-sandbox-engine.md](notes/01-sandbox-engine.md).
   - **Hidden Test-Case Isolation**: Hidden test cases live in a separate `ProblemTestCase` collection rather than inside the public `Problem` document, eliminating projection leaks.
   - **Async Non-Blocking Submission Pipeline**: `POST /api/submissions` persists a `Pending` submission and schedules `processSubmissionJob` asynchronously, atomically claiming `Pending -> Running` and emitting Socket.io `submission:update` events alongside polling fallback.
   - **Duplicate Score Prevention**: Atomic `User.findOneAndUpdate(..., { solvedProblemIds: { $ne: problemId } })` and deduplicated `(userId, problemId)` MongoDB aggregations prevent repeated submissions from inflating points.
   - **Access + Refresh Token Rotation**: Short-lived JWT access tokens (`15m`) paired with rotating `HttpOnly` refresh cookies with SHA-256 token-family reuse detection.
   - **Backend-Enforced RBAC**: Roles (`student`, `contest_manager`, `admin`) and `contestManagerApproved` flags enforced on every protected endpoint.

3. **LeetCode-Style Frontend (`frontend/src/`)**:
   - **Split-Pane Coding Workspace** ([ProblemWorkspacePage.jsx](../frontend/src/pages/ProblemWorkspacePage.jsx)): Resizable problem/editor split, Monaco Editor with 4-language templates + `localStorage` draft preservation, dark/light editor theme, formatting, copy/reset/fullscreen, keyboard shortcuts (`Ctrl/Cmd+Enter` Run, `Ctrl/Cmd+Shift+Enter` Submit), and resizable Testcase / Test Result console.
   - **Explorer, Contests, Analytics & Admin**: Problem Explorer ([ProblemsPage.jsx](../frontend/src/pages/ProblemsPage.jsx)), Dashboard ([DashboardPage.jsx](../frontend/src/pages/DashboardPage.jsx)), Profile ([ProfilePage.jsx](../frontend/src/pages/ProfilePage.jsx)), Submissions ([SubmissionsPage.jsx](../frontend/src/pages/SubmissionsPage.jsx)), Contests ([ContestsPage.jsx](../frontend/src/pages/ContestsPage.jsx), [ContestDetailPage.jsx](../frontend/src/pages/ContestDetailPage.jsx)), Leaderboard ([LeaderboardPage.jsx](../frontend/src/pages/LeaderboardPage.jsx)), and Admin Console ([AdminDashboardPage.jsx](../frontend/src/pages/AdminDashboardPage.jsx)).

---

## 2. Database Design (MongoDB Atlas — 9 Collections)

| # | Collection | Purpose | Key Indexes |
|---|------------|---------|-------------|
| 1 | `users` | Accounts, roles, profile metadata, coding stats, hashed refresh token sessions, reset tokens | `email` (unique), `username` (unique), `totalPoints` (desc), `totalSolved` (desc) |
| 2 | `problems` | Public problem metadata, examples, starter code templates, sample test cases, acceptance stats | `slug` (unique), `difficulty`, `tags`, `title` (text) |
| 3 | `problemtestcases` | **Isolated** hidden test cases (`input`, `expectedOutput`, `weight`, `isHidden: true`) | `{ problemId: 1, order: 1 }` |
| 4 | `submissions` | User submissions, source code, verdict, runtime, memory, passed counts, optional `contestId` | `{ userId: 1, submittedAt: -1 }`, `{ problemId: 1, verdict: 1 }`, `{ userId: 1, problemId: 1, verdict: 1 }` |
| 5 | `contests` | Contest metadata, schedule, problem list with point weights, scoring rules, creator | `slug` (unique), `{ startTime: 1, endTime: 1 }`, `status` |
| 6 | `contestparticipants` | Registration, live score, penalty time, solved problem tracking, rank | `{ contestId: 1, userId: 1 }` (unique), `{ contestId: 1, score: -1, penalty: 1 }` |
| 7 | `discussions` | Threaded problem discussions (`parentCommentId`), upvotes (`upvotedBy`), soft-delete moderation | `{ problemId: 1, parentCommentId: 1, createdAt: -1 }` |
| 8 | `bookmarks` | User-bookmarked problems | `{ userId: 1, problemId: 1 }` (unique) |
| 9 | `notifications` | User alerts (`system`, `contest`, `submission`, `role`, `discussion`) | `{ userId: 1, read: 1, createdAt: -1 }` |
