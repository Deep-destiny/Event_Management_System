import { UserModel } from '../models/user.model';
import { UserRole } from '../types/express';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
}

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: string): Promise<UserRecord | null>;
  create(input: CreateUserInput): Promise<UserRecord>;
}

/** Mongoose-backed repository for User documents. */
export class MongooseUserRepository implements UserRepository {
  async findByEmail(email: string): Promise<UserRecord | null> {
    const doc = await UserModel.findOne({ email: email.toLowerCase().trim() }).exec();
    return doc ? this.toRecord(doc) : null;
  }

  async findById(id: string): Promise<UserRecord | null> {
    const doc = await UserModel.findById(id).exec();
    return doc ? this.toRecord(doc) : null;
  }

  async create(input: CreateUserInput): Promise<UserRecord> {
    const doc = await UserModel.create({
      name: input.name.trim(),
      email: input.email.toLowerCase().trim(),
      passwordHash: input.passwordHash,
      role: input.role,
    });
    return this.toRecord(doc);
  }

  private toRecord(doc: {
    _id: { toString(): string };
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    createdAt: Date;
  }): UserRecord {
    return {
      id: doc._id.toString(),
      name: doc.name,
      email: doc.email,
      passwordHash: doc.passwordHash,
      role: doc.role,
      createdAt: doc.createdAt,
    };
  }
}
