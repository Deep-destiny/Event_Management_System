import request from 'supertest';
import { createApp } from '../../src/app';
import { EventModel } from '../../src/models/event.model';
import { createTestUserWithToken } from '../helpers/auth';
import { clearTestDb, closeTestDb, connectTestDb } from '../helpers/db';

describe('Add seats, cancel booking, my bookings & concurrency (integration)', () => {
  let currentTime = new Date('2026-06-10T12:00:00.000Z');
  const app = createApp({ clock: { now: () => currentTime } });

  beforeAll(async () => {
    await connectTestDb();
  });

  afterEach(async () => {
    currentTime = new Date('2026-06-10T12:00:00.000Z');
    await clearTestDb();
  });

  afterAll(async () => {
    await closeTestDb();
  });

  it('POST /api/events/:id/add-seats is admin-only and validates positive integer seats', async () => {
    const admin = await createTestUserWithToken({ role: 'admin' });
    const user = await createTestUserWithToken({ role: 'user' });
    const eventDoc = await EventModel.create({
      code: 'SEATS-1',
      name: 'Workshop',
      venue: 'Room 1',
      category: 'conference',
      startsAt: new Date('2026-06-20T10:00:00.000Z'),
      price: 30,
      seatsAvailable: 10,
    });

    const forbidden = await request(app)
      .post(`/api/events/${eventDoc._id.toString()}/add-seats`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ seats: 20 });
    expect(forbidden.status).toBe(403);

    const invalid = await request(app)
      .post(`/api/events/${eventDoc._id.toString()}/add-seats`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ seats: 0 });
    expect(invalid.status).toBe(400);

    const added = await request(app)
      .post(`/api/events/${eventDoc._id.toString()}/add-seats`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ seats: 25 });
    expect(added.status).toBe(200);
    expect(added.body.seatsAvailable).toBe(35);
  });

  it('POST /api/bookings/:id/cancel restores seats for owner, blocks other users, blocks double cancel, and blocks after start', async () => {
    const owner = await createTestUserWithToken({ role: 'user' });
    const stranger = await createTestUserWithToken({ role: 'user' });
    const eventDoc = await EventModel.create({
      code: 'CANC-1',
      name: 'Indie Show',
      venue: 'Club Nova',
      category: 'concert',
      startsAt: new Date('2026-06-20T20:00:00.000Z'),
      price: 45,
      seatsAvailable: 10,
    });

    const bookRes = await request(app)
      .post(`/api/events/${eventDoc._id.toString()}/book`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ tickets: 4 });
    expect(bookRes.status).toBe(201);

    const strangerCancel = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${stranger.token}`);
    expect(strangerCancel.status).toBe(403);

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe('cancelled');

    const refreshed = await EventModel.findById(eventDoc._id);
    expect(refreshed?.seatsAvailable).toBe(10);

    const doubleCancel = await request(app)
      .post(`/api/bookings/${bookRes.body.id}/cancel`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(doubleCancel.status).toBe(409);

    // Book again and advance clock past event start
    const secondBook = await request(app)
      .post(`/api/events/${eventDoc._id.toString()}/book`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ tickets: 2 });
    currentTime = new Date('2026-06-20T20:05:00.000Z');

    const lateCancel = await request(app)
      .post(`/api/bookings/${secondBook.body.id}/cancel`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(lateCancel.status).toBe(400);
  });

  it('GET /api/bookings/me returns only caller bookings with populated event details', async () => {
    const userA = await createTestUserWithToken();
    const userB = await createTestUserWithToken();
    const eventDoc = await EventModel.create({
      code: 'ME-1',
      name: 'Tech Conf',
      venue: 'Hall C',
      category: 'conference',
      startsAt: new Date('2026-06-25T09:00:00.000Z'),
      price: 100,
      seatsAvailable: 50,
    });

    await request(app)
      .post(`/api/events/${eventDoc._id.toString()}/book`)
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/events/${eventDoc._id.toString()}/book`)
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ tickets: 1 });

    const resA = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userA.token}`);

    expect(resA.status).toBe(200);
    expect(resA.body).toHaveLength(1);
    expect(resA.body[0].tickets).toBe(2);
    expect(resA.body[0].event).toMatchObject({
      code: 'ME-1',
      name: 'Tech Conf',
      venue: 'Hall C',
    });
  });

  it('soft-deleting an event cascade-cancels existing confirmed bookings', async () => {
    const admin = await createTestUserWithToken({ role: 'admin' });
    const user = await createTestUserWithToken({ role: 'user' });
    const eventDoc = await EventModel.create({
      code: 'DEL-CANC',
      name: 'Cancelable Fest',
      venue: 'Park',
      category: 'concert',
      startsAt: new Date('2026-06-25T09:00:00.000Z'),
      price: 55,
      seatsAvailable: 20,
    });

    await request(app)
      .post(`/api/events/${eventDoc._id.toString()}/book`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ tickets: 2 });

    const delRes = await request(app)
      .delete(`/api/events/${eventDoc._id.toString()}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(delRes.status).toBe(200);

    const myBookings = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user.token}`);
    expect(myBookings.body[0].status).toBe('cancelled');
  });

  it('prevents overselling seats under parallel booking requests', async () => {
    const eventDoc = await EventModel.create({
      code: 'RACE-1',
      name: 'Limited VIP Show',
      venue: 'Vault',
      category: 'concert',
      startsAt: new Date('2026-06-28T20:00:00.000Z'),
      price: 200,
      seatsAvailable: 5,
    });

    const users = await Promise.all(
      Array.from({ length: 10 }, () => createTestUserWithToken({ role: 'user' })),
    );

    const results = await Promise.all(
      users.map((u) =>
        request(app)
          .post(`/api/events/${eventDoc._id.toString()}/book`)
          .set('Authorization', `Bearer ${u.token}`)
          .send({ tickets: 1 }),
      ),
    );

    const succeeded = results.filter((r) => r.status === 201);
    const rejected = results.filter((r) => r.status === 409);

    expect(succeeded).toHaveLength(5);
    expect(rejected).toHaveLength(5);

    const refreshed = await EventModel.findById(eventDoc._id);
    expect(refreshed?.seatsAvailable).toBe(0);
  });
});
