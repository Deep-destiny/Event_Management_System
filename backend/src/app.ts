import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { AuthController } from './controllers/auth.controller';
import { EventController } from './controllers/event.controller';
import { errorHandler } from './middleware/errorHandler';
import { MongooseEventRepository } from './repositories/event.repository';
import { MongooseUserRepository } from './repositories/user.repository';
import { createAuthRouter } from './routes/auth.routes';
import { createEventRouter } from './routes/event.routes';
import { AuthService } from './services/auth.service';
import { EventService } from './services/event.service';
import { Clock, systemClock } from './utils/clock';

export interface AppDependencies {
  clock?: Clock;
}

/** Builds and configures the Express application without starting the HTTP server. */
export function createApp(deps: AppDependencies = {}): Express {
  const app = express();
  const clock = deps.clock ?? systemClock;

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  const userRepo = new MongooseUserRepository();
  const authService = new AuthService(userRepo, env.JWT_SECRET, env.JWT_EXPIRES_IN);
  const authController = new AuthController(authService);
  app.use('/api/auth', createAuthRouter(authController));

  const eventRepo = new MongooseEventRepository();
  const noopBookingCanceller = { cancelConfirmedByEventId: async () => 0 };
  const eventService = new EventService(eventRepo, noopBookingCanceller, clock);
  const eventController = new EventController(eventService);
  app.use('/api/events', createEventRouter(eventController));

  app.use(errorHandler);

  return app;
}
