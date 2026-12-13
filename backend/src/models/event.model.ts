import mongoose, { Document, Schema } from 'mongoose';

export interface EventDocument extends Document {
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
}

const eventSchema = new Schema<EventDocument>(
  {
    code: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, lowercase: true },
    startsAt: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    seatsAvailable: { type: Number, required: true, min: 0 },
    isDeleted: { type: Boolean, default: false, required: true },
  },
  { timestamps: true },
);

// Enforce unique event codes across active (non-deleted) events
eventSchema.index(
  { code: 1 },
  { unique: true, partialFilterExpression: { isDeleted: false } },
);

export const EventModel = mongoose.model<EventDocument>('Event', eventSchema);
