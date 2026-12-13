import request from 'supertest';
import { createApp } from '../../src/app';
import { EventModel } from '../../src/models/event.model';
import { createTestUserWithToken } from '../helpers/auth';
import { clearTestDb, closeTestDb, connectTestDb } from '../helpers/db';

describe('Events list & search endpoints (integration)', () => {
  const fixedNow = new Date('2026-06-10T12:00:00.000Z');
  const app = createApp({ clock: { now: () => fixedNow } });

  beforeAll(async () => {
    await connectTestDb();
  });

  afterEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await closeTestDb();
  });

  async function seedSampleEvents() {
    await EventModel.create([
      {
        code: 'PAST-1',
        name: 'Past Acoustic Night',
        venue: 'Old Theater',
        category: 'concert',
        startsAt: new Date('2026-06-09T20:00:00.000Z'),
        price: 30,
        seatsAvailable: 50,
      },
      {
        code: 'DEL-1',
        name: 'Deleted Tech Expo',
        venue: 'Expo Center',
        category: 'conference',
        startsAt: new Date('2026-06-20T09:00:00.000Z'),
        price: 90,
        seatsAvailable: 100,
        isDeleted: true,
      },
      {
        code: 'CONC-1',
        name: 'Indie Rock Live',
        venue: 'Red Rocks Arena',
        category: 'concert',
        startsAt: new Date('2026-06-15T19:00:00.000Z'),
        price: 60,
        seatsAvailable: 120,
      },
      {
        code: 'CONF-1',
        name: 'TypeScript Summit',
        venue: 'Convention Center',
        category: 'conference',
        startsAt: new Date('2026-06-22T09:00:00.000Z'),
        price: 150,
        seatsAvailable: 300,
      },
      {
        code: 'SPRT-1',
        name: 'City Derby Finals',
        venue: 'National Stadium',
        category: 'sports',
        startsAt: new Date('2026-06-28T16:00:00.000Z'),
        price: 45,
        seatsAvailable: 500,
      },
    ]);
  }

  it('GET /api/events requires auth and returns only upcoming non-deleted events', async () => {
    await seedSampleEvents();

    const unauth = await request(app).get('/api/events');
    expect(unauth.status).toBe(401);

    const user = await createTestUserWithToken();
    const res = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${user.token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
    expect(res.body.map((e: { code: string }) => e.code)).toEqual([
      'CONC-1',
      'CONF-1',
      'SPRT-1',
    ]);
  });

  it('GET /api/events/search supports individual filters', async () => {
    await seedSampleEvents();
    const user = await createTestUserWithToken();

    const byName = await request(app)
      .get('/api/events/search?name=typescript')
      .set('Authorization', `Bearer ${user.token}`);
    expect(byName.status).toBe(200);
    expect(byName.body.map((e: { code: string }) => e.code)).toEqual(['CONF-1']);

    const byVenue = await request(app)
      .get('/api/events/search?venue=stadium')
      .set('Authorization', `Bearer ${user.token}`);
    expect(byVenue.status).toBe(200);
    expect(byVenue.body.map((e: { code: string }) => e.code)).toEqual(['SPRT-1']);

    const byCategory = await request(app)
      .get('/api/events/search?category=concert')
      .set('Authorization', `Bearer ${user.token}`);
    expect(byCategory.status).toBe(200);
    expect(byCategory.body.map((e: { code: string }) => e.code)).toEqual(['CONC-1']);

    const byDateRange = await request(app)
      .get('/api/events/search?fromDate=2026-06-20T00:00:00.000Z&toDate=2026-06-25T00:00:00.000Z')
      .set('Authorization', `Bearer ${user.token}`);
    expect(byDateRange.status).toBe(200);
    expect(byDateRange.body.map((e: { code: string }) => e.code)).toEqual(['CONF-1']);

    const byPriceRange = await request(app)
      .get('/api/events/search?minPrice=40&maxPrice=70')
      .set('Authorization', `Bearer ${user.token}`);
    expect(byPriceRange.status).toBe(200);
    expect(byPriceRange.body.map((e: { code: string }) => e.code)).toEqual(['CONC-1', 'SPRT-1']);
  });

  it('GET /api/events/search supports combined filters and returns empty array on no match', async () => {
    await seedSampleEvents();
    const user = await createTestUserWithToken();

    const combined = await request(app)
      .get('/api/events/search?category=sports&maxPrice=50&venue=National')
      .set('Authorization', `Bearer ${user.token}`);
    expect(combined.status).toBe(200);
    expect(combined.body.map((e: { code: string }) => e.code)).toEqual(['SPRT-1']);

    const empty = await request(app)
      .get('/api/events/search?category=theatre')
      .set('Authorization', `Bearer ${user.token}`);
    expect(empty.status).toBe(200);
    expect(empty.body).toEqual([]);
  });

  it('GET /api/events/search rejects invalid numeric or date query params with 400', async () => {
    const user = await createTestUserWithToken();

    const badPrice = await request(app)
      .get('/api/events/search?minPrice=abc')
      .set('Authorization', `Bearer ${user.token}`);
    expect(badPrice.status).toBe(400);

    const badDate = await request(app)
      .get('/api/events/search?fromDate=not-a-date')
      .set('Authorization', `Bearer ${user.token}`);
    expect(badDate.status).toBe(400);
  });
});
