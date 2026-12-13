import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { rankTopSellers } from '../lib/popularity';
import { EventItem } from '../types';
import { server } from './mswServer';

const API_URL = 'http://localhost:5000/api';
const inDays = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const makeEvent = (overrides: Partial<EventItem> & { id: string }): EventItem => ({
  code: `CODE-${overrides.id}`,
  name: `Event ${overrides.id}`,
  venue: 'Main Hall',
  category: 'concert',
  startsAt: inDays(7),
  price: 50,
  seatsAvailable: 100,
  ...overrides,
});

function renderEvents(events: EventItem[]) {
  server.use(http.get(`${API_URL}/events`, () => HttpResponse.json(events)));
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

describe('rankTopSellers', () => {
  it('ranks by tickets sold, drops events with no sales, and caps the podium', () => {
    const ranked = rankTopSellers([
      makeEvent({ id: 'a', ticketsSold: 4 }),
      makeEvent({ id: 'b', ticketsSold: 0 }),
      makeEvent({ id: 'c', ticketsSold: 30 }),
      makeEvent({ id: 'd' }),
      makeEvent({ id: 'e', ticketsSold: 12 }),
      makeEvent({ id: 'f', ticketsSold: 9 }),
    ]);

    expect(ranked.map((e) => e.id)).toEqual(['c', 'e', 'f']);
  });

  it('breaks ties in favour of the show that starts sooner', () => {
    const ranked = rankTopSellers([
      makeEvent({ id: 'later', ticketsSold: 5, startsAt: inDays(20) }),
      makeEvent({ id: 'sooner', ticketsSold: 5, startsAt: inDays(3) }),
    ]);

    expect(ranked.map((e) => e.id)).toEqual(['sooner', 'later']);
  });
});

describe('Top sellers & burning cards on the Events dashboard', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('shows a podium ordered by tickets sold and opens the booking modal from it', async () => {
    const user = userEvent.setup();
    renderEvents([
      makeEvent({ id: 'e1', name: 'Jazz Evening', ticketsSold: 5 }),
      makeEvent({ id: 'e2', name: 'React Summit', category: 'conference', ticketsSold: 12 }),
      makeEvent({ id: 'e3', name: 'Quiet Recital', ticketsSold: 0 }),
    ]);

    const podium = await screen.findByRole('region', { name: /top sellers/i });
    const places = within(podium).getAllByRole('listitem');

    expect(places).toHaveLength(2);
    expect(within(places[0]).getByText('React Summit')).toBeInTheDocument();
    expect(within(places[0]).getByText('12')).toBeInTheDocument();
    expect(within(places[1]).getByText('Jazz Evening')).toBeInTheDocument();
    expect(within(podium).queryByText('Quiet Recital')).not.toBeInTheDocument();

    await user.click(within(podium).getByRole('button', { name: 'Book React Summit' }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('hides the podium when nothing has sold yet', async () => {
    renderEvents([makeEvent({ id: 'e1', name: 'Jazz Evening' })]);

    await screen.findByTestId('event-card-e1');
    expect(screen.queryByRole('region', { name: /top sellers/i })).not.toBeInTheDocument();
  });

  it('sets top sellers and nearly sold-out shows on fire, but never ones you cannot book', async () => {
    renderEvents([
      makeEvent({ id: 'top', ticketsSold: 40 }),
      makeEvent({ id: 'low', seatsAvailable: 4 }),
      makeEvent({ id: 'calm', seatsAvailable: 80 }),
      makeEvent({ id: 'gone', ticketsSold: 90, seatsAvailable: 0 }),
    ]);

    const onFire = async (id: string) =>
      (await screen.findByTestId(`event-card-${id}`)).getAttribute('data-on-fire');

    expect(await onFire('top')).toBe('true');
    expect(await onFire('low')).toBe('true');
    expect(await onFire('calm')).toBe('false');
    // Best seller of all, but sold out: ranked on the podium, not burning.
    expect(await onFire('gone')).toBe('false');
    expect(within(await screen.findByTestId('event-card-top')).getByText(/#2 top seller/i)).toBeInTheDocument();
  });
});
