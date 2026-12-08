# PADAM — Movie Ratings & Reviews

**Tagline:** *Watch. Rate. Review.*

PADAM is a full-stack movie rating and review web application designed with a dark cinematic editorial aesthetic. Users can explore curated films, search and filter by genre or rating, create authenticated accounts, publish ratings (1–10) and reviews, manage their own reviews, and track their review history from their profile.

---

## Objectives

- Deliver a clean, responsive, cinema-grade interface for discovering movies and reading authentic community critiques.
- Enforce secure user authentication and authorization with hashed passwords and JSON Web Tokens (JWT).
- Persist users and reviews in MongoDB with database-level uniqueness constraints (one review per user per movie) and automatic average rating recalculation.
- Maintain a modular codebase ready for production deployment on **Vercel** (frontend), **Render** (backend), and **MongoDB Atlas** (database).

---

## Features

- **Curated Movie Catalog & Dynamic Homepage**: Featured spotlight films, live Top Rated rankings driven by real review averages, and recently reviewed movies.
- **Explore Movies**: Real-time search by title, director, or genre; genre filter pills (`Action`, `Drama`, `Thriller`, `Sci-Fi`, `Comedy`, `Crime`, `Romance`, and more); sorting by Highest/Lowest Rated and Newest/Oldest Releases.
- **Movie Details**: Widescreen cinematic backdrops, full synopsis, metadata, live average rating (`X.X/10` or `Not Rated Yet`), total review count, and paginated reverse-chronological reviews with expandable **Read More** toggles.
- **Authentication & Protected Routes**: Registration, login, persistent JWT sessions across reloads, dynamic navbar, and a protected `/profile` page showing member details and personal review history.
- **Full Review Management**: Authenticated users can rate movies (1–10) and publish reviews (`10–1000` characters), edit or delete their own reviews with confirmation dialogs, and are prevented from submitting duplicate reviews for the same movie.

---

## Technology Stack

### Frontend
- **React 19** & **Vite 8**
- **React Router DOM 7**
- **Tailwind CSS v4**
- **Lucide React** icons

### Backend
- **Node.js** & **Express.js**
- **MongoDB** & **Mongoose**
- **JSON Web Tokens (`jsonwebtoken`)**
- **Password Hashing (`bcryptjs`)**
- **CORS** & **dotenv**

---

## Project Structure

```text
PADAM/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js               # MongoDB Atlas / local / embedded connection
│   │   ├── controllers/
│   │   │   ├── authController.js   # Register, login, and current user handlers
│   │   │   └── reviewController.js # CRUD, ownership checks, live rating aggregation
│   │   ├── data/
│   │   │   └── validMovies.js      # Allowed catalog movie IDs & titles
│   │   ├── middleware/
│   │   │   └── authMiddleware.js   # JWT Bearer verification & optional auth
│   │   ├── models/
│   │   │   ├── User.js             # User schema with bcrypt password hashing
│   │   │   └── Review.js           # Review schema with unique (userId, movieId) index
│   │   ├── routes/
│   │   │   ├── authRoutes.js       # /api/auth/*
│   │   │   └── reviewRoutes.js     # /api/reviews/*
│   │   ├── app.js                  # Express app, CORS, security headers, error handling
│   │   └── server.js               # Server bootstrap & graceful shutdown
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ConfirmDialog.jsx
│   │   ├── Footer.jsx
│   │   ├── Layout.jsx
│   │   ├── MovieCard.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── ReviewCard.jsx
│   │   ├── ReviewForm.jsx
│   │   └── ScrollToTop.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── useAuth.js
│   ├── data/
│   │   └── movies.js               # Centralized 16-movie catalog metadata & posters
│   ├── hooks/
│   │   └── useMovieRatings.js      # Cached live summary fetcher & sorting helpers
│   ├── pages/
│   │   ├── ExplorePage.jsx
│   │   ├── HomePage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── MovieDetailsPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── RegisterPage.jsx
│   │   └── TopRatedPage.jsx
│   ├── services/
│   │   ├── api.js                  # Fetch wrapper with timeout & normalized ApiError
│   │   └── reviewService.js        # Review API helpers
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── render.yaml                     # Render Web Service blueprint for backend
├── vercel.json                     # Vercel SPA rewrite configuration
└── vite.config.js                  # Vite dev server & /api proxy config
```

