# Test Report — StagePass Event Ticket Booking System

## Summary

| Suite | Runner | Test Files / Suites | Tests | Status |
| --- | --- | --- | --- | --- |
| Backend (Unit + Integration) | Jest + ts-jest + Supertest + mongodb-memory-server | 11 passed | 56 passed | Passing |
| Frontend (Component + MSW) | Vitest + React Testing Library + MSW | 6 passed | 20 passed | Passing |

## Backend Test Run & Coverage (`cd backend && npm test -- --coverage`)

```text
> event-ticket-booking-backend@1.0.0 test
> jest --coverage

PASS tests/unit/auth.middleware.test.ts (8.671 s)
PASS tests/unit/booking.service.test.ts (10.148 s)
PASS tests/unit/event.service.test.ts (10.695 s)
PASS tests/unit/auth.service.test.ts (10.528 s)
PASS tests/unit/booking.cancel.test.ts (10.807 s)
PASS tests/integration/health.test.ts (16.97 s)
PASS tests/integration/events.search.test.ts (20.159 s)
PASS tests/integration/bookings.test.ts (20.331 s)
PASS tests/integration/auth.test.ts (20.791 s)
PASS tests/integration/bookings.cancel.test.ts (20.638 s)
PASS tests/integration/events.test.ts (21.216 s)
------------------------|---------|----------|---------|---------|-------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
------------------------|---------|----------|---------|---------|-------------------
All files               |   93.47 |    72.41 |   98.82 |   93.54 |                   
 src                    |     100 |      100 |     100 |     100 |                   
  app.ts                |     100 |      100 |     100 |     100 |                   
 src/config             |     100 |      100 |     100 |     100 |                   
  env.ts                |     100 |      100 |     100 |     100 |                   
 src/controllers        |    92.3 |    33.33 |     100 |    92.3 |                   
  auth.controller.ts    |     100 |      100 |     100 |     100 |                   
  booking.controller.ts |   94.11 |      100 |     100 |   94.11 | 26                
  event.controller.ts   |   88.88 |    33.33 |     100 |   88.88 | 26,36,44,67       
 src/errors             |     100 |        0 |     100 |     100 |                   
  AppError.ts           |     100 |        0 |     100 |     100 | 16-40             
 src/middleware         |   79.03 |    58.33 |     100 |   79.03 |                   
  authenticate.ts       |      80 |       75 |     100 |      80 | 23-24,30-31       
  authorizeAdmin.ts     |   77.77 |       50 |     100 |   77.77 | 7-8               
  errorHandler.ts       |   46.15 |    33.33 |     100 |   46.15 | 20-35             
  validate.ts           |     100 |       80 |     100 |     100 | 9                 
 src/models             |     100 |      100 |     100 |     100 |                   
  booking.model.ts      |     100 |      100 |     100 |     100 |                   
  event.model.ts        |     100 |      100 |     100 |     100 |                   
  user.model.ts         |     100 |      100 |     100 |     100 |                   
 src/repositories       |   95.06 |    73.52 |   96.42 |   95.89 |                   
  booking.repository.ts |   95.45 |       40 |     100 |     100 | 63-114            
  event.repository.ts   |      98 |       84 |     100 |   97.72 | 89                
  user.repository.ts    |   77.77 |       50 |      75 |   77.77 | 34-35             
 src/routes             |     100 |      100 |     100 |     100 |                   
  auth.routes.ts        |     100 |      100 |     100 |     100 |                   
  booking.routes.ts     |     100 |      100 |     100 |     100 |                   
  event.routes.ts       |     100 |      100 |     100 |     100 |                   
 src/services           |   94.17 |    83.33 |     100 |      94 |                   
  auth.service.ts       |     100 |      100 |     100 |     100 |                   
  booking.service.ts    |   94.44 |    84.61 |     100 |   94.44 | 69,79             
  event.service.ts      |   90.47 |       80 |     100 |   89.74 | 36,51,74,78       
 src/utils              |     100 |      100 |     100 |     100 |                   
  clock.ts              |     100 |      100 |     100 |     100 |                   
------------------------|---------|----------|---------|---------|-------------------

Test Suites: 11 passed, 11 total
Tests:       56 passed, 56 total
```

## Frontend Test Run (`cd frontend && npm test`)

```text
> event-ticket-booking-frontend@1.0.0 test
> vitest run


 RUN  v3.2.7 D:/EVENT_BOOKING_SYS/frontend

 ✓ src/tests/App.test.tsx (1 test) 302ms
 ✓ src/tests/TopSellers.test.tsx (5 tests) 909ms
 ✓ src/tests/Events.test.tsx (3 tests) 1416ms
 ✓ src/tests/ThemeAndInteractive.test.tsx (4 tests) 1706ms
 ✓ src/tests/BookingsAndAdmin.test.tsx (2 tests) 2273ms
 ✓ src/tests/Auth.test.tsx (5 tests) 3899ms

 Test Files  6 passed (6)
      Tests  20 passed (20)
```

## Build Checks

- Backend TypeScript compile (`cd backend && npm run build`): passed (`tsc`, exit code 0)
- Frontend TypeScript + Vite production bundle (`cd frontend && npm run build`): passed (`tsc -b && vite build`, exit code 0)
