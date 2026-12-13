import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { env } from '../config/env';
import { EventModel } from '../models/event.model';
import { UserModel } from '../models/user.model';

/** Seeds an initial admin account and sample upcoming events idempotently. */
async function seed(): Promise<void> {
  await connectDatabase(env.MONGO_URI);

  const existingAdmin = await UserModel.findOne({ email: env.ADMIN_EMAIL.toLowerCase() }).exec();
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);
    await UserModel.create({
      name: env.ADMIN_NAME,
      email: env.ADMIN_EMAIL.toLowerCase(),
      passwordHash,
      role: 'admin',
    });
    console.log(`Seeded admin user: ${env.ADMIN_EMAIL}`);
  } else {
    console.log(`Admin user already exists: ${env.ADMIN_EMAIL}`);
  }

  const eventCount = await EventModel.countDocuments({ isDeleted: false }).exec();
  if (eventCount === 0) {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    await EventModel.create([
      {
        code: 'SYMP-2027',
        name: 'Midnight Symphony Orchestra',
        venue: 'Grand Opera House',
        category: 'concert',
        startsAt: new Date(now + 10 * dayMs),
        price: 85,
        seatsAvailable: 120,
      },
      {
        code: 'CONF-TS27',
        name: 'Full-Stack Architecture Summit',
        venue: 'Metro Convention Center',
        category: 'conference',
        startsAt: new Date(now + 18 * dayMs),
        price: 149,
        seatsAvailable: 250,
      },
      {
        code: 'SPRT-CUP',
        name: 'Champions Arena Finals',
        venue: 'National Stadium',
        category: 'sports',
        startsAt: new Date(now + 24 * dayMs),
        price: 65,
        seatsAvailable: 8,
      },
      {
        code: 'THTR-HAM',
        name: 'Hamlet: Modern Revival',
        venue: 'Royal Lyceum Theatre',
        category: 'theatre',
        startsAt: new Date(now + 30 * dayMs),
        price: 55,
        seatsAvailable: 0,
      },
    ]);
    console.log('Seeded 4 sample events');
  }

  await disconnectDatabase();
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
