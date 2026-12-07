# CodeTrack (CP Coach) — Comprehensive Project Overview

> **Document Purpose**: This document provides a complete, source-verified architectural and implementation reference for the **CodeTrack** (branded in the UI as **CP Coach**) codebase. It is designed so any engineer or AI assistant can understand the entire system, data flows, endpoints, schemas, and known gaps without re-reading every file.

---

## 1. Project Overview

### 1.1 Purpose & Core Objectives
**CodeTrack / CP Coach** is a full-stack web application for competitive programmers using **Codeforces**. It connects to a user's public Codeforces handle, ingests their submission history, and turns raw solve data into actionable coaching insights:

1. **Performance Dashboard**: Displays Codeforces rating/rank, total solves, acceptance rate, active/longest solve streaks, a 12-month submission activity heatmap, and recent submissions.
2. **Topic Mastery Analytics**: Computes a numeric `0–100` mastery score for each algorithmic tag using a 4-factor formula (volume, difficulty relative to max rating, recency decay, and accuracy) and classifies skills as *Not Started / Very Weak*, *Weak*, *Developing*, or *Strong*.
3. **Personalized Improvement Roadmap**: Identifies the user's weakest 4 topics, recommends practice problems near their current rating (`[max(800, rating - 50), rating + 150]`) excluding already-solved problems, and attaches curated coach tips.
4. **Daily Problem of the Day**: Assigns one daily target problem from the user's top focus topic (or lowest-mastery topic) with skip tracking and 30-day deduplication.
5. **Progress & Milestones (Scaffolded)**: Provides a Progress History UI for time-range analytics, rating projection, and milestone badges (partially implemented on the backend; see Section 8).
6. **Automated Background Jobs**: Runs scheduled daily syncs, daily problem generation, weekly roadmap regeneration, and optional weekly email digests.

### 1.2 Complete Technology Stack

