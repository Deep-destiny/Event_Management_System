import { ConflictError, NotFoundError, ValidationError } from '../../src/errors/AppError';
import { EventRepository } from '../../src/repositories/event.repository';
import { EventService } from '../../src/services/event.service';
import { Clock } from '../../src/utils/clock';

describe('EventService CRUD (unit)', () => {
  const fixedNow = new Date('2026-06-01T10:00:00.000Z');
  const clock: Clock = { now: () => fixedNow };

  const makeMockRepo = (): jest.Mocked<EventRepository> => ({
    findById: jest.fn(),
    findByCode: jest.fn(),
    create: jest.fn(),
    updateById: jest.fn(),
    softDeleteById: jest.fn(),
    findUpcoming: jest.fn(),
    searchUpcoming: jest.fn(),
    decrementSeatsAtomically: jest.fn(),
    incrementSeats: jest.fn(),
  });

  const makeBookingRepo = () => ({
    cancelConfirmedByEventId: jest.fn().mockResolvedValue(0),
  });

  it('creates an event when the code is unique', async () => {
    const repo = makeMockRepo();
    repo.findByCode.mockResolvedValue(null);
    repo.create.mockImplementation(async (data) => ({
      id: 'evt-1',
      ...data,
      isDeleted: false,
      createdAt: fixedNow,
      updatedAt: fixedNow,
    }));

    const service = new EventService(repo, makeBookingRepo(), clock);
    const created = await service.createEvent({
      code: 'JAZZ-2026',
      name: 'Jazz Fest',
      venue: 'Main Arena',
      category: 'concert',
      startsAt: new Date('2026-07-01T18:00:00.000Z'),
      price: 50,
      seatsAvailable: 200,
    });

    expect(created.id).toBe('evt-1');
    expect(created.code).toBe('JAZZ-2026');
  });

  it('rejects creating an event with a duplicate code', async () => {
    const repo = makeMockRepo();
    repo.findByCode.mockResolvedValue({
      id: 'evt-existing',
      code: 'JAZZ-2026',
      name: 'Existing Jazz',
      venue: 'Arena',
      category: 'concert',
      startsAt: new Date('2026-07-01T18:00:00.000Z'),
      price: 40,
      seatsAvailable: 100,
      isDeleted: false,
      createdAt: fixedNow,
      updatedAt: fixedNow,
    });

    const service = new EventService(repo, makeBookingRepo(), clock);

    await expect(
      service.createEvent({
        code: 'JAZZ-2026',
        name: 'Duplicate Jazz',
        venue: 'Hall B',
        category: 'concert',
        startsAt: new Date('2026-08-01T18:00:00.000Z'),
        price: 60,
        seatsAvailable: 50,
      }),
    ).rejects.toThrow(ConflictError);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('rejects updating an event to a code owned by another event', async () => {
    const repo = makeMockRepo();
    repo.findById.mockResolvedValue({
      id: 'evt-1',
      code: 'EVT-1',
      name: 'Event One',
      venue: 'Hall A',
      category: 'concert',
      startsAt: new Date('2026-07-01T18:00:00.000Z'),
      price: 40,
      seatsAvailable: 100,
      isDeleted: false,
      createdAt: fixedNow,
      updatedAt: fixedNow,
    });
    repo.findByCode.mockResolvedValue({
      id: 'evt-2',
      code: 'EVT-2',
      name: 'Event Two',
      venue: 'Hall B',
      category: 'sports',
      startsAt: new Date('2026-07-05T18:00:00.000Z'),
      price: 90,
      seatsAvailable: 50,
      isDeleted: false,
      createdAt: fixedNow,
      updatedAt: fixedNow,
    });

    const service = new EventService(repo, makeBookingRepo(), clock);

    await expect(service.updateEvent('evt-1', { code: 'EVT-2' })).rejects.toThrow(ConflictError);
    expect(repo.updateById).not.toHaveBeenCalled();
  });

  it('allows updating an event while keeping its own code', async () => {
    const repo = makeMockRepo();
    const existing = {
      id: 'evt-1',
      code: 'EVT-1',
      name: 'Event One',
      venue: 'Hall A',
      category: 'concert',
      startsAt: new Date('2026-07-01T18:00:00.000Z'),
      price: 40,
      seatsAvailable: 100,
      isDeleted: false,
      createdAt: fixedNow,
      updatedAt: fixedNow,
    };
    repo.findById.mockResolvedValue(existing);
    repo.findByCode.mockResolvedValue(existing);
    repo.updateById.mockResolvedValue({ ...existing, price: 55 });

    const service = new EventService(repo, makeBookingRepo(), clock);
    const updated = await service.updateEvent('evt-1', { code: 'EVT-1', price: 55 });

    expect(updated.price).toBe(55);
  });

  it('rejects updating seatsAvailable below zero', async () => {
    const repo = makeMockRepo();
    repo.findById.mockResolvedValue({
      id: 'evt-1',
      code: 'EVT-1',
      name: 'Event One',
      venue: 'Hall A',
      category: 'concert',
      startsAt: new Date('2026-07-01T18:00:00.000Z'),
      price: 40,
      seatsAvailable: 10,
      isDeleted: false,
      createdAt: fixedNow,
      updatedAt: fixedNow,
    });

    const service = new EventService(repo, makeBookingRepo(), clock);

    await expect(service.updateEvent('evt-1', { seatsAvailable: -1 })).rejects.toThrow(
      ValidationError,
    );
  });

  it('attaches ticketsSold from confirmed bookings to upcoming events, defaulting to 0', async () => {
    const repo = makeMockRepo();
    const base = {
      venue: 'Hall A',
      category: 'concert',
      startsAt: new Date('2026-07-01T18:00:00.000Z'),
      price: 40,
      seatsAvailable: 10,
      isDeleted: false,
      createdAt: fixedNow,
      updatedAt: fixedNow,
    };
    repo.findUpcoming.mockResolvedValue([
      { id: 'evt-1', code: 'A-1', name: 'Alpha', ...base },
      { id: 'evt-2', code: 'B-1', name: 'Beta', ...base },
    ]);
    const salesReader = {
      sumConfirmedTicketsByEventIds: jest.fn().mockResolvedValue({ 'evt-1': 7 }),
    };

    const service = new EventService(repo, makeBookingRepo(), clock, salesReader);
    const events = await service.listUpcomingEvents();

    expect(salesReader.sumConfirmedTicketsByEventIds).toHaveBeenCalledWith(['evt-1', 'evt-2']);
    expect(events.map((e) => [e.id, e.ticketsSold])).toEqual([
      ['evt-1', 7],
      ['evt-2', 0],
    ]);
  });

  it('soft-deletes an existing event and throws NotFoundError if missing', async () => {
    const repo = makeMockRepo();
    const bookingRepo = makeBookingRepo();
    repo.softDeleteById.mockResolvedValueOnce(true).mockResolvedValueOnce(false);

    const service = new EventService(repo, bookingRepo, clock);
    await service.deleteEvent('evt-1');
    expect(bookingRepo.cancelConfirmedByEventId).toHaveBeenCalledWith('evt-1');

    await expect(service.deleteEvent('evt-missing')).rejects.toThrow(NotFoundError);
  });
});
