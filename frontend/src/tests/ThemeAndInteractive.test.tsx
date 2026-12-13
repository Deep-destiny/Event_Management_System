import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { server } from './mswServer';

const API_URL = 'http://localhost:5000/api';
const futureIso1 = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
const futureIso2 = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();

const sampleEvents = [
  {
    id: 'e1',
    code: 'CONC-1',
    name: 'Jazz Evening',
    venue: 'Blue Note',
    category: 'concert',
    startsAt: futureIso2,
    price: 90,
    seatsAvailable: 6,
  },
  {
    id: 'e2',
    code: 'CONF-1',
    name: 'React Summit',
    venue: 'Tech Hub',
    category: 'conference',
    startsAt: futureIso1,
    price: 40,
    seatsAvailable: 50,
  },
];

function renderAppAt(route: string) {
  localStorage.setItem('stagepass_token', 'test-jwt');
  localStorage.setItem(
    'stagepass_user',
    JSON.stringify({ id: 'u1', name: 'Alice', email: 'alice@example.com', role: 'user' }),
  );

  return render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[route]}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe('Dark/Light Theme & Interactive UI', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('toggles between dark and light mode and persists preference', async () => {
    server.use(http.get(`${API_URL}/events`, () => HttpResponse.json([])));
    const user = userEvent.setup();

    renderAppAt('/');
    await screen.findByText(/no upcoming events found/i);

    expect(document.documentElement.classList.contains('dark')).toBe(true);

    const toggleBtn = screen.getByRole('button', { name: /^switch to light mode$/i });
    await user.click(toggleBtn);

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('stagepass_theme')).toBe('light');

    const backToDark = screen.getByRole('button', { name: /^switch to dark mode$/i });
    await user.click(backToDark);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('stagepass_theme')).toBe('dark');
  });

  it('supports quick category pills and client-side sorting on Events dashboard', async () => {
    server.use(
      http.get(`${API_URL}/events`, () => HttpResponse.json(sampleEvents)),
      http.get(`${API_URL}/events/search`, ({ request }) => {
        const cat = new URL(request.url).searchParams.get('category');
        return HttpResponse.json(sampleEvents.filter((e) => e.category === cat));
      }),
    );

    const user = userEvent.setup();
    renderAppAt('/');

    await screen.findByText('Jazz Evening');
    await screen.findByText('React Summit');

    // Sort by Price: High to Low -> Jazz Evening ($90) appears before React Summit ($40)
    await user.selectOptions(screen.getByLabelText(/sort events/i), 'price-desc');
    const cards = screen.getAllByRole('article');
    expect(within(cards[0]).getByText('Jazz Evening')).toBeInTheDocument();

    // Quick category pill click
    await user.click(screen.getByRole('button', { name: 'Conference' }));
    await waitFor(() => {
      expect(screen.queryByText('Jazz Evening')).not.toBeInTheDocument();
    });
    expect(screen.getByText('React Summit')).toBeInTheDocument();
  });

  it('supports +/- ticket stepper and Escape key close in BookModal', async () => {
    server.use(http.get(`${API_URL}/events`, () => HttpResponse.json([sampleEvents[0]])));
    const user = userEvent.setup();

    renderAppAt('/');
    const card = await screen.findByTestId('event-card-e1');
    await user.click(within(card).getByRole('button', { name: /book tickets/i }));

    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /increase tickets/i }));
    await user.click(within(dialog).getByRole('button', { name: /increase tickets/i }));

    expect(within(dialog).getByLabelText(/number of tickets/i)).toHaveValue(3);
    expect(within(dialog).getByText('$270.00')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /decrease tickets/i }));
    expect(within(dialog).getByLabelText(/number of tickets/i)).toHaveValue(2);

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('filters bookings by status tabs on My Bookings page', async () => {
    server.use(
      http.get(`${API_URL}/bookings/me`, () =>
        HttpResponse.json([
          {
            id: 'b1',
            userId: 'u1',
            eventId: 'e1',
            tickets: 2,
            totalPrice: 180,
            bookedAt: new Date().toISOString(),
            status: 'confirmed',
            event: { ...sampleEvents[0], isDeleted: false },
          },
          {
            id: 'b2',
            userId: 'u1',
            eventId: 'e2',
            tickets: 1,
            totalPrice: 40,
            bookedAt: new Date().toISOString(),
            status: 'cancelled',
            event: { ...sampleEvents[1], isDeleted: false },
          },
        ]),
      ),
    );

    const user = userEvent.setup();
    renderAppAt('/my-bookings');

    expect(await screen.findByText('Jazz Evening')).toBeInTheDocument();
    expect(screen.getByText('React Summit')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /cancelled \(1\)/i }));
    expect(screen.queryByText('Jazz Evening')).not.toBeInTheDocument();
    expect(screen.getByText('React Summit')).toBeInTheDocument();
  });
});
