import { AuthService } from '../../src/services/auth.service';
import { UserRepository } from '../../src/repositories/user.repository';
import { ConflictError, UnauthorizedError } from '../../src/errors/AppError';

describe('AuthService (unit)', () => {
  const makeMockRepo = (): jest.Mocked<UserRepository> => ({
    findByEmail: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
  });

  it('registers a user with a hashed password, default user role, and JWT', async () => {
    const repo = makeMockRepo();
    repo.findByEmail.mockResolvedValue(null);
    repo.create.mockImplementation(async (data) => ({
      id: 'user-1',
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role: data.role,
      createdAt: new Date(),
    }));

    const service = new AuthService(repo, 'test-jwt-secret-1234', '1d');
    const result = await service.register({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123!',
    });

    expect(repo.create).toHaveBeenCalledTimes(1);
    const createdArg = repo.create.mock.calls[0][0];
    expect(createdArg.passwordHash).not.toBe('Password123!');
    expect(createdArg.passwordHash.startsWith('$2')).toBe(true);
    expect(createdArg.role).toBe('user');
    expect(result.user).toEqual({
      id: 'user-1',
      name: 'Alice',
      email: 'alice@example.com',
      role: 'user',
    });
    expect(typeof result.token).toBe('string');
    expect(result.token.length).toBeGreaterThan(20);
  });

  it('rejects duplicate email registration with ConflictError', async () => {
    const repo = makeMockRepo();
    repo.findByEmail.mockResolvedValue({
      id: 'existing-1',
      name: 'Alice',
      email: 'alice@example.com',
      passwordHash: 'hash',
      role: 'user',
      createdAt: new Date(),
    });

    const service = new AuthService(repo, 'test-jwt-secret-1234', '1d');

    await expect(
      service.register({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123!',
      }),
    ).rejects.toThrow(ConflictError);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('logs in a valid user and returns a JWT token', async () => {
    const repo = makeMockRepo();
    repo.findByEmail.mockResolvedValue(null);
    repo.create.mockImplementation(async (data) => ({
      id: 'user-1',
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role: data.role,
      createdAt: new Date(),
    }));

    const service = new AuthService(repo, 'test-jwt-secret-1234', '1d');
    await service.register({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123!',
    });

    const storedUser = repo.create.mock.calls[0][0];
    repo.findByEmail.mockResolvedValue({
      id: 'user-1',
      name: storedUser.name,
      email: storedUser.email,
      passwordHash: storedUser.passwordHash,
      role: storedUser.role,
      createdAt: new Date(),
    });

    const loginResult = await service.login({
      email: 'alice@example.com',
      password: 'Password123!',
    });

    expect(loginResult.user).toEqual({
      id: 'user-1',
      name: 'Alice',
      email: 'alice@example.com',
      role: 'user',
    });
    expect(typeof loginResult.token).toBe('string');
  });

  it('rejects login with wrong password or unknown email with UnauthorizedError', async () => {
    const repo = makeMockRepo();
    repo.findByEmail.mockResolvedValue(null);

    const service = new AuthService(repo, 'test-jwt-secret-1234', '1d');

    await expect(
      service.login({ email: 'missing@example.com', password: 'Password123!' }),
    ).rejects.toThrow(UnauthorizedError);
  });
});
