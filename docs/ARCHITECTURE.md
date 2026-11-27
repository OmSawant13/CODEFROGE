# CodeForge — System Architecture & Database Design

## 1. Architectural Overview

CodeForge is a full-stack online coding judge and competitive programming platform built on the MERN stack (MongoDB, Express.js, React, Node.js) with an isolated code execution pipeline backed by Judge0.

```
┌──────────────────────┐      HTTPS / REST & WS       ┌──────────────────────────────────┐
│   React + Vite SPA   │ ◄──────────────────────────► │       Express.js API Server      │
│  (Redux Toolkit +    │                              │  Helmet · CORS · Rate Limiter    │
│   Monaco + Tailwind) │                              │  Zod Validation · JWT + RBAC     │
└──────────────────────┘                              └───────────┬──────────────┬───────┘
                                                                  │              │
                                                      Mongoose    │              │ HTTPS + Polling
                                                                  ▼              ▼
                                                      ┌─────────────────┐  ┌──────────────┐
                                                      │  MongoDB Atlas  │  │  Judge0 API  │
                                                      │  (9 Collections)│  │ (Sandboxed)  │
                                                      └─────────────────┘  └──────────────┘
```

### Core Architectural Principles

1. **Layered MVC Separation (Backend)**:
   - `routes/` — HTTP route definitions, rate limiters, auth/RBAC guards, and Zod validation hooks.
   - `controllers/` — Thin request/response handlers that extract validated input and delegate business logic.
   - `services/` — Domain logic (token rotation, problem evaluation, Judge0 orchestration, contest scoring, leaderboard aggregation).
   - `models/` — Mongoose schemas, validation rules, indexes, and pre-save hooks.
   - `middleware/` — Cross-cutting concerns (JWT verification, RBAC authorization, error handling, request validation).
   - `validators/` — Zod schemas ensuring strict input sanitization and rejection of unknown/malicious fields.

2. **Security-First Design**:
   - **No In-Process Code Execution**: User-submitted code is never executed via `eval`, `vm`, or `child_process` inside Express; all execution goes through Judge0's isolated sandbox.
   - **Hidden Test-Case Isolation**: Hidden test cases live in a separate `ProblemTestCase` collection rather than inside the public `Problem` document, eliminating accidental projection leaks.
   - **Access + Refresh Token Rotation**: Short-lived JWT access tokens (`15m`) are paired with rotating refresh tokens stored in `HttpOnly`, `SameSite` (`Secure` in production) cookies. Each refresh token is stored as a SHA-256 hash with token-family reuse detection—if a revoked refresh token is replayed, the user's active token family is invalidated.
   - **Backend-Enforced RBAC**: Roles (`student`, `contest_manager`, `admin`) and `contestManagerApproved` flags are enforced on every protected endpoint.

3. **Modular Frontend Architecture (`frontend/src/`)**:
   - `api/` — Axios instance with `withCredentials: true` and an automatic 401 refresh-token interceptor queue.
   - `store/` — Redux Toolkit slices (`authSlice`, plus upcoming `problemSlice`, `workspaceSlice`, `contestSlice`).
   - `components/` — Reusable UI primitives, layout shells, route guards (`ProtectedRoute`, `RoleRoute`).
   - `pages/` — Route-level views mapped to platform modules.

---

## 2. Database Design (MongoDB + Mongoose)

CodeForge models **9 collections** (the 8 core domain collections plus a dedicated `ProblemTestCase` collection to isolate hidden test cases from public problem metadata):

| # | Collection | Purpose | Key Indexes |
|---|------------|---------|-------------|
| 1 | `users` | Accounts, roles, profile metadata, coding stats, hashed refresh token sessions, reset tokens | `email` (unique), `username` (unique), `totalPoints` (desc), `totalSolved` (desc) |
| 2 | `problems` | Public problem metadata, examples, starter code templates, sample test cases, acceptance stats | `slug` (unique), `difficulty`, `tags`, `title` (text) |
| 3 | `problemtestcases` | **Isolated** hidden test cases (`input`, `expectedOutput`, `weight`, `isSample: false`) | `{ problemId: 1, order: 1 }` |
| 4 | `submissions` | User submissions, source code, verdict, runtime, memory, passed counts, optional `contestId` | `{ userId: 1, submittedAt: -1 }`, `{ problemId: 1, verdict: 1 }`, `{ userId: 1, problemId: 1, verdict: 1 }` |
| 5 | `contests` | Contest metadata, schedule, problem list with point weights, scoring rules, creator | `slug` (unique), `{ startTime: 1, endTime: 1 }`, `status` |
| 6 | `contestparticipants` | Registration, live score, penalty time, solved problem tracking, rank | `{ contestId: 1, userId: 1 }` (unique), `{ contestId: 1, score: -1, penalty: 1 }` |
| 7 | `discussions` | Threaded problem discussions (`parentCommentId`), upvotes (`upvotedBy`), moderation flags | `{ problemId: 1, createdAt: -1 }`, `parentCommentId` |
| 8 | `bookmarks` | User-bookmarked problems | `{ userId: 1, problemId: 1 }` (unique) |
| 9 | `notifications` | User alerts (contest reminders, role approvals, verdict updates) | `{ userId: 1, read: 1, createdAt: -1 }` |

### Entity Relationships

```
User (1) ───────< Submission >─────── (1) Problem ──────< ProblemTestCase (hidden)
  │                   │                    │
  │                   └──── (opt) ───> Contest
  │                                        │
  ├──────< ContestParticipant >────────────┘
  ├──────< Discussion >────────────── (1) Problem
  ├──────< Bookmark >──────────────── (1) Problem
  └──────< Notification
```

---

## 3. Role-Based Access Control (RBAC)

| Role | Capabilities |
|------|-------------|
| `student` | Default role. Browse/solve problems, run/submit code, manage own profile & bookmarks, participate in contests, post discussions, view leaderboards. |
| `contest_manager` | All student capabilities + create/manage contests and monitor contest submissions **when approved by an Admin** (`contestManagerApproved: true`). |
| `admin` | Full platform control: CRUD problems & hidden test cases, approve contest managers, manage contests, moderate discussions, view platform analytics & user management. |

---

## 4. API Design Overview

All endpoints live under `/api`:
- `/api/health` — Service & DB health check
- `/api/auth/*` — Registration, login, logout, refresh rotation, `/me`, forgot/reset password
- `/api/problems/*` — Problem catalog, details, admin CRUD *(Phase 2)*
- `/api/submissions/*` — Judge0 run/submit pipeline & history *(Phase 4)*
- `/api/users/*` — Public profiles, stats, bookmarks *(Phase 5)*
- `/api/leaderboard/*` — Global, weekly, monthly rankings *(Phase 6)*
- `/api/contests/*` — Contest lifecycle, registration, real-time leaderboard *(Phase 6)*
- `/api/admin/*` — Platform statistics, user/role management *(Phase 2 / 6)*
