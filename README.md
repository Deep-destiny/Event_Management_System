# StagePass — Event Ticket Booking System

A full-stack Event Ticket Booking System built using **Test-Driven Development (TDD)** with Node.js, TypeScript, Express, MongoDB (Mongoose), React, Tailwind CSS, Jest, Supertest, and Vitest.

## Features

- **Authentication & Role-Based Access Control**:
  - Public registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with `bcryptjs` password hashing and JWT bearer tokens.
  - Registration always assigns `role: "user"` (ignores any client-supplied role).
  - Protected routes verify JWTs; admin endpoints enforce `role === "admin"`.
- **Event Management & Search**:
  - Upcoming event listing (`GET /api/events`) and multi-criteria search (`GET /api/events/search`) by name, venue, category, date range, and price range.
  - Admin CRUD (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`) and seat inventory expansion (`POST /api/events/:id/add-seats`).
  - Unique event code enforcement on create and update (`409 Conflict`).
- **Concurrency-Safe Ticket Booking & Cancellation**:
  - Atomic conditional seat decrement (`findOneAndUpdate` with `seatsAvailable >= n`) prevents overselling under concurrent requests.
  - Rejects non-integer, zero, negative, or string ticket counts without altering seat inventory, and rejects past/started events using an injectable clock (`src/utils/clock.ts`).
  - Stores a price snapshot (`totalPrice = price * tickets`) at booking time so later price edits do not mutate historical bookings.
  - Owner-only booking cancellation (`POST /api/bookings/:id/cancel`) before event start marks the booking `cancelled` atomically and restores seats.
- **Responsive React SPA (Dark & Light Mode)**:
  - Persistent **Dark / Light theme toggle** (`ThemeContext` + Tailwind `darkMode: 'class'`) across desktop and mobile navigation.
  - Login & Registration flows, upcoming events dashboard with quick category pills, client-side sorting, multi-filter search, and low-seat urgency badges.
  - Interactive ticket booking modal with `+`/`-` stepper, `Escape` / backdrop dismissal, and live total calculation; My Bookings with status filter tabs (`All`, `Confirmed`, `Cancelled`) and eligibility-guarded cancel buttons; Admin Event Management console with live inventory summary and quick filter.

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
| `GET /api/events` | Auth | Lists upcoming non-deleted events |
| `GET /api/events/search` | Auth | Filters by `name`, `venue`, `category`, `fromDate`, `toDate`, `minPrice`, `maxPrice` |
| `POST /api/events` | Admin | Creates event; rejects duplicate code (`409`) |
| `PUT /api/events/:id` | Admin | Updates event; rejects colliding code (`409`) |
| `DELETE /api/events/:id` | Admin | Soft-deletes event and cancels its confirmed bookings |
| `POST /api/events/:id/book` | Auth | Atomically decrements seats and creates booking |
| `POST /api/events/:id/add-seats` | Admin | Adds positive integer seats to an event |
| `GET /api/bookings/me` | Auth | Returns caller's bookings with event details |
| `POST /api/bookings/:id/cancel` | Owner | Cancels before event start and restores seats |

## Screenshots

### Login
![Login Page](docs/screenshots/01-login.png)

### Upcoming Events Dashboard & Filters
![Events Dashboard](docs/screenshots/02-dashboard.png)

### Ticket Booking Modal
![Booking Modal](docs/screenshots/03-booking-modal.png)

### My Bookings
![My Bookings Page](docs/screenshots/04-my-bookings.png)

### Admin Event Management
![Admin Manage Events](docs/screenshots/05-admin-events.png)

## Test Report

- **Backend**: `cd backend && npm test -- --coverage` — **11 test suites passed, 54 tests passed** (93.25% statements, 97.46% functions, 93.15% lines).
- **Frontend**: `cd frontend && npm test` — **5 test files passed, 15 tests passed**.
- Full output and coverage table: [docs/test-report.md](docs/test-report.md).

## My AI Usage

- **AI Tools Used**: Antigravity (powered by Gemini).
- **How I Used Them**:
  - Followed an incremental Red–Green–Refactor workflow across Milestones 0–12, writing failing unit/integration/component tests first (`test:` commits), then implementing minimal modular services, repositories, controllers, and React components (`feat:` / `refactor:` commits), with AI co-author trailers on assisted commits.
  - Used AI assistance to scaffold TypeScript/Express/Vite boilerplate, design the Mongoose partial unique index and atomic `findOneAndUpdate` concurrency pattern, generate Zod validation middleware and MSW test handlers, and run live browser verification to catch and fix a modal backdrop top-margin overlap (`!mt-0`).
- **Reflection on Impact**: Working test-first with strict Red/Green checkpoints prevented over-engineering and kept business rules (like injectable-clock time checks, price snapshots, and atomic seat updates) cleanly separated from HTTP and persistence concerns. Reviewing every test failure before writing implementation code made AI-generated boilerplate predictable and easy to verify.
