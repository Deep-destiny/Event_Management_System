import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../src/config/env';
import { UserModel } from '../../src/models/user.model';
import { UserRole } from '../../src/types/express';

export interface SeededUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  token: string;
}

/** Creates a user (or admin) directly in MongoDB and returns a signed JWT for integration tests. */
export async function createTestUserWithToken(
  overrides: Partial<{ name: string; email: string; password: string; role: UserRole }> = {},
): Promise<SeededUser> {
  const role = overrides.role ?? 'user';
  const email = overrides.email ?? `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@test.local`;
  const name = overrides.name ?? (role === 'admin' ? 'Admin User' : 'Regular User');
  const passwordHash = await bcrypt.hash(overrides.password ?? 'Password123!', 4);

  const doc = await UserModel.create({
    name,
    email,
    passwordHash,
    role,
  });

  const id = doc._id.toString();
  const token = jwt.sign({ sub: id, email: doc.email, role: doc.role }, env.JWT_SECRET, {
    expiresIn: '1h',
  });

  return { id, name: doc.name, email: doc.email, role: doc.role, token };
}
