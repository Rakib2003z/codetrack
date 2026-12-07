# CP Coach — Online Judge Progress & Guidance Platform

CP Coach links to a user's Codeforces account and public submission history to convert raw solve statistics into actionable skill breakdowns, personalized improvement roadmaps, and daily target problems.

---

## 🏗 System Architecture (ASCII Diagram)

```
                       +-----------------------------------+
                       |         React 18 + Vite           |
                       | (Tailwind CSS, TanStack Query,   |
                       |  Redux Toolkit, Recharts)         |
                       +-----------------+-----------------+
                                         |
                                         | HTTP / REST (JWT Cookies & Bearer)
                                         v
                       +-----------------+-----------------+
                                Node.js + Express.js Server    |
                       | (Routes -> Controllers ->         |
                       |  Services -> Mongoose Models)     |
                       +--------+----------------+---------+
                                |                |
             MongoDB Queries    |                | External REST API
                                v                v
                     +----------+---+   +--------+----------+
                     | MongoDB      |   | Codeforces Public |
                     | Database     |   | API               |
                     +--------------+   +-------------------+
```

---

## 🚀 Key Features

1. **Profile Dashboard**: Real-time stats (rating, rank, contest history, streaks, 12-month submission heatmap).
2. **Topic Mastery Breakdown**: Numeric 0–100 score for each tag based on solve volume, rating ceiling, recency decay, and accuracy.
3. **Personalized Improvement Roadmap**: Weekly automated recommendation engine surfacing 3–5 focus topics near the user's rating ceiling with problem suggestions and coach tips.
4. **Problem of the Day**: Targeted daily problem automatically selected to improve the user's lowest-mastery topic.
5. **Progress Analytics & Projections**: Long-term rating projections and unlocked milestone badges.

---

## ⚙️ Environment Variables Reference

### Client Environment Variables (`client/.env`)

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base URL for the Express API | `http://localhost:5000/api` |

### Server Environment Variables (`server/.env`)

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | Environment mode (`development` / `production` / `test`) | `development` |
| `CLIENT_URL` | Frontend origin for CORS policy | `http://localhost:3000` |
| `MONGODB_URI` | MongoDB Connection String | `mongodb+srv://<username>:<password>@<cluster-url>/codetrack` |
| `JWT_ACCESS_SECRET` | Secret key for access token signing | (Required in production) |
| `JWT_REFRESH_SECRET` | Secret key for refresh token signing | (Required in production) |
| `JWT_ACCESS_EXPIRES_IN` | Access token lifetime | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime | `7d` |
| `SMTP_HOST` | Mail server host (optional) | - |
| `SMTP_PORT` | Mail server port (optional) | `587` |
| `SMTP_USER` | Mail server username (optional) | - |
| `SMTP_PASS` | Mail server password (optional) | - |
| `EMAIL_FROM` | Sender address for weekly digests | `"CP Coach <noreply@cpcoach.dev>"` |

---

## 💻 Local Quickstart

### Prerequisites
- Node.js >= 18
- npm >= 9
- MongoDB instance running locally or MongoDB Atlas.

### 1. Install Dependencies
```bash
cd client && npm install
cd ../server && npm install
```

### 2. Seed Database (Optional)
```bash
cd server && npm run seed
```

### 3. Run Server
```bash
cd server && npm run dev
```

### 4. Run Client
```bash
cd client && npm run dev
```
Navigate to `http://localhost:3000` in your web browser.
