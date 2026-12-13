import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { server } from './mswServer';

const API_URL = 'http://localhost:5000/api';

function renderWithAuth(initialEntries = ['/']) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe('Frontend Auth & Protected Routes (M8)', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('redirects unauthenticated users to /login when visiting /', async () => {
    renderWithAuth(['/']);
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('validates login form and shows server error on invalid credentials', async () => {
    server.use(
      http.post(`${API_URL}/auth/login`, () =>
        HttpResponse.json({ message: 'Invalid email or password' }, { status: 401 }),
      ),
    );

    const user = userEvent.setup();
    renderWithAuth(['/login']);

    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText(/please enter a valid email/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument();
  });

  it('logs in user, stores token in localStorage, and navigates to dashboard', async () => {
    server.use(
      http.post(`${API_URL}/auth/login`, () =>
        HttpResponse.json({
          token: 'jwt-token-123',
          user: { id: 'u1', name: 'Alice', email: 'alice@example.com', role: 'user' },
        }),
      ),
      http.get(`${API_URL}/events`, () => HttpResponse.json([])),
    );

    const user = userEvent.setup();
    renderWithAuth(['/login']);

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(localStorage.getItem('stagepass_token')).toBe('jwt-token-123');
    });
    expect(await screen.findByRole('heading', { name: /upcoming events/i })).toBeInTheDocument();
    expect(await screen.findByText(/no upcoming events found/i)).toBeInTheDocument();
  });

  it('registers a new user and stores token', async () => {
    server.use(
      http.post(`${API_URL}/auth/register`, () =>
        HttpResponse.json(
          {
            token: 'jwt-reg-456',
            user: { id: 'u2', name: 'Bob', email: 'bob@example.com', role: 'user' },
          },
          { status: 201 },
        ),
      ),
      http.get(`${API_URL}/events`, () => HttpResponse.json([])),
    );

    const user = userEvent.setup();
    renderWithAuth(['/register']);

    await user.type(screen.getByLabelText(/full name/i), 'Bob');
    await user.type(screen.getByLabelText(/email/i), 'bob@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(localStorage.getItem('stagepass_token')).toBe('jwt-reg-456');
    });
    expect(await screen.findByRole('heading', { name: /upcoming events/i })).toBeInTheDocument();
    expect(await screen.findByText(/no upcoming events found/i)).toBeInTheDocument();
  });

  it('prevents non-admin users from accessing /admin/events', async () => {
    localStorage.setItem('stagepass_token', 'user-jwt');
    localStorage.setItem(
      'stagepass_user',
      JSON.stringify({ id: 'u1', name: 'Alice', email: 'alice@example.com', role: 'user' }),
    );
    server.use(http.get(`${API_URL}/events`, () => HttpResponse.json([])));

    renderWithAuth(['/admin/events']);
    expect(await screen.findByRole('heading', { name: /upcoming events/i })).toBeInTheDocument();
    expect(await screen.findByText(/no upcoming events found/i)).toBeInTheDocument();
  });
});
