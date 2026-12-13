import mongoose from 'mongoose';

/** Connects to MongoDB at the given URI. */
export async function connectDatabase(uri: string): Promise<void> {
  await mongoose.connect(uri);
}

/** Disconnects the active Mongoose connection. */
export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
