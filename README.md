# StagePass — Event Ticket Booking System

A full-stack **Event Ticket Booking System** engineered with **Test-Driven Development (TDD)** using Node.js, TypeScript, Express, MongoDB (Mongoose), React 19, Tailwind CSS, Jest, Supertest, and Vitest.

## Live Demo (Vercel)

- **Live App:** https://stagepass-event-booking-omega.vercel.app
- **API Health Check:** https://stagepass-event-booking-omega.vercel.app/api/health

> **Note:** The Vercel deployment serves both the built Vite SPA (`frontend/dist`) and the serverless Express API (`api/index.ts` -> `backend/src/index.ts`). To enable live database-backed auth, events, and bookings on Vercel, set `MONGO_URI` (e.g., MongoDB Atlas connection string) in **Vercel Project Settings -> Environment Variables** and redeploy.

## Highlights & Features

- **Authentication & Role-Based Access Control**:
  - Public registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with `bcryptjs` password hashing and JWT bearer authentication.
  - Registration always assigns `role: "user"` (ignores any client-supplied role).
  - Protected routes verify JWTs; admin endpoints strictly require `role === "admin"`.
- **Event Management, Search & Popularity**:
  - Upcoming event listing (`GET /api/events`) and multi-criteria search (`GET /api/events/search`) by name, venue, category, date range, and price range.
  - Real-time `ticketsSold` aggregation on event listings powering the **Top Sellers Podium** and burning-card indicators (`#1`–`#3 Top Seller` and low-seat urgency).
  - Admin CRUD (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`) and seat inventory expansion (`POST /api/events/:id/add-seats`) with partial unique `code` enforcement (`409 Conflict`).
- **Concurrency-Safe Ticket Booking & Cancellation**:
  - Atomic conditional seat decrement (`findOneAndUpdate` with `seatsAvailable >= n`) prevents overselling under parallel requests.
  - Rejects non-integer, zero, negative, or string ticket counts without altering seats, and rejects past/started events using an injectable clock (`src/utils/clock.ts`).
  - Stores a price snapshot (`totalPrice = price * tickets`) at booking time so later price edits never alter existing bookings.
  - Owner-only booking cancellation (`POST /api/bookings/:id/cancel`) before event start marks the booking `cancelled` atomically and restores seats.
- **Interactive Neo-Brutalist Box-Office SPA (Light & Dark Mode)**:
  - Persistent **Light / Dark theme toggle** (`ThemeContext` + Tailwind `darkMode: 'class'`).
  - Ticket-stub Login & Register experience with marquee, category pills, and custom vector illustrations.
  - Events dashboard featuring the **Top Sellers Podium**, **`FireFx` burning cards** for top-selling & low-seat shows, quick category pills, client-side sorting, and multi-filter search.
  - Interactive Ticket Booking Modal (`-`/`+` stepper, `Escape` / backdrop close), My Bookings with status filter tabs (`All`, `Confirmed`, `Cancelled`), and Admin Event Management console.

## Screenshots

### Box-Office Login (Light Mode)
![Login Page](docs/screenshots/01-login.png)

### Upcoming Events Dashboard & Top Sellers Podium (Light Mode)
![Events Dashboard Light](docs/screenshots/02-dashboard-light.png)

### Upcoming Events Dashboard (Dark Mode)
![Events Dashboard Dark](docs/screenshots/03-dashboard-dark.png)

### Burning Event Cards (`FireFx` Top Sellers & Low-Seat Alerts)
![Burning Event Cards](docs/screenshots/07-event-cards.png)

### Ticket Booking Modal
![Booking Modal](docs/screenshots/04-booking-modal.png)

### My Bookings & Cancellation
![My Bookings Page](docs/screenshots/05-my-bookings.png)

### Admin Event Management Console
![Admin Manage Events](docs/screenshots/06-admin-events.png)

## Design Decisions Settled Early

1. **Deleting an event with bookings**: Soft-delete (`isDeleted: true`) combined with cascade-cancelling active confirmed bookings so user booking history remains readable while deleted events are excluded from listings and search.
2. **Who can book**: Any authenticated user (both `user` and `admin`) can book tickets.
3. **Admin creation**: Idempotent seed script (`npm run seed` in `backend/`) configured via environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`); public registration never accepts a role.
4. **Price updates**: Existing bookings preserve the total price calculated at booking time; event price edits affect only future bookings.
5. **Reducing seats**: No remove-seats endpoint exists; `PUT /api/events/:id` rejects negative `seatsAvailable`.
6. **Search scope**: Both `GET /api/events` and `GET /api/events/search` return upcoming, non-deleted events only (`startsAt > clock.now()`).

