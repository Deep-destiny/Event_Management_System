import { Calendar, MapPin, Ticket, TrendingUp } from 'lucide-react';
import { getCategoryTheme } from '../lib/categoryTheme';
import { LOW_SEATS_THRESHOLD } from '../lib/popularity';
import { EventItem } from '../types';
import { FireFx, Flame } from './Flame';

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
  /** 1-based place among the best sellers, when this event made the podium. */
  rank?: number;
}

export function EventCard({ event, onBookClick, rank }: EventCardProps) {
  const isStarted = new Date(event.startsAt).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isLowSeats = !isStarted && !isSoldOut && event.seatsAvailable <= LOW_SEATS_THRESHOLD;
  const isDisabled = isStarted || isSoldOut;
  const ticketsSold = event.ticketsSold ?? 0;

  // Only cards you can still act on burn: a top seller, or one about to sell out.
  const isOnFire = !isDisabled && (rank !== undefined || isLowSeats);

  const theme = getCategoryTheme(event.category);
  const { Art } = theme;

  const formattedDate = new Date(event.startsAt).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  let buttonLabel = 'Book Tickets';
  if (isStarted) buttonLabel = 'Event Started';
  else if (isSoldOut) buttonLabel = 'Sold Out';

  return (
    <article
      data-testid={`event-card-${event.id}`}
      data-on-fire={isOnFire}
      className="group relative isolate flex transition-transform duration-200 hover:-translate-y-1"
    >
      {isOnFire && <FireFx />}

      <div
        className={`flex w-full flex-col overflow-hidden rounded-2xl border-2 border-ink bg-paperwarm transition-shadow duration-200 dark:border-paper/80 dark:bg-ink ${
          isOnFire
            ? ''
            : 'shadow-popsm group-hover:shadow-pop dark:shadow-[3px_3px_0_0_#f7f7f2] dark:group-hover:shadow-[5px_5px_0_0_#f7f7f2]'
        }`}
      >
        {/* Poster header: category colour, print texture and matching art */}
        <div
          className={`relative h-24 overflow-hidden border-b-2 border-ink text-ink ${theme.block}`}
          style={theme.pattern}
        >
          <Art
            className={`absolute w-auto transition-transform duration-300 group-hover:scale-110 ${theme.artClass}`}
          />

          <div className="relative flex items-start justify-between gap-2 px-4 pt-3">
            <span className="rounded-md border-2 border-ink bg-paperwarm px-2 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wide text-ink">
              {event.category}
            </span>
            <span className="rounded-md bg-ink/85 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-paper">
              {event.code}
            </span>
          </div>

          {rank !== undefined && (
            <span className="absolute bottom-2 left-4 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-ink py-0.5 pl-1.5 pr-2.5 font-display text-[11px] font-extrabold uppercase tracking-wide text-sun">
              <Flame className="-mt-2 h-5 w-3.5" speed={0.7} />#{rank} top seller
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold leading-snug text-ink dark:text-paper">
              {event.name}
            </h2>
            {isLowSeats && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-ink bg-sun py-0.5 pl-1.5 pr-2 text-[11px] font-bold text-ink">
                <Flame className="-mt-1.5 h-4 w-3" speed={0.6} />
                {event.seatsAvailable} left
              </span>
            )}
          </div>

          <div className="mb-5 mt-3 space-y-2 text-sm text-ink/70 dark:text-paper/70">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-coraldeep" strokeWidth={2.5} />
              <span>{event.venue}</span>
            </p>
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-coraldeep" strokeWidth={2.5} />
              <span>{formattedDate}</span>
            </p>
            <p className="flex items-center gap-2">
              <Ticket className="h-4 w-4 shrink-0 text-coraldeep" strokeWidth={2.5} />
              <span>
                {isSoldOut ? (
                  <span className="font-semibold text-coraldeep">No seats left</span>
                ) : (
                  <span>
                    <strong className="text-ink dark:text-paper">{event.seatsAvailable}</strong> seats
                    available
                  </span>
                )}
              </span>
            </p>
            {ticketsSold > 0 && (
              <p className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 shrink-0 text-coraldeep" strokeWidth={2.5} />
                <span>
                  <strong className="text-ink dark:text-paper">{ticketsSold}</strong> sold
                </span>
              </p>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between border-t-2 border-dashed border-ink/25 pt-4 dark:border-paper/25">
            <div>
              <p className="kicker text-ink/50 dark:text-paper/50">Per ticket</p>
              <p className="font-display text-2xl font-extrabold text-ink dark:text-paper">
                ${event.price.toFixed(2)}
              </p>
            </div>

            <button
              type="button"
              disabled={isDisabled}
              onClick={() => onBookClick(event)}
              className="rounded-xl border-2 border-ink bg-coral px-4 py-2 font-display text-sm font-extrabold text-ink shadow-popsm transition-all hover:-translate-y-0.5 hover:shadow-pop active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:border-ink/30 disabled:bg-paperalt disabled:text-ink/40 disabled:shadow-none dark:border-paper dark:disabled:border-paper/30 dark:disabled:bg-ink dark:disabled:text-paper/40"
            >
              {buttonLabel}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