| Layer | Technologies & Libraries | Source Reference |
| :--- | :--- | :--- |
| **Frontend Core** | React `18.2.0`, Vite `5.1.4`, React Router DOM `6.22.1` | [`client/package.json`](file:///C:/Users/L.point/Desktop/codetrack/client/package.json) |
| **Frontend State & Data** | Redux Toolkit `2.2.1` (`react-redux`), TanStack React Query `5.24.1`, Axios `1.6.7` | [`client/src/app/store.js`](file:///C:/Users/L.point/Desktop/codetrack/client/src/app/store.js), [`client/src/app/App.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/app/App.jsx) |
| **Forms & Validation (FE)** | `react-hook-form` `7.50.1`, `@hookform/resolvers`, `zod` `3.22.4` | [`client/src/pages/LoginPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/LoginPage.jsx) |
| **UI, Styling & Charts** | Tailwind CSS `3.4.1`, `lucide-react`, `recharts` `2.12.0`, `clsx`, `tailwind-merge` | [`client/tailwind.config.js`](file:///C:/Users/L.point/Desktop/codetrack/client/tailwind.config.js) |
| **Backend Core** | Node.js (ESM `"type": "module"`), Express `4.18.2` | [`server/package.json`](file:///C:/Users/L.point/Desktop/codetrack/server/package.json), [`server/src/app.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/app.js) |
| **Database & ODM** | MongoDB, Mongoose `8.2.0` | [`server/src/config/db.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/config/db.js) |
| **Auth & Security** | `jsonwebtoken` `9.0.2`, `bcryptjs` `2.4.3`, `helmet`, `cors`, `cookie-parser`, `express-rate-limit`, `zod` | [`server/src/controllers/authController.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/controllers/authController.js) |
| **Jobs, Email & Logging** | `node-cron` `3.0.3`, `nodemailer` `6.9.9`, `winston` `3.11.0`, `axios` `1.6.7` | [`server/src/server.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/server.js) |
| **Testing & Tooling** | Server: Jest `29.7.0`, Supertest `6.3.4`, ESLint, Prettier, Nodemon<br>Client: Vitest `1.3.0`, Testing Library, ESLint, Prettier | [`server/package.json`](file:///C:/Users/L.point/Desktop/codetrack/server/package.json), [`client/vite.config.js`](file:///C:/Users/L.point/Desktop/codetrack/client/vite.config.js) |
| **External Services** | Codeforces Public REST API (`https://codeforces.com/api`), Optional SMTP server, Google Fonts (`Plus Jakarta Sans`, `JetBrains Mono`) | [`server/src/services/codeforcesService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/codeforcesService.js), [`client/index.html`](file:///C:/Users/L.point/Desktop/codetrack/client/index.html) |

---

## 2. Frontend Analysis

### 2.1 Application Entry, Providers & State Management
- **Entry Point**: [`client/src/main.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/main.jsx) mounts `<App />` inside `React.StrictMode` and imports [`client/src/styles/tailwind.css`](file:///C:/Users/L.point/Desktop/codetrack/client/src/styles/tailwind.css).
- **Root App (`App.jsx`)**: [`client/src/app/App.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/app/App.jsx) wraps `<AppContent />` with Redux `<Provider store={store}>` and TanStack `<QueryClientProvider>` (`refetchOnWindowFocus: false`, `retry: 1`).
  - On mount, `AppContent` calls `useTheme()` to apply/remove the `.dark` class on `document.documentElement`, then executes `initAuth()` by calling `getCurrentUser()` (`GET /api/users/me`):
    - If a user is returned, dispatches `setUser(response.user)`.
    - On error or missing user, dispatches `setAuthLoading(false)`.
  - Subscribes to the custom window event `'auth-unauthorized'` (dispatched by the Axios response interceptor when token refresh fails) to dispatch Redux `logout()`.
- **Redux Store ([`client/src/app/store.js`](file:///C:/Users/L.point/Desktop/codetrack/client/src/app/store.js))**:
  - `auth` ([`authSlice.js`](file:///C:/Users/L.point/Desktop/codetrack/client/src/features/authSlice.js)): `{ user: null, isAuthenticated: false, isLoading: true }`. Actions: `setCredentials` (sets user + persists `accessToken`), `setUser`, `logout` (clears user + removes `accessToken`), `setAuthLoading`.
  - `ui` ([`uiSlice.js`](file:///C:/Users/L.point/Desktop/codetrack/client/src/features/uiSlice.js)): `{ theme: localStorage.getItem('theme') || 'dark', sidebarOpen: true }`. Actions: `toggleTheme`, `setTheme`, `toggleSidebar`.

### 2.2 Routes & Pages
Routing is configured via `createBrowserRouter` in [`client/src/app/router.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/app/router.jsx):

| Path | Component | Access Guard | Purpose & Key Functionality |
| :--- | :--- | :--- | :--- |
| `/` | [`LandingPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/LandingPage.jsx) | Public | Marketing hero, feature overview cards (Topic Mastery, Roadmap, Daily Problem), links to `/login` and `/register`. |
| `/login` | [`LoginPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/LoginPage.jsx) | Public | Email/password login form (`react-hook-form` + Zod). Redirects to `/dashboard` if user has a verified CF handle, else `/link-handle`. |
| `/register` | [`RegisterPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/RegisterPage.jsx) | Public | Registration form (`name`, `email`, `password`). Dispatches `setCredentials` and navigates to `/link-handle`. |
| `/link-handle` | [`LinkHandlePage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/LinkHandlePage.jsx) | `ProtectedRoute` | Form to submit Codeforces handle (`POST /api/users/link-handle`), previews verified handle/rank/rating, then triggers sync and navigates to `/dashboard`. |
| `/dashboard` | [`DashboardPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/DashboardPage.jsx) | `ProtectedRoute` + Handle | Main workspace: welcome banner with sync status & manual Refresh button, `StatsGrid` (6 KPI cards), `TodayProblemCard` (with Solve link & Skip action), `SubmissionHeatmap` (365-day grid), `RatingLineChart`, and `RecentSubmissionsTable` (20 latest submissions). |
| `/topics` | [`TopicsPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/TopicsPage.jsx) | `ProtectedRoute` + Handle | Topic mastery breakdown: `MasteryLegend`, `TopicRadarChart` (top 8 tags), sortable/filterable `TopicTable`, and slide-over `TopicDetailDrawer`. |
| `/roadmap` | [`RoadmapPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/RoadmapPage.jsx) | `ProtectedRoute` + Handle | Displays `RoadmapTimeline` of `FocusTopicCard` items, generation date, and a "Regenerate Roadmap" button backed by a confirmation `Modal`. |
| `/progress` | [`ProgressHistoryPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/ProgressHistoryPage.jsx) | `ProtectedRoute` + Handle | Range toggle (`week` / `month` / `year`), Rating Growth Projection callout, two `TrendAreaChart` cards (Solves Over Time, Rating Over Time), and 6-card Milestones grid. |
| `/settings` | [`SettingsPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/SettingsPage.jsx) | `ProtectedRoute` + Handle | Displays linked Codeforces handle badge, theme toggle button, weekly email digest checkbox (`Save Preferences` -> `PUT /api/users/settings`), and `Sign Out` button. |
| `*` | [`NotFoundPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/NotFoundPage.jsx) | Public | 404 screen with "Return to Dashboard" button. |

### 2.3 Components, Hooks & Utilities Inventory

- **Layout Components ([`client/src/components/layout/`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/layout))**:
  - `ProtectedRoute.jsx`: Renders full-screen `Spinner` while `isLoading`; redirects unauthenticated users to `/login`; redirects authenticated users without a verified Codeforces handle to `/link-handle` (unless already on `/link-handle`).
  - `Navbar.jsx`: Sticky top bar with brand logo (`CP Coach PRO`), mobile sidebar toggle button (`onToggleSidebar`), `Sync Codeforces` button (when handle verified), `ThemeToggle`, user name/handle display, and logout button.
  - `Sidebar.jsx`: Left navigation rail linking to `/dashboard`, `/topics`, `/roadmap`, `/progress`, and `/settings`, plus a static `CP Coach AI` info box.
  - `ThemeToggle.jsx`: Toggles Redux `ui.theme` between `'dark'` and `'light'`.
- **Common UI Primitives ([`client/src/components/common/`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/common))**:
  - `Badge.jsx` (`default`, `primary`, `success`, `warning`, `danger`, `info`), `Button.jsx` (`primary`, `secondary`, `outline`, `ghost`, `danger`, loading spinner), `Card.jsx`, `EmptyState.jsx` (currently unused), `Modal.jsx`, `Spinner.jsx`.
- **Chart Components ([`client/src/components/charts/`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/charts))**:
  - `RatingLineChart.jsx`: Recharts `LineChart` expecting `{ date, rating }[]` (currently always receives `[]` from backend).
  - `SubmissionHeatmap.jsx`: Custom CSS Grid rendering 365 days (`i = 364` down to `0`) in 7 rows, color-coded by solve count (`0`, `1-2`, `3-5`, `6-8`, `9+`).
  - `TopicRadarChart.jsx`: Recharts `RadarChart` rendering the first 8 items of `topics` (`masteryScore` on `0-100`).
  - `TrendAreaChart.jsx`: Recharts `AreaChart` with SVG linear gradient, used in `ProgressHistoryPage`.
- **Feature Components**:
  - Dashboard ([`dashboard/`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/dashboard)): `StatsGrid.jsx`, `TodayProblemCard.jsx`, `RecentSubmissionsTable.jsx`.
  - Roadmap ([`roadmap/`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/roadmap)): `RoadmapTimeline.jsx`, `FocusTopicCard.jsx`.
  - Topics ([`topics/`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/topics)): `MasteryLegend.jsx`, `TopicTable.jsx` (client-side sorting on `topic`, `masteryScore`, `solvedCount`, `avgRatingSolved`, plus classification dropdown filter), `TopicDetailDrawer.jsx`.
- **Custom Hooks ([`client/src/hooks/`](file:///C:/Users/L.point/Desktop/codetrack/client/src/hooks))**:
  - `useAuth.js`: Exposes `{ user, isAuthenticated, isLoading, logout, updateUser, hasHandle }`.
  - `useSyncStatus.js`: Polls `GET /api/sync/status` every 30s (`refetchInterval: 30000`) and exposes `triggerSync` mutation (`POST /api/sync/refresh`), invalidating 7 React Query keys on success (`syncStatus`, `dashboardOverview`, `heatmap`, `recentSubmissions`, `topicMastery`, `roadmap`, `dailyProblem`).
  - `useTheme.js`: Synchronizes Redux `ui.theme` with `<html class="dark">`.
- **Utilities ([`client/src/utils/`](file:///C:/Users/L.point/Desktop/codetrack/client/src/utils))**:
  - `formatDate.js` (`formatDate`, `formatRelativeTime`), `ratingColor.js` (`getRatingColor` mapping Codeforces rating bands to labels/Tailwind classes), `streakCalculator.js` (`calculateClientStreaks` — unused).

### 2.4 Frontend-to-Backend Communication
- **HTTP Client ([`client/src/api/axiosInstance.js`](file:///C:/Users/L.point/Desktop/codetrack/client/src/api/axiosInstance.js))**:
  - Uses `VITE_API_BASE_URL` or defaults to `'/api'` (which Vite proxies to `http://localhost:5000` in dev per [`vite.config.js`](file:///C:/Users/L.point/Desktop/codetrack/client/vite.config.js)).
  - `withCredentials: true` ensures the `httpOnly` `refreshToken` cookie is sent on cross-origin requests.
  - **Request Interceptor**: Reads module-scoped `accessToken` (initialized from `localStorage.getItem('accessToken')`) and sets `Authorization: Bearer <token>`.
  - **Response Interceptor**: On HTTP `401` (with `!originalRequest._retry`), sets `_retry = true`, calls `POST /auth/refresh` using raw `axios.post` (bypassing interceptors), stores the new `accessToken`, and replays `originalRequest`. If refresh fails, clears `accessToken` and emits `window.dispatchEvent(new Event('auth-unauthorized'))`.
- **API Modules ([`client/src/api/`](file:///C:/Users/L.point/Desktop/codetrack/client/src/api))**:
  - `authApi.js`: `registerUser`, `loginUser`, `logoutUser`, `getCurrentUser`, `linkHandle`, `updateUserSettings`.
  - `dashboardApi.js`: `getDashboardOverview`, `getHeatmapData`, `getRecentSubmissions`, `triggerSyncRefresh`, `getSyncStatus`.
  - `topicsApi.js`: `getTopicMastery`.
  - `roadmapApi.js`: `getRoadmap`, `regenerateRoadmap`.
  - `dailyProblemApi.js`: `getTodayProblem`, `skipTodayProblem`.
  - `progressApi.js`: `getProgressHistory`.

---

## 3. Backend Analysis

### 3.1 Server Initialization & Middleware Pipeline
- **Entry ([`server/src/server.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/server.js))**: Connects to MongoDB via `connectDB()`, initializes all 4 `node-cron` jobs, and starts the Express HTTP server on `env.PORT` (default `5000`), handling `EADDRINUSE` cleanly.
- **Environment Config ([`server/src/config/env.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/config/env.js))**: Loads `.env` via `dotenv` and validates via Zod `envSchema`. Exits process on validation error.
- **Database Config ([`server/src/config/db.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/config/db.js))**: Calls `dns.setServers(['8.8.8.8'])` at module load time, then connects to `env.MONGODB_URI` via `mongoose.connect`. Exits process on failure unless `env.NODE_ENV === 'test'`.
- **Express App ([`server/src/app.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/app.js))**:
  1. `helmet()` security headers.
  2. `cors({ origin: env.CLIENT_URL || 'http://localhost:3000', credentials: true })`.
  3. `express.json()`, `express.urlencoded({ extended: true })`, `cookieParser()`.
  4. `GET /api/health` health check endpoint.
  5. Route mounting under `/api/auth`, `/api/users`, `/api/sync`, `/api/dashboard`, `/api/topics`, `/api/roadmap`, `/api/daily-problem`, `/api/progress`.
  6. Centralized `errorHandler` middleware.

### 3.2 Middleware & Utilities
- **`protect` ([`authMiddleware.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/middleware/authMiddleware.js))**: Extracts JWT from `Authorization: Bearer <token>` header or `req.cookies.accessToken`, verifies with `env.JWT_ACCESS_SECRET`, loads `User.findById(decoded.id).select('-passwordHash')`, and attaches `req.user`. Differentiates `TokenExpiredError` (`401`, `'TOKEN_EXPIRED'`) from other invalid/missing tokens (`401`, `'UNAUTHORIZED'`).
- **`validateRequest(schema)` ([`validateRequest.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/middleware/validateRequest.js))**: Parses `{ body, query, params }` against a Zod schema, mutates `req.body/query/params` with parsed data, and forwards Zod validation failures to `next(new AppError(message, 400, 'VALIDATION_ERROR'))`.
- **Rate Limiters ([`rateLimiter.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/middleware/rateLimiter.js))**:
  - `authRateLimiter`: `20` requests per `15 minutes` per IP (applied to `/register` and `/login`).
  - `syncRateLimiter`: `1` request per `10 minutes`, keyed by `req.user?.id || req.ip` (applied to `POST /api/sync/refresh`).
- **Error Handling ([`errorHandler.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/middleware/errorHandler.js))**:
  - `AppError(message, statusCode, code)` marks `isOperational = true`.
  - `errorHandler` formats all errors as `{ error: { message, code, ...(development ? { stack } : {}) } }` and logs `>=500` via `logger.error` and `<500` via `logger.warn`.
- **Utilities**:
  - [`asyncHandler.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/utils/asyncHandler.js): Wraps async controllers to forward rejected promises to `next`.
  - [`logger.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/utils/logger.js): Winston logger outputting colorized console logs (`LOG_LEVEL || 'info'`).

### 3.3 Core Business Logic & Services

1. **Codeforces API Integration ([`codeforcesService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/codeforcesService.js))**:
   - `fetchWithRetry(url, retries = 3, backoff = 1000)`: Axios `GET` with 20s timeout and exponential backoff (`1s`, `2s`, `4s`). Checks `response.data.status === 'OK'` or throws on `'FAILED'`.
   - `getUserInfo(handle)`: Calls `/user.info?handles=...`, returns `result[0]`.
   - `getUserRating(handle)`: Calls `/user.rating?handle=...` (catches errors and returns `[]`). **Currently unused**.
   - `getUserStatus(handle, from = 1, count = 10000)`: Calls `/user.status`.
   - `getProblemset()`: Calls `/problemset.problems` with a **24-hour in-memory cache** (`cachedProblemset`), returning stale cache on API error if available.

2. **Data Sync Pipeline ([`syncService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/syncService.js))**:
   - `syncUserData(userId)`:
     1. Validates user exists and has a `verified` Codeforces handle.
     2. Creates a `SyncLog` with `status: 'partial'`.
     3. Calls `getUserInfo(cfHandle)` and updates `user.currentRating`, `user.maxRating`, `user.rank`.
     4. Calls `getUserStatus(cfHandle, 1, 10000)` and executes `Submission.bulkWrite` upserting on `{ userId, platform: 'codeforces', submissionId }` (`problemId = contestId + index`).
     5. Calls `recomputeTopicMasteryForUser(user._id)`.
     6. Attempts `generateRoadmapForUser(user._id)` and `getOrCreateDailyProblem(user._id)` (catching secondary errors as warnings so sync still succeeds).
     7. Marks `SyncLog` as `'success'` (or `'failed'` with `errorMessage` on error).

3. **Topic Mastery Scoring ([`masteryService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/masteryService.js))**:
   - Seeds 21 `COMMON_CF_TAGS` plus any additional lowercase tags found in the user's submissions.
   - Aggregates unique `problemId`s for `attemptedCount` and `solvedCount` (`verdict === 'OK'`), average `problemRating` of solved problems (where `problemRating > 0`), and `lastSolvedAt`.
   - `calculateMasteryScore({ solvedCount, attemptedCount, avgRatingSolved, lastSolvedAt, userMaxRating })` computes a `0–100` integer score:
     - **Volume (max 40)**: `min(solvedCount / 15, 1) * 40`
     - **Difficulty (max 35)**: `min(avgRatingSolved / max(userMaxRating || 1200, 800), 1) * 35`
     - **Recency (max 15)**: `15` if `<= 14 days` ago; `0` if `>= 90 days` ago or never solved; linear decay `(1 - (daysAgo - 14) / 76) * 15` between 14 and 90 days
     - **Accuracy (max 10)**: `(solvedCount / max(attemptedCount, 1)) * 10`
     - Clamped to `[0, 100]` and rounded.
   - `classifyMastery(score)`: `<25` -> `'Not Started / Very Weak'` (`red`), `<50` -> `'Weak'` (`orange`), `<75` -> `'Developing'` (`yellow`), `>=75` -> `'Strong'` (`green`).

4. **Roadmap Engine ([`roadmapService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/roadmapService.js))**:
   - Pulls `TopicMastery` sorted ascending by `masteryScore` and selects up to **4** lowest-scoring topics.
   - Fetches user's solved `problemId`s (`verdict: 'OK'`) and the cached Codeforces problemset.
   - For each focus topic, filters unsolved catalog problems matching the tag with `rating` in `[max(800, userRating - 50), userRating + 150]`, sorts ascending by rating, and picks up to 3 problems.
   - Falls back to synthetic placeholder problems (`1000A`, `1000B`) if no catalog matches exist or the CF API fails.
   - Attaches a coach tip from `COACH_TIPS` (15 predefined topics, or a generic tip) and persists a new `Roadmap` document.

5. **Daily Problem Engine ([`dailyProblemService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/dailyProblemService.js))**:
   - `getOrCreateDailyProblem(userId)` normalizes `today` to UTC midnight (`setUTCHours(0, 0, 0, 0)`). Returns existing `DailyProblem` if already created for today.
   - Target topic priority: `latestRoadmap.focusTopics[0].topic` -> lowest `TopicMastery.topic` -> `'implementation'`.
   - Filters `getProblemset()` for `targetTopic`, `rating` in `[max(800, userRating - 100), userRating + 200]`, excluding solved problems and `DailyProblem`s assigned in the last 30 days.
   - Picks a random candidate (or falls back to `4A` *Watermelon*, rating `800`) and stores it with `status: 'pending'`.
   - `skipDailyProblem(userId)` sets today's problem `status = 'skipped'` and `resolvedAt = new Date()`.

6. **Streak Calculation ([`streakService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/streakService.js))**:
   - Deduplicates solved submission dates by UTC `YYYY-MM-DD`, sorts chronologically, and scans consecutive day differences (`diffDays === 1`) for `longestStreak`.
   - `currentStreak` is only non-zero if the most recent solve date equals today (UTC) or yesterday (UTC).

7. **Email Service ([`emailService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/emailService.js))**:
   - Initializes a `nodemailer` transporter only if `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` are all set. Otherwise logs and returns `false`.
   - `sendWeeklyDigestEmail(user, _summaryData)` sends a simple HTML email with `user.name`, `user.currentRating`, and `user.rank`.

### 3.4 Scheduled Background Jobs & Seed Script
- **Cron Jobs (initialized in `server.js`)**:
  - `initDailySyncJob` ([`dailySyncJob.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/jobs/dailySyncJob.js)): `0 2 * * *` (02:00 UTC daily) — syncs all users with `handles.0` existing, pausing 1 second between users.
  - `initDailyProblemJob` ([`dailyProblemJob.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/jobs/dailyProblemJob.js)): `5 0 * * *` (00:05 UTC daily) — generates today's daily problem for every user.
  - `initWeeklyRoadmapJob` ([`weeklyRoadmapJob.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/jobs/weeklyRoadmapJob.js)): `0 3 * * 0` (03:00 UTC Sundays) — regenerates roadmaps for every user.
  - `initWeeklyDigestJob` ([`weeklyDigestJob.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/jobs/weeklyDigestJob.js)): `0 8 * * 1` (08:00 UTC Mondays) — sends digest emails to users with `emailDigestEnabled: true`.
- **Database Seeder ([`server/src/seed.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/seed.js))**:
  - Run via `npm run seed`. Creates/updates demo user `demo@codetrack.dev` (linked to handle `tourist`, rating `1550`/`1620`, `'Specialist'`), inserts synthetic `OK` submissions across 16 tags if `Submission` count is 0, then runs `recomputeTopicMasteryForUser`, `generateRoadmapForUser`, and `getOrCreateDailyProblem`.

---

## 4. Database Analysis

All models use Mongoose schemas with `{ timestamps: true }` (`createdAt`, `updatedAt`) in [`server/src/models/`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models).

### 4.1 Entity-Relationship Overview

```mermaid
erDiagram
    User ||--o{ Submission : "has many (userId)"
    User ||--o{ TopicMastery : "has many (userId)"
    User ||--o{ Roadmap : "has many (userId)"
    User ||--o{ DailyProblem : "has many (userId)"
    User ||--o{ SyncLog : "has many (userId)"

    User {
        ObjectId _id PK
        String name
        String email UK
        String passwordHash
        Array handles
        Number currentRating
        Number maxRating
        String rank
        String timezone
        Boolean emailDigestEnabled
        String theme
    }
    Submission {
        ObjectId _id PK
        ObjectId userId FK
        String platform
        String submissionId
        String problemId
        String problemName
        Array tags
        Number problemRating
        String verdict
        String language
        Date submittedAt
    }
    TopicMastery {
        ObjectId _id PK
        ObjectId userId FK
        String topic
        Number solvedCount
        Number attemptedCount
        Number avgRatingSolved
        Date lastSolvedAt
        Number masteryScore
        Date lastUpdated
    }
    Roadmap {
        ObjectId _id PK
        ObjectId userId FK
        Date generatedAt
        Number userRatingAtGeneration
        Array focusTopics
    }
    DailyProblem {
        ObjectId _id PK
        ObjectId userId FK
        Date date
        String problemId
        String name
        Number rating
        String topic
        String link
        String status
        Date resolvedAt
    }
    SyncLog {
        ObjectId _id PK
        ObjectId userId FK
        Date startedAt
        Date finishedAt
        String status
        Number newSubmissions
        String errorMessage
    }
```

### 4.2 Detailed Schema & Index Reference

| Model (File) | Fields & Constraints | Embedded Subdocuments | Indexes |
| :--- | :--- | :--- | :--- |
| **`User`** ([`User.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/User.js)) | `name` (String, req), `email` (String, req, unique, lowercase), `passwordHash` (String, req), `handles` (`[handleSchema]`), `currentRating` (0), `maxRating` (0), `rank` (`'Unrated'`), `timezone` (`'UTC'`), `emailDigestEnabled` (`true`), `theme` (`'light' \| 'dark'`, default `'light'`) | `handleSchema` (`_id: false`): `platform` (`['codeforces']`), `handle` (req), `verified` (`false`), `verifiedAt` (Date) | Unique index on `email` |
| **`Submission`** ([`Submission.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/Submission.js)) | `userId` (ObjectId ref `User`, req), `platform` (`'codeforces'`), `submissionId` (String, req), `problemId` (String, req), `problemName` (String, req), `tags` (`[String]`), `problemRating` (0), `verdict` (String, req), `language` (String), `submittedAt` (Date, req) | None | Single: `userId`, `tags`, `submittedAt`<br>Compound unique: `{ userId: 1, platform: 1, submissionId: 1 }` |
| **`TopicMastery`** ([`TopicMastery.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/TopicMastery.js)) | `userId` (ObjectId ref `User`, req), `topic` (String, req), `solvedCount` (0), `attemptedCount` (0), `avgRatingSolved` (0), `lastSolvedAt` (Date), `masteryScore` (0), `lastUpdated` (`Date.now`) | None | Single: `userId`<br>Compound unique: `{ userId: 1, topic: 1 }` |
| **`Roadmap`** ([`Roadmap.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/Roadmap.js)) | `userId` (ObjectId ref `User`, req), `generatedAt` (`Date.now`), `userRatingAtGeneration` (0), `focusTopics` (`[focusTopicSchema]`) | `focusTopicSchema` (`_id: false`): `topic`, `masteryScoreAtGeneration`, `reason`, `suggestedRatingMin`, `suggestedRatingMax`, `problems` (`[{ problemId, name, rating, link }]`), `tip` | Single: `userId` |
| **`DailyProblem`** ([`DailyProblem.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/DailyProblem.js)) | `userId` (ObjectId ref `User`, req), `date` (Date, req), `problemId` (req), `name` (req), `rating` (800), `topic` (req), `link` (req), `status` (`['pending', 'solved', 'skipped']`, default `'pending'`), `resolvedAt` (Date) | None | Single: `userId`, `date`<br>Compound unique: `{ userId: 1, date: 1 }` |
| **`SyncLog`** ([`SyncLog.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/SyncLog.js)) | `userId` (ObjectId ref `User`, req), `startedAt` (`Date.now`), `finishedAt` (Date), `status` (`['success', 'partial', 'failed']`, default `'partial'`), `newSubmissions` (0), `errorMessage` (String) | None | Single: `userId` |

### 4.3 Data Lifecycle (Create, Read, Update, Delete)
- **Create**:
  - `User`: created at `POST /api/auth/register`.
  - `Submission`, `TopicMastery`, `SyncLog`: created/upserted during `syncUserData()` (`bulkWrite` with `upsert: true` for `Submission`; `findOneAndUpdate(..., { upsert: true })` for `TopicMastery`; `SyncLog.create` per run).
  - `Roadmap`: inserted via `Roadmap.create()` on first `GET /api/roadmap`, manual `POST /api/roadmap/regenerate`, `syncUserData()`, and `weeklyRoadmapJob`. Historical roadmaps are retained (latest fetched via `.sort({ createdAt: -1 })`).
  - `DailyProblem`: inserted once per user per UTC day via `DailyProblem.create()`.
- **Read**: All dashboard, topic, roadmap, daily problem, sync status, and user queries filter strictly by `req.user._id`.
- **Update**: `User` rating/rank/handles updated on handle link & sync; `User` preferences updated via `PUT /api/users/settings`; `DailyProblem` `status` updated to `'skipped'` via `POST /api/daily-problem/skip`.
- **Delete**: **No delete endpoints or account/data deletion flows exist anywhere in the codebase.** Old Codeforces handles are replaced in-memory on `user.handles` array when linking a new handle (`userController.js`), without purging old `Submission` or `TopicMastery` records from a previously linked handle.

---

## 5. Authentication & User Roles

### 5.1 User Roles & Access Control
- **No Role-Based Access Control (RBAC)**: Verified via [`User.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/User.js) and [`authMiddleware.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/middleware/authMiddleware.js) that there is **only one implicit user role** (standard authenticated user). There is no `role` field on `User`, no admin/coach role, and no role-checking middleware.
- **Data Isolation**: Every protected controller queries strictly by `req.user._id`, preventing cross-user data access.
- **Handle-Linked Gate (Frontend Only)**: [`ProtectedRoute.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/layout/ProtectedRoute.jsx) checks `hasHandle` (`user?.handles?.some((h) => h.platform === 'codeforces' && h.verified)`). Authenticated users without a verified handle are redirected to `/link-handle` on the frontend, though backend routes do not enforce handle presence (except `syncUserData`, which throws if no verified handle exists).

### 5.2 Registration, Login, Token Management & Logout Flow
- **Password Hashing**: `bcryptjs` with salt rounds `12` (`authController.js`).
- **Tokens**:
  - **Access Token**: JWT signed with `env.JWT_ACCESS_SECRET`, payload `{ id: user._id }`, expires in `env.JWT_ACCESS_EXPIRES_IN` (default `'15m'`). Sent in JSON response body (`{ user, accessToken }`), stored in `localStorage.accessToken` + module variable in `axiosInstance.js`, and transmitted as `Authorization: Bearer <token>`. (`protect` also accepts `req.cookies.accessToken`, though the server never sets that cookie.)
  - **Refresh Token**: JWT signed with `env.JWT_REFRESH_SECRET`, payload `{ id: user._id }`, expires in `env.JWT_REFRESH_EXPIRES_IN` (default `'7d'`). Sent as an `httpOnly` cookie named `refreshToken` (`secure: env.NODE_ENV === 'production'`, `sameSite: 'lax'`, `maxAge: 7 days`).
- **Silent Refresh**: On a `401` API response, `axiosInstance.js` calls `POST /api/auth/refresh` (with `refreshToken` cookie) to obtain a fresh `accessToken` (without rotating the `refreshToken` cookie) and retries the failed request.
- **Logout**: `POST /api/auth/logout` clears the `refreshToken` cookie; client `useAuth().logout()` dispatches Redux `logout()` and removes `localStorage.accessToken`.

---

## 6. Complete Feature Mapping

| Feature | What It Does | Frontend Files | Backend Files | DB Models | Complete Workflow |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Auth & Session Hydration** | Account creation, login, silent JWT refresh, logout, initial `/users/me` hydration | `App.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, `authSlice.js`, `authApi.js`, `axiosInstance.js`, `useAuth.js`, `ProtectedRoute.jsx` | `authRoutes.js`, `authController.js`, `userRoutes.js`, `userController.js`, `authMiddleware.js`, `rateLimiter.js`, `validateRequest.js` | `User` | Form validated with Zod -> POST `/auth/login` or `/register` -> sets `refreshToken` cookie & returns `accessToken` + `user` -> `setCredentials` stores token -> `App.jsx` hydrates via `/users/me` on reload -> `401` triggers `/auth/refresh`. |
| **2. Codeforces Handle Linking** | Links a Codeforces handle, fetches rating/rank, and kicks off initial sync | `LinkHandlePage.jsx`, `authApi.js`, `useAuth.js`, `useSyncStatus.js` | `userRoutes.js`, `userController.js`, `codeforcesService.js`, `syncService.js` | `User`, `SyncLog`, `Submission`, `TopicMastery`, `Roadmap`, `DailyProblem` | User submits handle -> `POST /users/link-handle` calls `getUserInfo(handle)` -> saves `handles[]` (`verified: true`), `currentRating`, `maxRating`, `rank` -> fires async `syncUserData()` -> UI also calls `triggerSync()` before navigating to `/dashboard`. |
| **3. Manual & Scheduled Sync** | Pulls up to 10,000 CF submissions, recomputes mastery, updates roadmap & daily problem | `Navbar.jsx`, `DashboardPage.jsx`, `useSyncStatus.js`, `dashboardApi.js` | `syncRoutes.js`, `syncController.js`, `syncService.js`, `codeforcesService.js`, `dailySyncJob.js`, `rateLimiter.js` | `User`, `Submission`, `SyncLog`, `TopicMastery`, `Roadmap`, `DailyProblem` | User clicks Sync (or cron runs at 02:00 UTC) -> `POST /sync/refresh` (1 req / 10 min) -> fetches CF info & submissions -> bulk-upserts `Submission` -> recomputes `TopicMastery` -> regenerates `Roadmap` & ensures `DailyProblem` -> updates `SyncLog` -> FE polls `/sync/status` & invalidates 7 queries. |
| **4. Profile Dashboard** | Shows 6 KPI cards, 12-month heatmap, rating line chart (stubbed), recent 20 submissions | `DashboardPage.jsx`, `StatsGrid.jsx`, `SubmissionHeatmap.jsx`, `RatingLineChart.jsx`, `RecentSubmissionsTable.jsx`, `dashboardApi.js` | `dashboardRoutes.js`, `dashboardController.js`, `streakService.js` | `User`, `Submission` | Parallel React Query calls to `/dashboard/overview`, `/dashboard/heatmap`, `/dashboard/recent-submissions?limit=20` -> aggregates OK counts, acceptance rate, streaks (`calculateStreaks`), 1-year `$dateToString` heatmap, and latest 20 submissions. |
| **5. Topic Mastery Breakdown** | Computes & displays 0–100 skill scores, radar chart, sortable/filterable table, and detail drawer | `TopicsPage.jsx`, `TopicRadarChart.jsx`, `TopicTable.jsx`, `TopicDetailDrawer.jsx`, `MasteryLegend.jsx`, `topicsApi.js` | `topicRoutes.js`, `topicController.js`, `masteryService.js` | `TopicMastery`, `Submission`, `User` | `GET /topics/mastery` fetches sorted `TopicMastery` docs and enriches each with `classifyMastery(score)` label & color -> FE renders `TopicRadarChart` (top 8), interactive `TopicTable`, and slide-over `TopicDetailDrawer`. |
| **6. Improvement Roadmap** | Recommends 4 weak focus topics with rating range, 3 unsolved CF problems each, and coach tips | `RoadmapPage.jsx`, `RoadmapTimeline.jsx`, `FocusTopicCard.jsx`, `Modal.jsx`, `roadmapApi.js` | `roadmapRoutes.js`, `roadmapController.js`, `roadmapService.js`, `codeforcesService.js`, `weeklyRoadmapJob.js` | `Roadmap`, `TopicMastery`, `Submission`, `User` | `GET /roadmap` returns latest `Roadmap` (or generates one if absent); `POST /roadmap/regenerate` (or Sunday 03:00 UTC cron) runs `generateRoadmapForUser` -> selects 4 lowest topics -> matches cached CF problemset -> stores `Roadmap`. |
| **7. Problem of the Day** | Assigns 1 targeted daily problem and allows skipping it | `TodayProblemCard.jsx`, `DashboardPage.jsx`, `dailyProblemApi.js` | `dailyProblemRoutes.js`, `dailyProblemController.js`, `dailyProblemService.js`, `dailyProblemJob.js` | `DailyProblem`, `Roadmap`, `TopicMastery`, `Submission`, `User` | `GET /daily-problem/today` (or 00:05 UTC cron) creates/fetches `DailyProblem` for UTC midnight using top roadmap topic & 30-day dedup -> `POST /daily-problem/skip` sets `status: 'skipped'`. |
| **8. Progress History & Milestones** | Displays timeframe selector, projection banner, trend charts, and milestone badges | `ProgressHistoryPage.jsx`, `TrendAreaChart.jsx`, `progressApi.js` | `progressRoutes.js`, `progressController.js` | `User` (only `maxRating`/`currentRating` read) | `GET /progress/history?range=...` returns empty chart arrays, partially evaluated `milestones[]`, and static `+100 / 4 weeks` projection. |
| **9. Settings & Weekly Email Digest** | Manages theme, email digest opt-in, and sends Monday digest emails | `SettingsPage.jsx`, `ThemeToggle.jsx`, `useTheme.js`, `uiSlice.js`, `authApi.js` | `userRoutes.js`, `userController.js`, `emailService.js`, `weeklyDigestJob.js` | `User` | `SettingsPage` toggles `ui.theme` locally and calls `PUT /users/settings` (`emailDigestEnabled`, `theme`) -> Monday 08:00 UTC cron queries `emailDigestEnabled: true` and emails via `nodemailer` if SMTP is configured. |

---

## 7. Project Architecture

### 7.1 High-Level System Architecture

```mermaid
flowchart TB
    subgraph Client["Frontend (React 18 + Vite)"]
        Pages["Pages (Landing, Auth, Dashboard, Topics, Roadmap, Progress, Settings)"]
        State["Redux Toolkit (auth, ui) + TanStack Query"]
        Axios["Axios Instance (Bearer + 401 Refresh Interceptor)"]
        Pages --> State
        Pages --> Axios
    end

    subgraph Server["Backend (Node.js + Express)"]
        Routes["Express Routes + Rate Limiters + Zod Validation"]
        AuthMW["protect Middleware (JWT Verification)"]
        Controllers["Controllers (asyncHandler)"]
        Services["Services (sync, mastery, roadmap, dailyProblem, streak, email, codeforces)"]
        Jobs["node-cron Jobs (Daily Sync, Daily Problem, Weekly Roadmap, Weekly Digest)"]
        Routes --> AuthMW --> Controllers --> Services
        Jobs --> Services
    end

    subgraph External["External & Persistence"]
        Mongo["MongoDB (6 Mongoose Models)"]
        CF["Codeforces Public API"]
        SMTP["SMTP Server (Optional)"]
    end

    Axios -->|"HTTP/REST + httpOnly Refresh Cookie"| Routes
    Services --> Mongo
    Services -->|"axios + retry + 24h problemset cache"| CF
    Services -->|"nodemailer"| SMTP
```

### 7.2 Auth Refresh & Codeforces Sync Data Flows

```mermaid
sequenceDiagram
    participant U as User / Browser
    participant AX as Axios Interceptor
    participant API as Express API
    participant CF as Codeforces API
    participant DB as MongoDB

    Note over U,API: Protected Request & Silent Token Refresh
    U->>AX: Request protected endpoint
    AX->>API: GET /api/dashboard/overview (Bearer accessToken)
    API-->>AX: 401 TOKEN_EXPIRED
    AX->>API: POST /api/auth/refresh (httpOnly refreshToken cookie)
    API->>DB: User.findById(decoded.id)
    API-->>AX: 200 { accessToken }
    AX->>API: Retry original request with new Bearer token
    API-->>U: 200 Dashboard JSON

    Note over U,DB: Manual Codeforces Sync Pipeline
    U->>API: POST /api/sync/refresh (syncRateLimiter)
    API->>DB: Create SyncLog (status: partial)
    API->>CF: GET /user.info & /user.status (count=10000)
    CF-->>API: User rating/rank + submissions
    API->>DB: Update User + bulkWrite Submission (upsert)
    API->>DB: Recompute & upsert TopicMastery (4-factor formula)
    API->>CF: GET /problemset.problems (24h cached)
    API->>DB: Create Roadmap + getOrCreate DailyProblem
    API->>DB: Update SyncLog (status: success)
    API-->>U: 200 { syncLog }
```

### 7.3 Key Module Dependencies
- **`syncService.js`** is the central orchestrator on the backend: it depends on `User`, `Submission`, `SyncLog`, `codeforcesService`, `masteryService`, `roadmapService`, and `dailyProblemService`.
- **`codeforcesService.js`** is the sole gateway to Codeforces; `userController` (`linkHandle`), `syncService`, `roadmapService`, and `dailyProblemService` all depend on it.
- **`useSyncStatus.js`** is the frontend sync coordinator: used by `Navbar.jsx`, `DashboardPage.jsx`, and `LinkHandlePage.jsx`, and invalidates all 7 primary React Query caches upon completion.

---

## 8. Current Project Status

> All items below are **verified directly from source code** unless explicitly marked as inferred.

### 8.1 Fully Implemented Features
- User registration, bcrypt password hashing (12 rounds), login, JWT access + `httpOnly` refresh cookie flow, silent refresh interceptor, and logout.
- Codeforces handle lookup via `user.info` and linking to `User.handles`.
- Full submission ingestion (up to 10,000 submissions), deduplicated bulk upsert into `Submission`, and `SyncLog` tracking.
- 4-factor `TopicMastery` computation (`calculateMasteryScore`), classification, radar chart, sortable/filterable `TopicTable`, and `TopicDetailDrawer`.
- Personalized `Roadmap` generation (4 weakest topics, rating-band filtering, coach tips, problem links) and manual regeneration modal.
- Daily problem generation (`getOrCreateDailyProblem`) with 30-day deduplication and `skipTodayProblem`.
- Dashboard KPI stats (`StatsGrid`), UTC solve streaks (`streakService`), 365-day `SubmissionHeatmap`, and `RecentSubmissionsTable`.
- 4 `node-cron` background jobs and `seed.js` CLI database seeder.

### 8.2 Partially Implemented Features
- **Settings Management (`SettingsPage.jsx` / `userController.js`)**: `emailDigestEnabled` and `theme` can be saved, and the backend also supports `timezone` (`userController.js`), but `SettingsPage.jsx` has **no input for `timezone`**, and there is no way to update `name`, `email`, `password`, or unlink a handle.
- **Light/Dark Theme (`ThemeToggle.jsx` / `useTheme.js`)**: Toggles the `.dark` class on `<html>`, but pages and components hardcode dark colors (`bg-[#070c18]`, `bg-slate-950`, `text-slate-100`) without `dark:` variants. Additionally, `User.theme` defaults to `'light'` in `User.js`, while `uiSlice.js` defaults to `'dark'`, and login never syncs `user.theme` into Redux.
- **Weekly Email Digest (`emailService.js` / `weeklyDigestJob.js`)**: `sendWeeklyDigestEmail(user, _summaryData)` ignores `_summaryData` and only renders `currentRating` and `rank`; `weeklyDigestJob.js` passes `{}`.
- **Mobile Sidebar Toggle (`Navbar.jsx` / `uiSlice.js`)**: `Navbar` defines `onToggleSidebar`, and `uiSlice` defines `sidebarOpen`/`toggleSidebar`, but no page passes `onToggleSidebar` to `<Navbar />` and every page hardcodes `<Sidebar isOpen={true} />`.
- **Daily Problem Resolution (`DailyProblem.js` / `TodayProblemCard.jsx`)**: Schema and UI support `status: 'solved'`, yet **nothing ever transitions a `DailyProblem` to `'solved'`** (no endpoint to mark solved, and `syncService.js` does not mark `DailyProblem` as solved when an `OK` submission matches `problemId`).
- **Test Suites**: Only `mastery.test.js` tests real business logic (2 unit tests). `auth.test.js` only tests `GET /api/health`, `roadmap.test.js` asserts `expect(true).toBe(true)`, and `client` has Vitest configured (`setup.js`) with zero test files.

### 8.3 Unimplemented / Placeholder Features
- **Dashboard Rating History (`dashboardController.js`)**: Hardcoded to `ratingHistory: [], // Populated in step 4`. `codeforcesService.getUserRating()` is implemented but never called, so `RatingLineChart` always shows empty state.
- **Progress History Analytics (`progressController.js`)**: `GET /api/progress/history` returns hardcoded empty arrays (`solvedOverTime: []`, `ratingOverTime: []`, `topicsPracticedOverTime: []`). Milestones `first_solve` (`achieved: true`), `solve_50` (`false`), and `solve_100` (`false`) are hardcoded rather than computed from `Submission`. `projection` is hardcoded to `{ targetRating: (req.user.currentRating || 1200) + 100, estimatedWeeks: 4 }`.
- **Forgot Password (`LoginPage.jsx`)**: Static `<span>Forgot password?</span>` with no click handler, modal, route, or backend reset flow.

### 8.4 Known Bugs & Potential Issues (Static Inspection)
1. **`passwordHash` Leaked in `PUT /api/users/settings` (`userController.js:53-63`)**: `updateSettings` queries `User.findById(req.user._id)` without `.select('-passwordHash')` and returns `res.json({ user })` directly, exposing the user's bcrypt hash to the client and storing it in Redux.
2. **Duplicate Concurrent Sync on Onboarding (`userController.js:46` + `LinkHandlePage.jsx:42`)**: `linkHandle` fires `syncUserData()` asynchronously in the background; immediately afterward, clicking "Continue to Dashboard" in `LinkHandlePage` calls `triggerSync()` (`POST /api/sync/refresh`), running a second concurrent `syncUserData()`. Both can race on `TopicMastery`, `Roadmap`, and `DailyProblem.create` (risking an `E11000` duplicate-key error on `{ userId, date }`).
3. **Total Solved Counts Duplicate Submissions (`dashboardController.js:9`)**: `Submission.countDocuments({ userId, verdict: 'OK' })` counts every `OK` submission rather than distinct `problemId`s (unlike `masteryService.js`), inflating `totalSolved` when a problem is submitted multiple times.
4. **Submission Sync Cap (`syncService.js:37`)**: `getUserStatus(cfHandle, 1, 10000)` only fetches the most recent 10,000 submissions; accounts with >10,000 submissions lose older history.
5. **No Input Validation on `PUT /api/users/settings` (`userRoutes.js:18`)**: Missing `validateRequest(...)` middleware; invalid `theme` values hit Mongoose validation rather than returning a structured 400 Zod `VALIDATION_ERROR`.
6. **Switching Handles Retains Old Handle's Data (`userController.js:30`)**: Linking a new Codeforces handle replaces `user.handles` entry but leaves prior `Submission`, `TopicMastery`, `Roadmap`, and `DailyProblem` records in MongoDB.
7. **Timezone Ignored in Streaks & Daily Problems (`streakService.js`, `dailyProblemService.js`)**: Both hardcode UTC date boundaries instead of respecting `user.timezone`.
8. **Hardcoded Fallback Problem IDs**: `roadmapService.js` falls back to `1000A`/`1000B` (may not match the topic or rating), and `dailyProblemService.js` falls back to `4A Watermelon`.
9. **Unbounded `Roadmap` History Growth**: `generateRoadmapForUser` always inserts a new `Roadmap` document without pruning older ones.
10. **Router Anti-Pattern (`ProtectedRoute.jsx:22`)**: Uses `window.location.pathname !== '/link-handle'` instead of React Router's `useLocation()`.

### 8.5 Duplicate or Unused Code
- **Client**:
  - [`client/src/utils/streakCalculator.js`](file:///C:/Users/L.point/Desktop/codetrack/client/src/utils/streakCalculator.js) (`calculateClientStreaks`) — unused anywhere.
  - [`client/src/styles/themeTokens.js`](file:///C:/Users/L.point/Desktop/codetrack/client/src/styles/themeTokens.js) (`themeTokens`) — unused anywhere.
  - [`client/src/components/common/EmptyState.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/common/EmptyState.jsx) — unused anywhere.
  - `uiSlice.js` (`sidebarOpen`, `toggleSidebar`) — never consumed.
  - Unused imports in `router.jsx` (`Navigate`), `ProtectedRoute.jsx` (`user`), `Navbar.jsx` (`Sparkles`), `LandingPage.jsx` (`Trophy`, `ShieldCheck`, `Flame`), `DashboardPage.jsx` (`Trophy`, `Flame`, `Target`, `Sparkles`), `TodayProblemCard.jsx` (`CheckCircle2`, `AlertCircle`), `FocusTopicCard.jsx` (`Badge`, `Target`, `CheckCircle2`), `TopicDetailDrawer.jsx` (`CheckCircle`), `TopicTable.jsx` (`Badge`), `RoadmapPage.jsx` (`RefreshCw`, `Card`), `ProgressHistoryPage.jsx` (`TrendingUp`, `Award`, `HelpCircle`, `Badge`), `SettingsPage.jsx` (`Settings`, `Shield`, `RefreshCw`).
- **Server**:
  - `codeforcesService.js` -> `getUserRating` — defined and exported, never called.
  - `server/tests/auth.test.js` -> unused `jest` import.

### 8.6 Security Concerns
1. **Committed Database Credentials in `README.md` (`README.md:59`)**: The root `README.md` contains a hardcoded MongoDB Atlas connection string with embedded username and password in its Environment Variables Reference table. *(Credentials intentionally omitted here; rotate those database credentials and scrub git history if repo is public.)*
2. **Insecure Default JWT Secrets (`server/src/config/env.js:11-12`)**: `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` provide hardcoded `.default(...)` strings in Zod rather than failing startup in production when unset.
3. **`passwordHash` Exposure (`userController.js:53-63`)**: `PUT /api/users/settings` returns `passwordHash` in the JSON response.
4. **No Codeforces Handle Ownership Verification (`userController.js:12-51`)**: `linkHandle` immediately sets `verified: true` for any valid Codeforces handle without challenge-response verification (e.g., asking the user to submit a compilation error or update profile bio). Multiple accounts can also claim the same handle.
5. **Access Token in `localStorage` (`axiosInstance.js:8-17`)**: `accessToken` is persisted in `localStorage`, exposing it to XSS attacks.
6. **Rate-Limiting Coverage (`rateLimiter.js`, `authRoutes.js`)**: `authRateLimiter` protects `/register` and `/login`, but `/refresh` and `/logout` have no rate limiter; `syncRateLimiter` uses an in-memory store (resets on restart, single-instance only); general API routes have no rate limiter.
7. **No Refresh Token Rotation / Revocation**: `POST /api/auth/refresh` issues new access tokens without rotating or revoking refresh tokens against a server-side store/allowlist.

---

## 9. API Documentation

Base URL (dev): `http://localhost:5000/api` (proxied via Vite `/api` on port `3000`).  
All protected endpoints require `Authorization: Bearer <accessToken>` (or `accessToken` cookie). Error responses follow `{ error: { message, code } }`.

| Method | Endpoint | Purpose | Auth | Required Params / Body | Response Structure | Related FE Page / Feature |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Server health check | Public | None | `{ status: "OK", app: "CP Coach API", timestamp }` | Server test (`auth.test.js`) |
| `POST` | `/api/auth/register` | Create user account & issue tokens | Public (20/15m IP limit) | Body: `{ name (>=2), email, password (>=6) }` | `201`: `{ user, accessToken }` + `refreshToken` httpOnly cookie | `RegisterPage.jsx` |
| `POST` | `/api/auth/login` | Authenticate user & issue tokens | Public (20/15m IP limit) | Body: `{ email, password }` | `200`: `{ user, accessToken }` + `refreshToken` httpOnly cookie | `LoginPage.jsx` |
| `POST` | `/api/auth/refresh` | Refresh expired access token | `refreshToken` cookie | Cookie: `refreshToken` | `200`: `{ accessToken }` | `axiosInstance.js` interceptor |
| `POST` | `/api/auth/logout` | Clear `refreshToken` cookie | Public | None | `200`: `{ message: "Successfully logged out" }` | `Navbar.jsx`, `SettingsPage.jsx` (`useAuth`) |
| `GET` | `/api/users/me` | Fetch authenticated user profile | `protect` | None | `200`: `{ user }` (excludes `passwordHash`) | `App.jsx` auth hydration |
| `POST` | `/api/users/link-handle` | Verify & link CF handle; start background sync | `protect` | Body: `{ handle }` (non-empty) | `200`: `{ user }` | `LinkHandlePage.jsx` |
| `PUT` | `/api/users/settings` | Update theme, email digest, timezone | `protect` | Body: `{ theme?, emailDigestEnabled?, timezone? }` | `200`: `{ user }` *(Bug: currently includes `passwordHash`)* | `SettingsPage.jsx` |
| `POST` | `/api/sync/refresh` | Trigger full CF sync & recompute scores/roadmap | `protect` (1/10m user limit) | None (requires verified handle) | `200`: `{ syncLog }` | `Navbar.jsx`, `DashboardPage.jsx`, `LinkHandlePage.jsx` |
| `GET` | `/api/sync/status` | Get last sync timestamp and status | `protect` | None | `200`: `{ lastSyncedAt, status }` (`status`: `'success' \| 'partial' \| 'failed' \| 'never_synced'`) | `useSyncStatus.js`, `DashboardPage.jsx` |
| `GET` | `/api/dashboard/overview` | Get KPI stats, streaks, and rating history | `protect` | None | `200`: `{ stats: { currentRating, maxRating, rank, totalSolved, totalSubmissions, acceptanceRate, currentStreak, longestStreak }, ratingHistory: [] }` | `DashboardPage.jsx` (`StatsGrid`, `RatingLineChart`) |
| `GET` | `/api/dashboard/heatmap` | Get daily `OK` solve counts for past 12 months | `protect` | None | `200`: `{ days: [{ date: "YYYY-MM-DD", count }] }` | `DashboardPage.jsx` (`SubmissionHeatmap`) |
| `GET` | `/api/dashboard/recent-submissions` | Get latest synced submissions | `protect` | Query: `?limit=20` (optional) | `200`: `{ submissions: Submission[] }` | `DashboardPage.jsx` (`RecentSubmissionsTable`) |
| `GET` | `/api/topics/mastery` | Get all topic mastery scores sorted ascending | `protect` | None | `200`: `{ topics: [{ topic, solvedCount, attemptedCount, avgRatingSolved, masteryScore, lastSolvedAt, classification, color }] }` | `TopicsPage.jsx` (`TopicRadarChart`, `TopicTable`) |
| `GET` | `/api/roadmap` | Get latest roadmap (auto-creates if none exists) | `protect` | None | `200`: `{ roadmap }` | `RoadmapPage.jsx` (`RoadmapTimeline`) |
| `POST` | `/api/roadmap/regenerate` | Force-generate a new roadmap from current mastery | `protect` | None | `200`: `{ roadmap }` | `RoadmapPage.jsx` (Confirmation Modal) |
| `GET` | `/api/daily-problem/today` | Get or create today's (UTC) problem of the day | `protect` | None | `200`: `{ dailyProblem }` | `DashboardPage.jsx` (`TodayProblemCard`) |
| `POST` | `/api/daily-problem/skip` | Mark today's daily problem as `'skipped'` | `protect` | None | `200`: `{ dailyProblem }` | `DashboardPage.jsx` (`TodayProblemCard`) |
| `GET` | `/api/progress/history` | Get progress trends, milestones & projection | `protect` | Query: `?range=month` (`week`/`month`/`year`) | `200`: `{ range, solvedOverTime: [], ratingOverTime: [], topicsPracticedOverTime: [], milestones, projection }` | `ProgressHistoryPage.jsx` |

---

## 10. Executive Summary & Key Files Index

### Executive Summary
CodeTrack (CP Coach) is a cleanly structured MERN-style application (React 18 + Vite + Redux Toolkit + TanStack Query frontend; Express + Mongoose + node-cron backend) that integrates with the Codeforces Public API to deliver automated submission syncing, a 4-factor topic mastery engine, a personalized weakness-targeted improvement roadmap, and a daily target problem. Core authentication, syncing, topic mastery scoring, roadmap generation, daily problems, and dashboard KPIs/heatmaps are operational. However, **rating history on the dashboard (`ratingHistory: []`) and trend charts/solve milestones in `/progress` remain unimplemented stubs**, **daily problems never auto-transition to `'solved'`**, **mobile sidebar toggling and light theme styling are incomplete**, and **several security/bug fixes are needed** (removing committed MongoDB credentials from `README.md`, stripping `passwordHash` from `PUT /api/users/settings`, enforcing required JWT secrets in production, and resolving the double-sync race on onboarding).

### Important Files to Inspect When Modifying Each Major Feature

- **Authentication & User Profile**:
  - [`server/src/controllers/authController.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/controllers/authController.js), [`server/src/middleware/authMiddleware.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/middleware/authMiddleware.js), [`server/src/routes/authRoutes.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/routes/authRoutes.js), [`server/src/controllers/userController.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/controllers/userController.js), [`server/src/models/User.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/User.js)
  - [`client/src/api/axiosInstance.js`](file:///C:/Users/L.point/Desktop/codetrack/client/src/api/axiosInstance.js), [`client/src/features/authSlice.js`](file:///C:/Users/L.point/Desktop/codetrack/client/src/features/authSlice.js), [`client/src/components/layout/ProtectedRoute.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/layout/ProtectedRoute.jsx), [`client/src/pages/LoginPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/LoginPage.jsx), [`client/src/pages/LinkHandlePage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/LinkHandlePage.jsx)
- **Codeforces Sync & Cron Jobs**:
  - [`server/src/services/codeforcesService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/codeforcesService.js), [`server/src/services/syncService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/syncService.js), [`server/src/models/Submission.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/Submission.js), [`server/src/models/SyncLog.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/SyncLog.js), [`server/src/jobs/dailySyncJob.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/jobs/dailySyncJob.js)
  - [`client/src/hooks/useSyncStatus.js`](file:///C:/Users/L.point/Desktop/codetrack/client/src/hooks/useSyncStatus.js)
- **Dashboard & Rating History**:
  - [`server/src/controllers/dashboardController.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/controllers/dashboardController.js), [`server/src/services/streakService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/streakService.js)
  - [`client/src/pages/DashboardPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/DashboardPage.jsx), [`client/src/components/dashboard/StatsGrid.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/dashboard/StatsGrid.jsx), [`client/src/components/charts/SubmissionHeatmap.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/charts/SubmissionHeatmap.jsx), [`client/src/components/charts/RatingLineChart.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/charts/RatingLineChart.jsx)
- **Topic Mastery**:
  - [`server/src/services/masteryService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/masteryService.js), [`server/src/controllers/topicController.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/controllers/topicController.js), [`server/src/models/TopicMastery.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/TopicMastery.js)
  - [`client/src/pages/TopicsPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/TopicsPage.jsx), [`client/src/components/topics/TopicTable.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/topics/TopicTable.jsx), [`client/src/components/topics/TopicDetailDrawer.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/topics/TopicDetailDrawer.jsx), [`client/src/components/charts/TopicRadarChart.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/charts/TopicRadarChart.jsx)
- **Improvement Roadmap & Daily Problem**:
  - [`server/src/services/roadmapService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/roadmapService.js), [`server/src/models/Roadmap.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/Roadmap.js), [`server/src/services/dailyProblemService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/dailyProblemService.js), [`server/src/models/DailyProblem.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/models/DailyProblem.js)
  - [`client/src/pages/RoadmapPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/RoadmapPage.jsx), [`client/src/components/roadmap/FocusTopicCard.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/roadmap/FocusTopicCard.jsx), [`client/src/components/dashboard/TodayProblemCard.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/components/dashboard/TodayProblemCard.jsx)
- **Progress Analytics, Settings & Email Digests**:
  - [`server/src/controllers/progressController.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/controllers/progressController.js), [`server/src/services/emailService.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/services/emailService.js), [`server/src/jobs/weeklyDigestJob.js`](file:///C:/Users/L.point/Desktop/codetrack/server/src/jobs/weeklyDigestJob.js)
  - [`client/src/pages/ProgressHistoryPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/ProgressHistoryPage.jsx), [`client/src/pages/SettingsPage.jsx`](file:///C:/Users/L.point/Desktop/codetrack/client/src/pages/SettingsPage.jsx), [`client/src/hooks/useTheme.js`](file:///C:/Users/L.point/Desktop/codetrack/client/src/hooks/useTheme.js)
