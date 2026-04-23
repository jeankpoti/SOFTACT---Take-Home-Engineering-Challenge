# Taskly — Take-Home Engineering Challenge

A full-stack task management app built with React (TypeScript) + Node.js/Express, featuring JWT authentication, server-side pagination and search, inline task editing, and a statistics dashboard with animated charts.

## Screenshots

![Tasks Page](screenshots/Screenshot1.png)

![Statistics Dashboard](screenshots/screenshot2.png)

## Project Structure

```
.
├── client/                          React TypeScript frontend (Create React App)
│   └── src/
│       ├── components/
│       │   └── layout/              Layout and Sidebar components
│       ├── features/
│       │   ├── tasks/               Task feature (self-contained)
│       │   │   ├── components/      TasksPage, AddTaskForm, TaskList, TaskItem
│       │   │   ├── taskStore.ts     Zustand store — task state and async actions
│       │   │   ├── api.ts           fetch wrappers for task endpoints
│       │   │   ├── types.ts         Task and PaginatedResponse types
│       │   │   └── index.ts         Barrel export
│       │   ├── statistics/          Statistics feature (charts and analytics)
│       │   │   ├── components/      StatisticsPage, charts (Daily, Weekly, Monthly, Yearly)
│       │   │   ├── statisticsStore.ts  Zustand store for stats data
│       │   │   ├── api.ts           fetch wrapper for statistics endpoint
│       │   │   └── types.ts         Statistics response types
│       │   ├── navigation/          Navigation state management
│       │   │   └── navigationStore.ts  Zustand store for page switching
│       │   └── auth/                Auth feature (self-contained)
│       │       ├── components/      LoginForm (login + register tabs)
│       │       ├── authStore.ts     Zustand store — auth state and actions
│       │       ├── api.ts           fetch wrappers for auth endpoints
│       │       └── types.ts         AuthUser type
│       └── App.tsx
└── server/                          Node.js/Express backend (TypeScript, MVC)
    └── src/
        ├── config/
        │   └── auth.ts              JWT and cookie configuration
        ├── controllers/
        │   ├── authController.ts    Auth request handlers
        │   └── taskController.ts    Task request handlers
        ├── middleware/
        │   └── authMiddleware.ts    JWT cookie verification
        ├── models/
        │   ├── taskModel.ts         Task persistence (data/tasks.json)
        │   └── userModel.ts         User persistence (data/users.json)
        ├── routes/
        │   ├── auth.ts              Auth route definitions
        │   ├── tasks.ts             Task route definitions
        │   └── statistics.ts        Statistics route definition
        ├── services/
        │   ├── authService.ts       Auth business logic
        │   ├── taskService.ts       Task business logic
        │   └── statisticsService.ts Statistics aggregation logic
        ├── index.ts                 App entry point
        └── types.ts                 Shared interfaces
```

## Running Locally

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### 1. Configure the backend

```bash
cd server
cp .env.example .env
```

Edit `.env` and set a strong `JWT_SECRET`. You can generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

The server **will not start** if `JWT_SECRET` is missing or empty.

### 2. Start the backend

```bash
cd server
npm install
npm run dev
```

The API will be available at `http://localhost:4000`.

### 3. Start the frontend

In a separate terminal:

```bash
cd client
npm install
npm start
```

The app will open at `http://localhost:3000`. Register a new account to get started.

## API Endpoints

### Auth

| Method | Path                | Description                      |
|--------|---------------------|----------------------------------|
| POST   | /api/auth/register  | Create account, set auth cookie  |
| POST   | /api/auth/login     | Sign in, set auth cookie         |
| POST   | /api/auth/logout    | Clear auth cookie                |
| GET    | /api/auth/me        | Return current user from cookie  |

### Tasks (all require authentication)

