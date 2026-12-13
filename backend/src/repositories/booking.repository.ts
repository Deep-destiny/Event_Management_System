import { Types } from 'mongoose';
import { BookingDocument, BookingModel, BookingStatus } from '../models/booking.model';
import { EventDocument } from '../models/event.model';

export interface BookingRecord {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: BookingStatus;
}

export interface BookingEventSummary {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: Date;
  price: number;
  isDeleted: boolean;
}

export interface BookingWithEventRecord extends BookingRecord {
  event: BookingEventSummary;
}

export interface CreateBookingData {
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: BookingStatus;
}

export interface BookingRepository {
  create(data: CreateBookingData): Promise<BookingRecord>;
  findById(id: string): Promise<BookingRecord | null>;
  findByUserId(userId: string): Promise<BookingWithEventRecord[]>;
  markCancelledAtomically(id: string, userId: string): Promise<BookingRecord | null>;
  cancelConfirmedByEventId(eventId: string): Promise<number>;
}

/** Mongoose-backed repository for Booking persistence and atomic status transitions. */
export class MongooseBookingRepository implements BookingRepository {
  async create(data: CreateBookingData): Promise<BookingRecord> {
    const doc = await BookingModel.create({
      user: data.userId,
      event: data.eventId,
      tickets: data.tickets,
      totalPrice: data.totalPrice,
      bookedAt: data.bookedAt,
      status: data.status,
    });
    return this.toRecord(doc);
  }

  async findById(id: string): Promise<BookingRecord | null> {
    const doc = await BookingModel.findById(id).exec();
    return doc ? this.toRecord(doc) : null;
  }

  async findByUserId(userId: string): Promise<BookingWithEventRecord[]> {
    const docs = await BookingModel.find({ user: userId })
      .populate<{ event: EventDocument }>('event')
      .sort({ bookedAt: -1 })
      .exec();

    return docs
      .filter((doc) => doc.event !== null)
      .map((doc) => ({
        id: doc._id.toString(),
        userId: doc.user.toString(),
        eventId: doc.event._id.toString(),
        tickets: doc.tickets,
        totalPrice: doc.totalPrice,
        bookedAt: doc.bookedAt,
        status: doc.status,
        event: {
          id: doc.event._id.toString(),
          code: doc.event.code,
          name: doc.event.name,
          venue: doc.event.venue,
          category: doc.event.category,
          startsAt: doc.event.startsAt,
          price: doc.event.price,
          isDeleted: doc.event.isDeleted,
        },
      }));
  }

  async markCancelledAtomically(id: string, userId: string): Promise<BookingRecord | null> {
    const doc = await BookingModel.findOneAndUpdate(
      { _id: id, user: userId, status: 'confirmed' },
      { $set: { status: 'cancelled' } },
      { new: true },
    ).exec();
    return doc ? this.toRecord(doc) : null;
  }

  async cancelConfirmedByEventId(eventId: string): Promise<number> {
    const result = await BookingModel.updateMany(
      { event: eventId, status: 'confirmed' },
      { $set: { status: 'cancelled' } },
    ).exec();
    return result.modifiedCount;
  }

  /** Sums tickets of confirmed bookings per event. Events with no sales are omitted. */
  async sumConfirmedTicketsByEventIds(eventIds: string[]): Promise<Record<string, number>> {
    if (eventIds.length === 0) return {};

    const rows = await BookingModel.aggregate<{ _id: Types.ObjectId; ticketsSold: number }>([
      {
        $match: {
          event: { $in: eventIds.map((id) => new Types.ObjectId(id)) },
          status: 'confirmed',
        },
      },
      { $group: { _id: '$event', ticketsSold: { $sum: '$tickets' } } },
    ]).exec();

    return Object.fromEntries(rows.map((row) => [row._id.toString(), row.ticketsSold]));
  }

  private toRecord(doc: BookingDocument): BookingRecord {
    return {
      id: doc._id.toString(),
      userId: doc.user.toString(),
      eventId: doc.event.toString(),
      tickets: doc.tickets,
      totalPrice: doc.totalPrice,
      bookedAt: doc.bookedAt,
      status: doc.status,
    };
  }
}
