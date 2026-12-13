import express from 'express';
import mongoose from 'mongoose';
import { createApp } from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';

let connectPromise: Promise<void> | null = null;

async function ensureDbConnected(): Promise<void> {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI environment variable is not set.');
  }
  if (mongoose.connection.readyState === 1) return;
  if (!connectPromise) {
    connectPromise = connectDatabase(env.MONGO_URI).catch((err) => {
      connectPromise = null;
      throw err;
    });
  }
  await connectPromise;
}

const rootApp = express();
const apiApp = createApp();

rootApp.use(async (req, res, next) => {
  if (req.path === '/api/health') {
    next();
    return;
  }
  try {
    await ensureDbConnected();
    next();
  } catch (err) {
    res.status(503).json({
      message: 'Database connection unavailable. Configure MONGO_URI in Vercel environment variables.',
      error: err instanceof Error ? err.message : 'Unknown database error',
    });
  }
});

rootApp.use(apiApp);

export default rootApp;