| Method | Path              | Query params              | Description                        |
|--------|-------------------|---------------------------|------------------------------------|
| GET    | /api/tasks        | `page`, `limit`, `search` | Paginated + searchable task list   |
| POST   | /api/tasks        |                           | Create a task                      |
| PATCH  | /api/tasks/:id    |                           | Update title and/or completion     |
| DELETE | /api/tasks/:id    |                           | Delete a task                      |

### Statistics (requires authentication)

| Method | Path              | Description                                              |
|--------|-------------------|----------------------------------------------------------|
| GET    | /api/statistics   | Aggregated task completion data (daily, weekly, monthly, yearly, lifetime) |

## Decisions & Trade-offs

### Authentication — JWT in httpOnly cookies

JWTs are stored in `httpOnly` cookies rather than `localStorage`. `localStorage` is accessible to any JavaScript on the page, making it vulnerable to XSS. An `httpOnly` cookie is invisible to JavaScript and sent automatically by the browser on every request to the same origin.

Cookies are set with `SameSite: lax` (blocks CSRF from cross-site navigation) and `Secure: true` in production (HTTPS only). The cookie name is `auth_token` with a 24-hour `maxAge`.

### Authentication — security hardening

- **bcrypt with 12 rounds** — password hashing with a cost factor that makes offline dictionary attacks expensive.
- **Constant-time login** — bcrypt is always called even for unknown usernames. Without this, an attacker can enumerate valid usernames by comparing response times (a timing attack).
- **Username validation** — `[a-zA-Z0-9_]+`, 3–30 characters, checked before touching the database.
- **Rate limiting** — auth routes are limited to 20 requests per 15 minutes per IP via `express-rate-limit`.
- **Helmet** — sets security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Strict-Transport-Security`, etc.).
- **No hardcoded credentials** — `JWT_SECRET` is loaded from the environment at startup; the server throws if it is absent.

### Session restore on refresh

On mount, `App.tsx` calls `checkAuth()` which hits `GET /api/auth/me`. During this check a full-screen spinner is shown to prevent flashing the login screen for already-authenticated users. If the cookie is absent or expired the user is shown the login form.

### State management — Zustand stores

The app uses multiple Zustand stores: auth, tasks, navigation, and statistics. This decouples state from the component tree without Redux boilerplate. The task store handles 401 responses by calling `useAuthStore.getState().logout()` directly — avoiding circular imports because Zustand stores are modules, not hooks tied to the component tree.

### Frontend architecture — feature-based

Code is grouped by domain (`features/tasks`, `features/auth`, `features/statistics`, `features/navigation`) rather than by type (`components/`, `store/`). Each feature exports a public surface through an `index.ts` barrel; internals (e.g. `TaskItem`) are not re-exported. This makes the app easier to scale: adding a new domain means adding a new `features/` folder.

### Sidebar navigation — state-based

Navigation between "My Tasks" and "Statistics" pages is handled via a Zustand store rather than React Router. For a two-page app, this keeps the bundle smaller and avoids URL complexity. The sidebar includes Taskly branding, navigation items with active states, and a user profile section.

### Statistics dashboard — Recharts

The statistics page displays task completion trends using Recharts, a React-native charting library. Charts include daily (last 7 days), weekly (last 4 weeks), monthly (last 12 months), and yearly views. Statistics are computed server-side for performance and include a `completedAt` timestamp on tasks to track when completions occurred.

### Pagination and search — server-side

Tasks are paginated (5 per page) and searched on the server. The `total` field in the response reflects the filtered count; `grandTotal` and `completedTotal` always reflect unfiltered counts so the progress bar is accurate regardless of the active search query.

### Data persistence — JSON files

Both tasks and users are persisted in flat JSON files (`server/data/`). This survives server restarts without requiring a database. The trade-off is that concurrent writes are not safe under high load. For a single-user local app the simplicity is worth it; a production system would use SQLite or PostgreSQL.

### Optimistic updates — not used

Mutations wait for the server to confirm before updating local state. This avoids UI/state drift if a request fails, at the cost of a small perceived latency. On a local server this is imperceptible.
