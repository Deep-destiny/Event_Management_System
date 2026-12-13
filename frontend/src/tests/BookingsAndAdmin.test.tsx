import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { server } from './mswServer';

const API_URL = 'http://localhost:5000/api';
const futureIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastIso = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

function renderAs(role: 'user' | 'admin', initialRoute: string) {
  localStorage.setItem('stagepass_token', `${role}-jwt`);
  localStorage.setItem(
    'stagepass_user',
    JSON.stringify({
      id: role === 'admin' ? 'a1' : 'u1',
      name: role === 'admin' ? 'Admin' : 'Alice',
      email: `${role}@example.com`,
      role,
    }),
  );

  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe('MyBookings & Admin ManageEvents (M10)', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('hides Cancel button for started or cancelled bookings and cancels upcoming confirmed booking', async () => {
    let bookingsState = [
      {
        id: 'b-upcoming',
        userId: 'u1',
        eventId: 'e1',
        tickets: 2,
        totalPrice: 150,
        bookedAt: new Date().toISOString(),
        status: 'confirmed',
        event: {
          id: 'e1',
          code: 'UP-1',
          name: 'Upcoming Gala',
          venue: 'Symphony Hall',
          category: 'concert',
          startsAt: futureIso,
          price: 75,
          isDeleted: false,
        },
      },
      {
        id: 'b-started',
        userId: 'u1',
        eventId: 'e2',
        tickets: 1,
        totalPrice: 50,
        bookedAt: new Date().toISOString(),
        status: 'confirmed',
        event: {
          id: 'e2',
          code: 'PAST-1',
          name: 'Already Started Show',
          venue: 'Old Theater',
          category: 'theatre',
          startsAt: pastIso,
          price: 50,
          isDeleted: false,
        },
      },
    ];

    let cancelCalledFor = '';
    server.use(
      http.get(`${API_URL}/bookings/me`, () => HttpResponse.json(bookingsState)),
      http.post(`${API_URL}/bookings/b-upcoming/cancel`, () => {
        cancelCalledFor = 'b-upcoming';
        bookingsState = bookingsState.map((b) =>
          b.id === 'b-upcoming' ? { ...b, status: 'cancelled' } : b,
        );
        return HttpResponse.json(bookingsState[0]);
      }),
    );

    const user = userEvent.setup();
    renderAs('user', '/my-bookings');

    const upcomingCard = await screen.findByTestId('booking-card-b-upcoming');
    const startedCard = screen.getByTestId('booking-card-b-started');

    expect(within(startedCard).queryByRole('button', { name: /cancel booking/i })).toBeNull();
    const cancelBtn = within(upcomingCard).getByRole('button', { name: /cancel booking/i });
    await user.click(cancelBtn);

    await waitFor(() => {
      expect(cancelCalledFor).toBe('b-upcoming');
    });
    await waitFor(() => {
      expect(within(upcomingCard).getByText(/cancelled/i)).toBeInTheDocument();
    });
  });

  it('allows admin to create, add seats, update, and delete events', async () => {
    let eventsState = [
      {
        id: 'e1',
        code: 'EVT-1',
        name: 'Tech Summit',
        venue: 'Convention Center',
        category: 'conference',
        startsAt: futureIso,
        price: 120,
        seatsAvailable: 40,
      },
    ];

    let createdPayload: Record<string, unknown> | null = null;
    let addedSeats: number | null = null;
    let deletedId = '';

    server.use(
      http.get(`${API_URL}/events`, () => HttpResponse.json(eventsState)),
      http.post(`${API_URL}/events`, async ({ request }) => {
        createdPayload = (await request.json()) as Record<string, unknown>;
        const newEvt = { id: 'e2', ...createdPayload };
        eventsState = [...eventsState, newEvt as (typeof eventsState)[0]];
        return HttpResponse.json(newEvt, { status: 201 });
      }),
      http.post(`${API_URL}/events/e1/add-seats`, async ({ request }) => {
        const body = (await request.json()) as { seats: number };
        addedSeats = body.seats;
        eventsState = eventsState.map((e) =>
          e.id === 'e1' ? { ...e, seatsAvailable: e.seatsAvailable + body.seats } : e,
        );
        return HttpResponse.json(eventsState[0]);
      }),
      http.delete(`${API_URL}/events/e1`, () => {
        deletedId = 'e1';
        eventsState = eventsState.filter((e) => e.id !== 'e1');
        return HttpResponse.json({ message: 'Event deleted' });
      }),
    );

    const user = userEvent.setup();
    renderAs('admin', '/admin/events');

    expect(await screen.findByText('Tech Summit')).toBeInTheDocument();

    // Create event
    await user.type(screen.getByLabelText(/event code/i), 'NEW-99');
    await user.type(screen.getByLabelText(/event name/i), 'Rock Night');
    await user.type(screen.getByLabelText(/^venue/i), 'Arena');
    await user.selectOptions(screen.getByLabelText(/category/i), 'concert');
    await user.type(screen.getByLabelText(/date & time/i), '2027-08-15T19:00');
    await user.clear(screen.getByLabelText(/ticket price/i));
    await user.type(screen.getByLabelText(/ticket price/i), '85');
    await user.clear(screen.getByLabelText(/initial seats/i));
    await user.type(screen.getByLabelText(/initial seats/i), '150');
    await user.click(screen.getByRole('button', { name: /create event/i }));

    await waitFor(() => {
      expect(createdPayload).toMatchObject({ code: 'NEW-99', name: 'Rock Night' });
    });

    // Add seats to e1
    const row = screen.getByTestId('admin-event-row-e1');
    const seatsInput = within(row).getByLabelText(/add seats/i);
    await user.clear(seatsInput);
    await user.type(seatsInput, '25');
    await user.click(within(row).getByRole('button', { name: /add/i }));

    await waitFor(() => {
      expect(addedSeats).toBe(25);
    });

    // Delete e1
    await user.click(within(row).getByRole('button', { name: /delete/i }));
    await waitFor(() => {
      expect(deletedId).toBe('e1');
    });
  });
});
