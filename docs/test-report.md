# Test Report — StagePass Event Ticket Booking System

## Summary

| Suite | Runner | Test Files / Suites | Tests | Status |
| --- | --- | --- | --- | --- |
| Backend (Unit + Integration) | Jest + ts-jest + Supertest + mongodb-memory-server | 11 passed | 54 passed | Passing |
| Frontend (Component + MSW) | Vitest + React Testing Library + MSW | 5 passed | 15 passed | Passing |

## Backend Test Run & Coverage (`cd backend && npm test -- --coverage`)

```text
> event-ticket-booking-backend@1.0.0 test
> jest --coverage

PASS tests/unit/booking.cancel.test.ts (8.554 s)
PASS tests/unit/booking.service.test.ts (8.891 s)
PASS tests/unit/event.service.test.ts (9.322 s)
PASS tests/unit/auth.service.test.ts (9.35 s)
PASS tests/unit/auth.middleware.test.ts (10.256 s)
PASS tests/integration/health.test.ts (12.957 s)
PASS tests/integration/bookings.test.ts (15.426 s)
PASS tests/integration/events.test.ts (15.592 s)
PASS tests/integration/events.search.test.ts (15.837 s)
PASS tests/integration/bookings.cancel.test.ts (15.869 s)
PASS tests/integration/auth.test.ts (16.043 s)
------------------------|---------|----------|---------|---------|-------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
------------------------|---------|----------|---------|---------|-------------------
All files               |   93.25 |    71.81 |   97.46 |   93.15 |                   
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
 src/repositories       |   95.94 |    75.75 |      96 |   95.58 |                   
  booking.repository.ts |     100 |       50 |     100 |     100 | 62-100            
  event.repository.ts   |      98 |       84 |     100 |   97.72 | 87                
  user.repository.ts    |   77.77 |       50 |      75 |   77.77 | 34-35             
 src/routes             |     100 |      100 |     100 |     100 |                   
  auth.routes.ts        |     100 |      100 |     100 |     100 |                   
  booking.routes.ts     |     100 |      100 |     100 |     100 |                   
  event.routes.ts       |     100 |      100 |     100 |     100 |                   
 src/services           |   93.75 |    80.64 |     100 |   93.75 |                   
  auth.service.ts       |     100 |      100 |     100 |     100 |                   
  booking.service.ts    |   94.44 |    84.61 |     100 |   94.44 | 69,79             
  event.service.ts      |   88.57 |    73.33 |     100 |   88.57 | 31,46,69,73       
 src/utils              |      50 |      100 |       0 |      50 |                   
  clock.ts              |      50 |      100 |       0 |      50 | 7                 
------------------------|---------|----------|---------|---------|-------------------

Test Suites: 11 passed, 11 total
Tests:       54 passed, 54 total
```

## Frontend Test Run (`cd frontend && npm test`)

```text
> event-ticket-booking-frontend@1.0.0 test
> vitest run


 RUN  v3.2.7 D:/EVENT_BOOKING_SYS/frontend

 ✓ src/tests/App.test.tsx (1 test) 280ms
 ✓ src/tests/Events.test.tsx (3 tests) 1452ms
 ✓ src/tests/ThemeAndInteractive.test.tsx (4 tests) 1787ms
 ✓ src/tests/BookingsAndAdmin.test.tsx (2 tests) 2335ms
 ✓ src/tests/Auth.test.tsx (5 tests) 2652ms

 Test Files  5 passed (5)
      Tests  15 passed (15)
```

## Build Checks

- Backend TypeScript compile (`cd backend && npm run build`): passed (`tsc`, exit code 0)
- Frontend TypeScript + Vite production bundle (`cd frontend && npm run build`): passed (`tsc -b && vite build`, exit code 0)
