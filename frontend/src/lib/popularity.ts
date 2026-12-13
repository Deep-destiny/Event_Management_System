import { EventItem } from '../types';

/** How many best sellers get a podium place (and a burning card). */
export const TOP_SELLER_LIMIT = 3;

/** Seats at or below this count as "almost gone". */
export const LOW_SEATS_THRESHOLD = 10;

/**
 * Best sellers by confirmed tickets sold, highest first. Events that have sold
 * nothing never rank, so a quiet catalogue shows no podium at all. Ties go to
 * the show that starts sooner.
 */
export function rankTopSellers(events: EventItem[], limit = TOP_SELLER_LIMIT): EventItem[] {
  return events
    .filter((event) => (event.ticketsSold ?? 0) > 0)
    .sort(
      (a, b) =>
        (b.ticketsSold ?? 0) - (a.ticketsSold ?? 0) ||
        new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
    )
    .slice(0, limit);
}

export function isBookable(event: EventItem, now = Date.now()): boolean {
  return new Date(event.startsAt).getTime() > now && event.seatsAvailable > 0;
}
