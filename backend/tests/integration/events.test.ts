import request from 'supertest';
import { createApp } from '../../src/app';
import { createTestUserWithToken } from '../helpers/auth';
import { clearTestDb, closeTestDb, connectTestDb } from '../helpers/db';
import { makeEventPayload } from '../helpers/factories';

describe('Events CRUD endpoints (integration)', () => {
  const app = createApp();

  beforeAll(async () => {
    await connectTestDb();
  });

  afterEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await closeTestDb();
  });

  it('POST /api/events allows admin to create an event and rejects duplicate code with 409', async () => {
    const admin = await createTestUserWithToken({ role: 'admin' });
    const payload = makeEventPayload({ code: 'CONF-101' });

    const createRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send(payload);

    expect(createRes.status).toBe(201);
    expect(createRes.body).toMatchObject({
      code: 'CONF-101',
      name: payload.name,
      seatsAvailable: payload.seatsAvailable,
    });

    const dupRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send(makeEventPayload({ code: 'CONF-101' }));

    expect(dupRes.status).toBe(409);
  });

  it('POST /api/events rejects unauthenticated (401) and non-admin user (403)', async () => {
    const payload = makeEventPayload();
    const unauth = await request(app).post('/api/events').send(payload);
    expect(unauth.status).toBe(401);

    const user = await createTestUserWithToken({ role: 'user' });
    const forbidden = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${user.token}`)
      .send(payload);
    expect(forbidden.status).toBe(403);
  });

  it('PUT /api/events/:id updates event and rejects colliding code with 409', async () => {
    const admin = await createTestUserWithToken({ role: 'admin' });
    const first = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send(makeEventPayload({ code: 'EVT-A' }));

    const second = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send(makeEventPayload({ code: 'EVT-B' }));

    const collision = await request(app)
      .put(`/api/events/${second.body.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ code: 'EVT-A' });

    expect(collision.status).toBe(409);

    const updated = await request(app)
      .put(`/api/events/${first.body.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ code: 'EVT-A', name: 'Updated Show', price: 120 });

    expect(updated.status).toBe(200);
    expect(updated.body.name).toBe('Updated Show');
    expect(updated.body.price).toBe(120);
  });

  it('DELETE /api/events/:id allows admin to soft-delete an event', async () => {
    const admin = await createTestUserWithToken({ role: 'admin' });
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${admin.token}`)
      .send(makeEventPayload({ code: 'DEL-1' }));

    const delRes = await request(app)
      .delete(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${admin.token}`);

    expect(delRes.status).toBe(200);

    const delAgain = await request(app)
      .delete(`/api/events/${created.body.id}`)
      .set('Authorization', `Bearer ${admin.token}`);

    expect(delAgain.status).toBe(404);
  });
});

describe('Event ticket sales (integration)', () => {
  const app = createApp();

  beforeAll(async () => {
    await connectTestDb();
  });

  afterEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await closeTestDb();
  });

  it('GET /api/events reports ticketsSold from confirmed bookings and ignores cancelled ones', async () => {
    const admin = await createTestUserWithToken({ role: 'admin' });
    const user = await createTestUserWithToken({ role: 'user' });
    const auth = { Authorization: `Bearer ${user.token}` };

    const created = await Promise.all(
      ['HOT-1', 'COLD-1'].map((code) =>
        request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${admin.token}`)
          .send(makeEventPayload({ code })),
      ),
    );
    const [hotId, coldId] = created.map((res) => res.body.id as string);

    await request(app).post(`/api/events/${hotId}/book`).set(auth).send({ tickets: 3 });
    await request(app).post(`/api/events/${hotId}/book`).set(auth).send({ tickets: 2 });
    const toCancel = await request(app)
      .post(`/api/events/${coldId}/book`)
      .set(auth)
      .send({ tickets: 4 });
    expect(toCancel.status).toBe(201);

    const cancelRes = await request(app)
      .post(`/api/bookings/${toCancel.body.id}/cancel`)
      .set(auth);
    expect(cancelRes.status).toBe(200);

    const listRes = await request(app).get('/api/events').set(auth);
    expect(listRes.status).toBe(200);

    const soldByCode = Object.fromEntries(
      listRes.body.map((e: { code: string; ticketsSold: number }) => [e.code, e.ticketsSold]),
    );
    expect(soldByCode).toEqual({ 'HOT-1': 5, 'COLD-1': 0 });
  });
});
