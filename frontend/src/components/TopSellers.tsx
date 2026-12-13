import { getCategoryTheme } from '../lib/categoryTheme';
import { isBookable } from '../lib/popularity';
import { EventItem } from '../types';
import { Flame } from './Flame';

interface TopSellersProps {
  /** Already ranked, best seller first. */
  events: EventItem[];
  onBook: (event: EventItem) => void;
}

/** Podium of the best-selling shows, ranked by confirmed tickets sold. */
export function TopSellers({ events, onBook }: TopSellersProps) {
  if (events.length === 0) return null;

  const mostSold = events[0].ticketsSold ?? 0;

  return (
    <section
      aria-labelledby="top-sellers-heading"
      className="relative overflow-hidden rounded-3xl border-2 border-ink bg-ink p-5 text-paper shadow-pop dark:border-paper dark:bg-paper dark:text-ink dark:shadow-[4px_4px_0_0_#ff7049] sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex items-end gap-2.5">
          <Flame className="h-9 w-7" speed={0.8} />
          <h2
            id="top-sellers-heading"
            className="font-display text-2xl font-extrabold leading-none sm:text-3xl"
          >
            Top sellers
          </h2>
        </div>
        <p className="kicker text-paper/55 dark:text-ink/55">Ranked by tickets sold</p>
      </div>

      <ol className="mt-5 grid gap-4 md:grid-cols-3">
        {events.map((event, index) => {
          const sold = event.ticketsSold ?? 0;
          const theme = getCategoryTheme(event.category);
          const canBook = isBookable(event);

          return (
            <li
              key={event.id}
              className="flex flex-col rounded-2xl border-2 border-paper/25 p-4 dark:border-ink/20"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-display text-5xl font-extrabold leading-none text-coral">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span
                  className={`rounded-md border-2 border-ink px-2 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wide text-ink ${theme.block}`}
                >
                  {event.category}
                </span>
              </div>

              <p className="mt-3 font-display text-base font-extrabold leading-snug">{event.name}</p>
              <p className="mt-0.5 text-sm text-paper/60 dark:text-ink/60">{event.venue}</p>

              {/* Heat bar: this show's sales relative to the best seller */}
              <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-paper/15 dark:bg-ink/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sun via-coral to-[#ff3d00]"
                  style={{ width: `${Math.max(8, (sold / mostSold) * 100)}%` }}
                />
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-sm">
                  <strong className="font-display text-lg font-extrabold">{sold}</strong>{' '}
                  <span className="text-paper/60 dark:text-ink/60">sold</span>
                </p>
                <button
                  type="button"
                  disabled={!canBook}
                  onClick={() => onBook(event)}
                  aria-label={`Book ${event.name}`}
                  className="rounded-lg border-2 border-paper bg-coral px-3 py-1 font-display text-xs font-extrabold text-ink transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-transparent disabled:text-paper/40 dark:border-ink dark:disabled:text-ink/40"
                >
                  {canBook ? 'Book' : event.seatsAvailable <= 0 ? 'Sold out' : 'Started'}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
