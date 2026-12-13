import request from 'supertest';
import { createApp } from '../../src/app';
import { EventModel } from '../../src/models/event.model';
import { createTestUserWithToken } from '../helpers/auth';
import { clearTestDb, closeTestDb, connectTestDb } from '../helpers/db';

describe('Booking endpoints (integration)', () => {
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

  it('POST /api/events/:id/book decrements seats, stores booking, and preserves price snapshot after price update', async () => {
    const admin = await createTestUserWithToken({ role: 'admin' });
    const user = await createTestUserWithToken({ role: 'user' });

    const eventDoc = await EventModel.create({
      code: 'BOOK-1',
      name: 'Symphony Gala',
      venue: 'Opera House',
      category: 'concert',
      startsAt: new Date('2026-06-20T19:00:00.000Z'),
      price: 80,
      seatsAvailable: 10,
    });

    const bookRes = await request(app)
      .post(`/api/events/${eventDoc._id.toString()}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 3 });

    expect(bookRes.status).toBe(201);
    expect(bookRes.body).toMatchObject({
      tickets: 3,
      totalPrice: 240,
      status: 'confirmed',
    });

    const refreshed = await EventModel.findById(eventDoc._id);
    expect(refreshed?.seatsAvailable).toBe(7);

    // Update price afterwards; existing booking totalPrice must stay 240
    await request(app)
      .put(`/api/events/${eventDoc._id.toString()}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ price: 150 });

    const myBookings = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user.token}`);

    expect(myBookings.status).toBe(200);
    expect(myBookings.body[0].totalPrice).toBe(240);
  });

  it.each([0, -1, 1.5, '2'])('rejects invalid ticket value %p and leaves seats unchanged', async (tickets) => {
    const user = await createTestUserWithToken();
    const eventDoc = await EventModel.create({
      code: 'BOOK-VAL',
      name: 'Validation Show',
      venue: 'Hall A',
      category: 'theatre',
      startsAt: new Date('2026-06-20T19:00:00.000Z'),
      price: 50,
      seatsAvailable: 5,
    });

    const res = await request(app)
      .post(`/api/events/${eventDoc._id.toString()}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets });

    expect(res.status).toBe(400);
    const refreshed = await EventModel.findById(eventDoc._id);
    expect(refreshed?.seatsAvailable).toBe(5);
  });

  it('rejects booking when requested tickets exceed available seats and leaves seats unchanged', async () => {
    const user = await createTestUserWithToken();
    const eventDoc = await EventModel.create({
      code: 'BOOK-CAP',
      name: 'Small Venue',
      venue: 'Studio',
      category: 'concert',
      startsAt: new Date('2026-06-20T19:00:00.000Z'),
      price: 40,
      seatsAvailable: 2,
    });

    const res = await request(app)
      .post(`/api/events/${eventDoc._id.toString()}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 5 });

    expect(res.status).toBe(409);
    const refreshed = await EventModel.findById(eventDoc._id);
    expect(refreshed?.seatsAvailable).toBe(2);
  });

  it('rejects booking for a past event', async () => {
    const user = await createTestUserWithToken();
    const eventDoc = await EventModel.create({
      code: 'BOOK-PAST',
      name: 'Past Concert',
      venue: 'Old Hall',
      category: 'concert',
      startsAt: new Date('2026-06-09T19:00:00.000Z'),
      price: 40,
      seatsAvailable: 20,
    });

    const res = await request(app)
      .post(`/api/events/${eventDoc._id.toString()}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(400);
  });
});
