import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler';
import { Clock, systemClock } from './utils/clock';

export interface AppDependencies {
  clock?: Clock;
}

/** Builds and configures the Express application without starting the HTTP server. */
export function createApp(_deps: AppDependencies = {}): Express {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // Ensure unused clock parameter stays ready for upcoming milestones
  void (_deps.clock ?? systemClock);

  app.use(errorHandler);

  return app;
}