---

## Local Installation & Setup

### 1. Prerequisites
- **Node.js 18+** (tested on Node v24)
- **npm 9+**
- **MongoDB** (either MongoDB Atlas URI, a local `mongod` on port `27017`, or the included dev `mongodb-memory-server` with `USE_EMBEDDED_MONGO=true`)

### 2. Install Dependencies

```bash
# Frontend dependencies (from project root)
npm install

# Backend dependencies
cd backend
npm install
cd ..
```

### 3. Configure Environment Variables

#### Backend (`backend/.env`)
Create `backend/.env` based on `backend/.env.example`:

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port for Express API | `5000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/padam` |
| `USE_EMBEDDED_MONGO` | Set `true` locally if no `mongod` service is installed (`false` in production) | `false` |
| `JWT_SECRET` | Random secret key (min 16 chars) for signing JWTs | `<long-random-secret>` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_ORIGIN` | Comma-separated allowed frontend origins for CORS | `http://localhost:5173` |

#### Frontend (`.env`, optional for local dev)
In local development, Vite automatically proxies `/api` requests to `http://127.0.0.1:5000`.  
For production builds (such as Vercel), set `VITE_API_URL` in your hosting environment (see `.env.example`):

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Deployed backend API URL ending in `/api` | `https://your-padam-api.onrender.com/api` |

### 4. Run Locally

Open two terminals from the repository root:

**Terminal 1 — Backend:**
```bash
cd backend
npm start
```
The API starts at `http://localhost:5000` (`GET /api/health` verifies database connectivity).

**Terminal 2 — Frontend:**
```bash
npm run dev
```
Open **http://localhost:5173/** in your browser.

---

## Production Deployment Guide

### Step 1: Database Setup (MongoDB Atlas)
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with **Read and write to any database** permissions and store the username/password securely.
3. Under **Network Access**, add Render's outbound IPs (or `0.0.0.0/0` if using dynamic Render IPs, relying on strong database user credentials and TLS).
4. Copy the **Connection String** (Drivers -> Node.js) and replace `<password>` and database name (`/padam`):
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/padam?retryWrites=true&w=majority
   ```

### Step 2: Backend Deployment (Render)
1. Push this repository to GitHub/GitLab (ensure `.env` files are **not** committed).
2. In [Render](https://render.com/), create a **New Web Service** connected to your repository (or import the included `render.yaml`).
3. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install` (with `NODE_ENV=production`, `devDependencies` like `mongodb-memory-server` are skipped automatically)
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `<your MongoDB Atlas URI>`
   - `USE_EMBEDDED_MONGO` = `false`
   - `JWT_SECRET` = `<long random 64-char hex string>`
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_ORIGIN` = `https://your-padam-app.vercel.app` *(update once Vercel URL is created)*
5. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `{"status":"ok","database":"connected"}`.

### Step 3: Frontend Deployment (Vercel)
1. In [Vercel](https://vercel.com/), import the repository (**Root Directory:** `.`).
2. Framework Preset: **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
3. Add **Environment Variable**:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
4. `vercel.json` is already included to rewrite client routes (`/explore`, `/movies/:id`, `/profile`, etc.) cleanly to `/index.html`.
5. Deploy, copy your Vercel domain (`https://your-padam-app.vercel.app`), and verify it matches `CLIENT_ORIGIN` in Render (redeploy/save env on Render if updated).

### Step 4: Post-Deployment Verification Checklist
- Open the public Vercel URL and confirm homepage loads with no console or CORS errors.
- Test Explore search, genre filtering, sorting, and Movie Details navigation (including hard browser refresh on `/movies/interstellar`).
- Register a new user, log in, verify `/profile` loads, and test refreshing the page while signed in.
- Submit a review, confirm average rating and review count update on Movie Details, Homepage, Top Rated, and Profile; edit and delete the review and verify recalculation.
- Check responsive layout on mobile viewports.
