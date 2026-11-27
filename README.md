# CodeForge — Online Coding Judge & Competitive Programming Platform

CodeForge is a full-stack MERN (MongoDB, Express.js, React, Node.js) online coding judge inspired by LeetCode, HackerRank, and CodeChef. It supports multi-language code execution via Judge0, hidden test-case evaluation, coding contests, leaderboards, user analytics, and role-based administration.

## Tech Stack

- **Frontend:** React 19, Vite, JavaScript, Tailwind CSS, React Router DOM, Redux Toolkit, Axios, Monaco Editor, Recharts, Lucide React
- **Backend:** Node.js, Express.js (MVC), Mongoose, JWT (Access + Rotating Refresh Tokens), bcrypt, Zod, Helmet, Express Rate Limit, Socket.io
- **Database:** MongoDB / MongoDB Atlas
- **Execution Engine:** Judge0 API (Python 3, Node.js, Java, C++17)
- **Testing:** Jest, Supertest

## Development Phases

- [x] **Phase 1: Foundation** — Architecture, database schemas (9 collections), MVC backend setup, JWT + refresh token rotation, RBAC (`student`, `contest_manager`, `admin`), password reset workflow, React + Redux + Tailwind auth UI.
- [ ] **Phase 2: Problem Management** — Problem CRUD, Problem Explorer (search, filters, pagination), Problem Details, Admin problem creation.
- [ ] **Phase 3: Coding Workspace** — Split-pane coding workspace, Monaco Editor, 4-language templates, state preservation.
- [ ] **Phase 4: Execution Engine** — Judge0 integration, Run vs. Submit pipelines, hidden test-case verification, submission history.
- [ ] **Phase 5: User Experience** — Dashboard analytics, activity heatmap, user profiles, bookmarks, discussions.
- [ ] **Phase 6: Competition** — Contests, registration, countdown timers, Socket.io live leaderboards, global/weekly/monthly rankings.
- [ ] **Phase 7: Finalization** — Full test coverage, security audit, performance tuning, deployment configuration.

## Architecture & Database Design

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for the full system architecture, collection schemas, index strategy, and RBAC matrix.

## Getting Started (Local Development)

### Prerequisites
- Node.js >= 20
- MongoDB running locally (`mongod`) or a MongoDB Atlas URI

### 1. Configure Environment Variables
```bash
cp .env.example backend/.env
```
Update `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `MONGODB_URI` in `backend/.env`.

### 2. Run the Backend
```bash
cd backend
npm install
npm run dev
```

### 3. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. Run Backend Tests
```bash
cd backend
npm test
```
