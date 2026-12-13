import { ConflictError, NotFoundError, ValidationError } from '../errors/AppError';
import {
  CreateEventData,
  EventRecord,
  EventRepository,
  EventSearchFilters,
  UpdateEventData,
} from '../repositories/event.repository';
import { Clock } from '../utils/clock';

export interface BookingCascadeCanceller {
  cancelConfirmedByEventId(eventId: string): Promise<number>;
}

export interface TicketSalesReader {
  sumConfirmedTicketsByEventIds(eventIds: string[]): Promise<Record<string, number>>;
}

/** Handles event management, code uniqueness enforcement, and upcoming event queries. */
export class EventService {
  constructor(
    private readonly eventRepo: EventRepository,
    private readonly bookingCanceller: BookingCascadeCanceller,
    private readonly clock: Clock,
    private readonly salesReader?: TicketSalesReader,
  ) {}

  async createEvent(data: CreateEventData): Promise<EventRecord> {
    await this.ensureCodeIsUnique(data.code);
    return this.eventRepo.create(data);
  }

  async updateEvent(id: string, data: UpdateEventData): Promise<EventRecord> {
    const existing = await this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    if (data.seatsAvailable !== undefined) {
      if (!Number.isInteger(data.seatsAvailable) || data.seatsAvailable < 0) {
        throw new ValidationError('seatsAvailable must be a non-negative integer');
      }
    }

    if (data.code !== undefined) {
      await this.ensureCodeIsUnique(data.code, id);
    }

    const updated = await this.eventRepo.updateById(id, data);
    if (!updated) {
      throw new NotFoundError('Event not found');
    }
    return updated;
  }

  async deleteEvent(id: string): Promise<void> {
    const deleted = await this.eventRepo.softDeleteById(id);
    if (!deleted) {
      throw new NotFoundError('Event not found');
    }
    await this.bookingCanceller.cancelConfirmedByEventId(id);
  }

  async listUpcomingEvents(): Promise<EventRecord[]> {
    return this.withTicketSales(await this.eventRepo.findUpcoming(this.clock.now()));
  }

  async searchUpcomingEvents(filters: EventSearchFilters): Promise<EventRecord[]> {
    return this.withTicketSales(await this.eventRepo.searchUpcoming(this.clock.now(), filters));
  }

  async addSeats(id: string, seats: number): Promise<EventRecord> {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new ValidationError('seats must be a positive integer');
    }
    const updated = await this.eventRepo.incrementSeats(id, seats);
    if (!updated) {
      throw new NotFoundError('Event not found');
    }
    return updated;
  }

  /** Attaches ticketsSold (confirmed bookings only) so clients can rank best sellers. */
  private async withTicketSales(events: EventRecord[]): Promise<EventRecord[]> {
    if (!this.salesReader || events.length === 0) return events;
    const sold = await this.salesReader.sumConfirmedTicketsByEventIds(events.map((e) => e.id));
    return events.map((event) => ({ ...event, ticketsSold: sold[event.id] ?? 0 }));
  }

  private async ensureCodeIsUnique(code: string, excludeEventId?: string): Promise<void> {
    const normalized = code.trim().toUpperCase();
    const existing = await this.eventRepo.findByCode(normalized);
    if (existing && existing.id !== excludeEventId) {
      throw new ConflictError(`Event code "${normalized}" already exists`);
    }
  }
}
