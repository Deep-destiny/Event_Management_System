import { ConflictError, NotFoundError, ValidationError } from '../errors/AppError';
import {
  BookingRecord,
  BookingRepository,
  BookingWithEventRecord,
} from '../repositories/booking.repository';
import { EventRepository } from '../repositories/event.repository';
import { Clock } from '../utils/clock';

/** Handles ticket booking and user booking retrieval. */
export class BookingService {
  constructor(
    private readonly bookingRepo: BookingRepository,
    private readonly eventRepo: EventRepository,
    private readonly clock: Clock,
  ) {}

  async bookTickets(userId: string, eventId: string, tickets: number): Promise<BookingRecord> {
    if (typeof tickets !== 'number' || !Number.isInteger(tickets) || tickets < 1) {
      throw new ValidationError('tickets must be a whole number of at least 1');
    }

    const event = await this.eventRepo.findById(eventId);
    if (!event) {
      throw new NotFoundError('Event not found');
    }

    const now = this.clock.now();
    if (event.startsAt.getTime() <= now.getTime()) {
      throw new ValidationError('Cannot book tickets for an event that has already started');
    }

    // Atomic conditional decrement prevents overselling under concurrent requests.
    const updatedEvent = await this.eventRepo.decrementSeatsAtomically(eventId, tickets);
    if (!updatedEvent) {
      throw new ConflictError('Not enough seats available for this event');
    }

    const totalPrice = Number((event.price * tickets).toFixed(2));
    return this.bookingRepo.create({
      userId,
      eventId,
      tickets,
      totalPrice,
      bookedAt: now,
      status: 'confirmed',
    });
  }

  async getUserBookings(userId: string): Promise<BookingWithEventRecord[]> {
    return this.bookingRepo.findByUserId(userId);
  }
}
