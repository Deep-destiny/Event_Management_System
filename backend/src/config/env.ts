import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGO_URI: z.string().min(1).default('mongodb://localhost:27017/event-ticket-booking'),
  JWT_SECRET: z.string().min(8).default('dev-jwt-secret-change-in-production'),
  JWT_EXPIRES_IN: z.string().min(1).default('1d'),
  ADMIN_EMAIL: z.string().email().default('admin@eventbook.local'),
  ADMIN_PASSWORD: z.string().min(6).default('AdminPassword123!'),
  ADMIN_NAME: z.string().min(1).default('Event Admin'),
});

export const env = envSchema.parse(process.env);
