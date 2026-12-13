import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../src/errors/AppError';
import { BookingRecord, BookingRepository } from '../../src/repositories/booking.repository';
import { EventRecord, EventRepository } from '../../src/repositories/event.repository';
import { BookingService } from '../../src/services/booking.service';
import { Clock } from '../../src/utils/clock';

describe('BookingService - cancelBooking (unit)', () => {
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
    seatsAvailable: 7,
    isDeleted: false,
    createdAt: fixedNow,
    updatedAt: fixedNow,
  };

  const confirmedBooking: BookingRecord = {
    id: 'bkg-1',
    userId: 'user-1',
    eventId: 'evt-1',
    tickets: 3,
    totalPrice: 150,
    bookedAt: new Date('2026-06-09T10:00:00.000Z'),
    status: 'confirmed',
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

  it('cancels a confirmed booking for the owner before event start and restores seats', async () => {
    const eventRepo = makeEventRepo();
    const bookingRepo = makeBookingRepo();

    bookingRepo.findById.mockResolvedValue(confirmedBooking);
    eventRepo.findById.mockResolvedValue(upcomingEvent);
    bookingRepo.markCancelledAtomically.mockResolvedValue({
      ...confirmedBooking,
      status: 'cancelled',
    });
    eventRepo.incrementSeats.mockResolvedValue({ ...upcomingEvent, seatsAvailable: 10 });

    const service = new BookingService(bookingRepo, eventRepo, clock);
    const cancelled = await service.cancelBooking('user-1', 'bkg-1');

    expect(cancelled.status).toBe('cancelled');
    expect(bookingRepo.markCancelledAtomically).toHaveBeenCalledWith('bkg-1', 'user-1');
    expect(eventRepo.incrementSeats).toHaveBeenCalledWith('evt-1', 3);
  });

  it('rejects cancellation by a different user with ForbiddenError', async () => {
    const eventRepo = makeEventRepo();
    const bookingRepo = makeBookingRepo();
    bookingRepo.findById.mockResolvedValue(confirmedBooking);

    const service = new BookingService(bookingRepo, eventRepo, clock);
    await expect(service.cancelBooking('other-user', 'bkg-1')).rejects.toThrow(ForbiddenError);
    expect(eventRepo.incrementSeats).not.toHaveBeenCalled();
  });

  it('rejects double cancellation with ConflictError without restoring seats twice', async () => {
    const eventRepo = makeEventRepo();
    const bookingRepo = makeBookingRepo();
    bookingRepo.findById.mockResolvedValue({ ...confirmedBooking, status: 'cancelled' });

    const service = new BookingService(bookingRepo, eventRepo, clock);
    await expect(service.cancelBooking('user-1', 'bkg-1')).rejects.toThrow(ConflictError);
    expect(eventRepo.incrementSeats).not.toHaveBeenCalled();
  });

  it('rejects cancellation after the event has already started', async () => {
    const eventRepo = makeEventRepo();
    const bookingRepo = makeBookingRepo();
    bookingRepo.findById.mockResolvedValue(confirmedBooking);
    eventRepo.findById.mockResolvedValue({
      ...upcomingEvent,
      startsAt: new Date('2026-06-10T09:00:00.000Z'),
    });

    const service = new BookingService(bookingRepo, eventRepo, clock);
    await expect(service.cancelBooking('user-1', 'bkg-1')).rejects.toThrow(ValidationError);
    expect(bookingRepo.markCancelledAtomically).not.toHaveBeenCalled();
    expect(eventRepo.incrementSeats).not.toHaveBeenCalled();
  });

  it('throws NotFoundError when booking does not exist', async () => {
    const eventRepo = makeEventRepo();
    const bookingRepo = makeBookingRepo();
    bookingRepo.findById.mockResolvedValue(null);

    const service = new BookingService(bookingRepo, eventRepo, clock);
    await expect(service.cancelBooking('user-1', 'missing')).rejects.toThrow(NotFoundError);
  });
});
