import { FilterQuery } from 'mongoose';
import { EventDocument, EventModel } from '../models/event.model';

export interface EventRecord {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: Date;
  price: number;
  seatsAvailable: number;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
  /** Tickets held by confirmed bookings. Only populated on listing/search results. */
  ticketsSold?: number;
}

export interface CreateEventData {
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: Date;
  price: number;
  seatsAvailable: number;
}

export type UpdateEventData = Partial<CreateEventData>;

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  fromDate?: Date;
  toDate?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export interface EventRepository {
  findById(id: string): Promise<EventRecord | null>;
  findByCode(code: string): Promise<EventRecord | null>;
  create(data: CreateEventData): Promise<EventRecord>;
  updateById(id: string, data: UpdateEventData): Promise<EventRecord | null>;
  softDeleteById(id: string): Promise<boolean>;
  findUpcoming(now: Date): Promise<EventRecord[]>;
  searchUpcoming(now: Date, filters: EventSearchFilters): Promise<EventRecord[]>;
  decrementSeatsAtomically(id: string, tickets: number): Promise<EventRecord | null>;
  incrementSeats(id: string, seats: number): Promise<EventRecord | null>;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Mongoose-backed repository for Event persistence and atomic seat updates. */
export class MongooseEventRepository implements EventRepository {
  async findById(id: string): Promise<EventRecord | null> {
    const doc = await EventModel.findOne({ _id: id, isDeleted: false }).exec();
    return doc ? this.toRecord(doc) : null;
  }

  async findByCode(code: string): Promise<EventRecord | null> {
    const doc = await EventModel.findOne({
      code: code.trim().toUpperCase(),
      isDeleted: false,
    }).exec();
    return doc ? this.toRecord(doc) : null;
  }

  async create(data: CreateEventData): Promise<EventRecord> {
    const doc = await EventModel.create({
      ...data,
      code: data.code.trim().toUpperCase(),
      category: data.category.trim().toLowerCase(),
      isDeleted: false,
    });
    return this.toRecord(doc);
  }

  async updateById(id: string, data: UpdateEventData): Promise<EventRecord | null> {
    const payload: UpdateEventData = { ...data };
    if (payload.code !== undefined) {
      payload.code = payload.code.trim().toUpperCase();
    }
    if (payload.category !== undefined) {
      payload.category = payload.category.trim().toLowerCase();
    }
    const doc = await EventModel.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: payload },
      { new: true },
    ).exec();
    return doc ? this.toRecord(doc) : null;
  }

  async softDeleteById(id: string): Promise<boolean> {
    const doc = await EventModel.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: { isDeleted: true } },
      { new: true },
    ).exec();
    return doc !== null;
  }

  async findUpcoming(now: Date): Promise<EventRecord[]> {
    const docs = await EventModel.find({
      isDeleted: false,
      startsAt: { $gt: now },
    })
      .sort({ startsAt: 1 })
      .exec();
    return docs.map((d) => this.toRecord(d));
  }

  async searchUpcoming(now: Date, filters: EventSearchFilters): Promise<EventRecord[]> {
    const query: FilterQuery<EventDocument> = {
      isDeleted: false,
      startsAt: { $gt: now },
    };

    if (filters.name) {
      query.name = { $regex: escapeRegex(filters.name.trim()), $options: 'i' };
    }
    if (filters.venue) {
      query.venue = { $regex: escapeRegex(filters.venue.trim()), $options: 'i' };
    }
    if (filters.category) {
      query.category = filters.category.trim().toLowerCase();
    }
    if (filters.fromDate || filters.toDate) {
      const startsAtFilter: { $gt: Date; $gte?: Date; $lte?: Date } = { $gt: now };
      if (filters.fromDate) startsAtFilter.$gte = filters.fromDate;
      if (filters.toDate) startsAtFilter.$lte = filters.toDate;
      query.startsAt = startsAtFilter;
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceFilter: { $gte?: number; $lte?: number } = {};
      if (filters.minPrice !== undefined) priceFilter.$gte = filters.minPrice;
      if (filters.maxPrice !== undefined) priceFilter.$lte = filters.maxPrice;
      query.price = priceFilter;
    }

    const docs = await EventModel.find(query).sort({ startsAt: 1 }).exec();
    return docs.map((d) => this.toRecord(d));
  }

  async decrementSeatsAtomically(id: string, tickets: number): Promise<EventRecord | null> {
    const doc = await EventModel.findOneAndUpdate(
      { _id: id, isDeleted: false, seatsAvailable: { $gte: tickets } },
      { $inc: { seatsAvailable: -tickets } },
      { new: true },
    ).exec();
    return doc ? this.toRecord(doc) : null;
  }

  async incrementSeats(id: string, seats: number): Promise<EventRecord | null> {
    const doc = await EventModel.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $inc: { seatsAvailable: seats } },
      { new: true },
    ).exec();
    return doc ? this.toRecord(doc) : null;
  }

  private toRecord(doc: EventDocument): EventRecord {
    return {
      id: doc._id.toString(),
      code: doc.code,
      name: doc.name,
      venue: doc.venue,
      category: doc.category,
      startsAt: doc.startsAt,
      price: doc.price,
      seatsAvailable: doc.seatsAvailable,
      isDeleted: doc.isDeleted,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}