## Tech Stack

| Layer | Technology |
| --- | --- |
| Backend API | Node.js, TypeScript, Express, Zod |
| Database | MongoDB (Mongoose) |
| Auth | JWT (`jsonwebtoken`), `bcryptjs` |
| Backend Tests | Jest, ts-jest, Supertest, `mongodb-memory-server` |
| Frontend | React 19, Vite, TypeScript, Tailwind CSS, Axios |
| Frontend Tests | Vitest, React Testing Library, MSW |

## Local Setup & Run Instructions

### 1. Start MongoDB

Using Docker Compose from the repository root (or point `MONGO_URI` to any running MongoDB instance):

```bash
docker compose up -d
```

> No Docker? You can also run `node backend/mem-mongo.cjs` in a separate terminal to launch a local MongoDB instance on port `27017` for quick local testing.

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npm run seed   # Creates the initial admin account and 4 sample events
npm run dev    # Starts API on http://localhost:5000
```

Environment variables (`backend/.env`):

- `PORT=5000`
- `MONGO_URI=mongodb://localhost:27017/event-ticket-booking`
- `JWT_SECRET=replace-with-a-strong-secret-at-least-32-chars`
- `JWT_EXPIRES_IN=1d`
- `ADMIN_EMAIL=admin@eventbook.local`
- `ADMIN_PASSWORD=AdminPassword123!`
- `ADMIN_NAME=Event Admin`

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev    # Starts Vite app on http://localhost:5173
```

Environment variables (`frontend/.env`):

- `VITE_API_URL=http://localhost:5000/api`

## API Endpoints

| Endpoint | Access | Notes |
| --- | --- | --- |
| `GET /api/health` | Public | Health check (`{ status: "ok" }`) |
| `POST /api/auth/register` | Public | Registers user with `role: "user"` and returns JWT |
| `POST /api/auth/login` | Public | Verifies credentials and returns JWT |
| `GET /api/events` | Auth | Lists upcoming non-deleted events with `ticketsSold` |
| `GET /api/events/search` | Auth | Filters by `name`, `venue`, `category`, `fromDate`, `toDate`, `minPrice`, `maxPrice` |
| `POST /api/events` | Admin | Creates event; rejects duplicate code (`409`) |
| `PUT /api/events/:id` | Admin | Updates event; rejects colliding code (`409`) |
| `DELETE /api/events/:id` | Admin | Soft-deletes event and cancels its confirmed bookings |
| `POST /api/events/:id/book` | Auth | Atomically decrements seats and creates booking |
| `POST /api/events/:id/add-seats` | Admin | Adds positive integer seats to an event |
| `GET /api/bookings/me` | Auth | Returns caller's bookings with event details |
| `POST /api/bookings/:id/cancel` | Owner | Cancels before event start and restores seats |

## Test Report

- **Backend**: `cd backend && npm test -- --coverage` — **11 test suites passed, 56 tests passed** (93.47% statements, 98.82% functions, 93.54% lines).
- **Frontend**: `cd frontend && npm test` — **6 test files passed, 20 tests passed**.
- Full output and coverage table: [docs/test-report.md](docs/test-report.md).

## My AI Usage

- **AI Tools Used**: Antigravity (Gemini) and Claude Code.
- **How I Used Them**:
  - Followed an incremental Red–Green–Refactor workflow across Milestones 0–12, writing failing unit/integration/component tests first (`test:` commits), then implementing modular services, repositories, controllers, and React components (`feat:` / `refactor:` commits), with AI co-author trailers on assisted commits.
  - Used AI assistance to scaffold TypeScript/Express/Vite boilerplate, implement the Mongoose partial unique index, atomic `findOneAndUpdate` concurrency pattern, `ticketsSold` aggregation, Zod validation middleware, MSW test handlers, Light/Dark theme persistence, and the Top Sellers podium + `FireFx` visual layer.
- **Reflection on Impact**: Working test-first with strict Red/Green checkpoints prevented over-engineering and kept business rules (injectable-clock time checks, price snapshots, atomic seat updates, and popularity ranking) cleanly decoupled from HTTP and persistence concerns.
