export interface EventPayload {
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

/** Builds a valid upcoming event payload for tests. */
export function makeEventPayload(overrides: Partial<EventPayload> = {}): EventPayload {
  const uniqueSuffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return {
    code: `EVT-${uniqueSuffix}`,
    name: 'Summer Jazz Night',
    venue: 'Symphony Hall',
    category: 'concert',
    startsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    price: 75,
    seatsAvailable: 100,
    ...overrides,
  };
}
