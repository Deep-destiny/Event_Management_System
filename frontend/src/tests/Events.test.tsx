import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { server } from './mswServer';

const API_URL = 'http://localhost:5000/api';

const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastIso = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

const sampleEvents = [
  {
    id: 'e1',
    code: 'SYMP-1',
    name: 'Midnight Symphony',
    venue: 'Grand Opera House',
    category: 'concert',
    startsAt: futureIso,
    price: 75,
    seatsAvailable: 5,
  },
  {
    id: 'e2',
    code: 'SOLD-1',
    name: 'Sold Out Comedy',
    venue: 'Laugh Factory',
    category: 'theatre',
    startsAt: futureIso,
    price: 40,
    seatsAvailable: 0,
  },
  {
    id: 'e3',
    code: 'PAST-1',
    name: 'Started Expo',
    venue: 'Expo Hall',
    category: 'conference',
    startsAt: pastIso,
    price: 99,
    seatsAvailable: 20,
  },
];

function renderEventsPage() {
  localStorage.setItem('stagepass_token', 'test-jwt');
  localStorage.setItem(
    'stagepass_user',
    JSON.stringify({ id: 'u1', name: 'Alice', email: 'alice@example.com', role: 'user' }),
  );

  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe('Events Dashboard, Search & Book Modal (M9)', () => {
  beforeEach(() => {
    server.use(http.get(`${API_URL}/events`, () => HttpResponse.json(sampleEvents)));
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('displays events and disables Book button when sold out or already started', async () => {
    renderEventsPage();

    expect(await screen.findByText('Midnight Symphony')).toBeInTheDocument();
    expect(screen.getByText('Sold Out Comedy')).toBeInTheDocument();
    expect(screen.getByText('Started Expo')).toBeInTheDocument();

    const availableCard = screen.getByTestId('event-card-e1');
    const soldOutCard = screen.getByTestId('event-card-e2');
    const startedCard = screen.getByTestId('event-card-e3');

    expect(within(availableCard).getByRole('button', { name: /book/i })).toBeEnabled();
    expect(within(soldOutCard).getByRole('button', { name: /sold out/i })).toBeDisabled();
    expect(within(startedCard).getByRole('button', { name: /started/i })).toBeDisabled();
  });

  it('filters events using search endpoint', async () => {
    let capturedCategory = '';
    server.use(
      http.get(`${API_URL}/events/search`, ({ request }) => {
        const url = new URL(request.url);
        capturedCategory = url.searchParams.get('category') ?? '';
        return HttpResponse.json([sampleEvents[0]]);
      }),
    );

    const user = userEvent.setup();
    renderEventsPage();

    await screen.findByText('Midnight Symphony');
    await user.selectOptions(screen.getByLabelText(/category/i), 'concert');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    await waitFor(() => {
      expect(capturedCategory).toBe('concert');
    });
    expect(screen.queryByText('Sold Out Comedy')).not.toBeInTheDocument();
  });

  it('opens Book modal, enforces max ticket picker, and submits booking', async () => {
    let bookedTickets = 0;
    server.use(
      http.post(`${API_URL}/events/e1/book`, async ({ request }) => {
        const body = (await request.json()) as { tickets: number };
        bookedTickets = body.tickets;
        return HttpResponse.json(
          {
            id: 'bkg-new',
            userId: 'u1',
            eventId: 'e1',
            tickets: body.tickets,
            totalPrice: 75 * body.tickets,
            bookedAt: new Date().toISOString(),
            status: 'confirmed',
          },
          { status: 201 },
        );
      }),
    );

    const user = userEvent.setup();
    renderEventsPage();

    const availableCard = await screen.findByTestId('event-card-e1');
    await user.click(within(availableCard).getByRole('button', { name: /book/i }));

    const modal = await screen.findByRole('dialog');
    const ticketInput = within(modal).getByLabelText(/number of tickets/i) as HTMLInputElement;
    expect(ticketInput.min).toBe('1');
    expect(ticketInput.max).toBe('5');

    await user.clear(ticketInput);
    await user.type(ticketInput, '3');
    expect(within(modal).getByText(/\$225\.00/)).toBeInTheDocument();

    await user.click(within(modal).getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(bookedTickets).toBe(3);
    });
    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument();
  });
});
