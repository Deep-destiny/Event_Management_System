import { ConflictError, NotFoundError, ValidationError } from '../../src/errors/AppError';
import { BookingRepository } from '../../src/repositories/booking.repository';
import { EventRecord, EventRepository } from '../../src/repositories/event.repository';
import { BookingService } from '../../src/services/booking.service';
import { Clock } from '../../src/utils/clock';

describe('BookingService - bookTickets (unit)', () => {
  const fixedNow = new Date('2026-06-10T10:00:00.000Z');
  const clock: Clock = { now: () => fixedNow };

  const upcomingEvent: EventRecord = {
    id: 'evt-1',
    code: 'JAZZ-1',
    name: 'Jazz Night',
    venue: 'Main Hall',
    category: 'concert',
    startsAt: new Date('2026-06-20T19:00:00.000Z'),
    price: 50,
    seatsAvailable: 10,
    isDeleted: false,
    createdAt: fixedNow,
    updatedAt: fixedNow,
  };

  const makeEventRepo = (): jest.Mocked<EventRepository> => ({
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

  const makeBookingRepo = (): jest.Mocked<BookingRepository> => ({
    create: jest.fn(),
    findById: jest.fn(),
    findByUserId: jest.fn(),
    markCancelledAtomically: jest.fn(),
    cancelConfirmedByEventId: jest.fn(),
  });

  it('books tickets atomically and stores totalPrice = price * tickets', async () => {
    const eventRepo = makeEventRepo();
    const bookingRepo = makeBookingRepo();

    eventRepo.findById.mockResolvedValue(upcomingEvent);
    eventRepo.decrementSeatsAtomically.mockResolvedValue({
      ...upcomingEvent,
      seatsAvailable: 7,
    });
    bookingRepo.create.mockImplementation(async (data) => ({
      id: 'bkg-1',
      ...data,
    }));

    const service = new BookingService(bookingRepo, eventRepo, clock);
    const booking = await service.bookTickets('user-1', 'evt-1', 3);

    expect(eventRepo.decrementSeatsAtomically).toHaveBeenCalledWith('evt-1', 3);
    expect(booking).toMatchObject({
      id: 'bkg-1',
      userId: 'user-1',
      eventId: 'evt-1',
      tickets: 3,
      totalPrice: 150,
      bookedAt: fixedNow,
      status: 'confirmed',
    });
  });

  it.each([0, -1, 1.5, NaN])('rejects invalid ticket count %s without touching seats', async (badTickets) => {
    const eventRepo = makeEventRepo();
    const bookingRepo = makeBookingRepo();
    const service = new BookingService(bookingRepo, eventRepo, clock);

    await expect(service.bookTickets('user-1', 'evt-1', badTickets)).rejects.toThrow(ValidationError);
    expect(eventRepo.decrementSeatsAtomically).not.toHaveBeenCalled();
    expect(bookingRepo.create).not.toHaveBeenCalled();
  });

  it('rejects booking for a past or already-started event', async () => {
    const eventRepo = makeEventRepo();
    const bookingRepo = makeBookingRepo();

    eventRepo.findById.mockResolvedValue({
      ...upcomingEvent,
      startsAt: new Date('2026-06-10T09:59:00.000Z'),
    });

    const service = new BookingService(bookingRepo, eventRepo, clock);
    await expect(service.bookTickets('user-1', 'evt-1', 1)).rejects.toThrow(ValidationError);
    expect(eventRepo.decrementSeatsAtomically).not.toHaveBeenCalled();
  });

  it('rejects booking with ConflictError when not enough seats remain', async () => {
    const eventRepo = makeEventRepo();
    const bookingRepo = makeBookingRepo();

    eventRepo.findById.mockResolvedValue(upcomingEvent);
    eventRepo.decrementSeatsAtomically.mockResolvedValue(null);

    const service = new BookingService(bookingRepo, eventRepo, clock);
    await expect(service.bookTickets('user-1', 'evt-1', 11)).rejects.toThrow(ConflictError);
    expect(bookingRepo.create).not.toHaveBeenCalled();
  });

  it('throws NotFoundError when event does not exist', async () => {
    const eventRepo = makeEventRepo();
    const bookingRepo = makeBookingRepo();
    eventRepo.findById.mockResolvedValue(null);

    const service = new BookingService(bookingRepo, eventRepo, clock);
    await expect(service.bookTickets('user-1', 'missing', 1)).rejects.toThrow(NotFoundError);
  });
});
