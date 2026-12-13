import { Calendar, Flame, MapPin, Ticket } from 'lucide-react';
import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

const CATEGORY_STYLES: Record<string, string> = {
  concert:
    'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
  conference:
    'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  sports:
    'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  theatre:
    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
};

export function EventCard({ event, onBookClick }: EventCardProps) {
  const isStarted = new Date(event.startsAt).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isLowSeats = !isStarted && !isSoldOut && event.seatsAvailable <= 10;
  const isDisabled = isStarted || isSoldOut;

  const badgeStyle =
    CATEGORY_STYLES[event.category.toLowerCase()] ??
    'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30';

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
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-xl hover:shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-lg dark:shadow-black/25 dark:hover:border-slate-700 transition-all duration-200"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${badgeStyle}`}
            >
              {event.category}
            </span>
            {isLowSeats && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300">
                <Flame className="h-3 w-3" />
                Only {event.seatsAvailable} left
              </span>
            )}
          </div>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{event.code}</span>
        </div>

        <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
          {event.name}
        </h2>

        <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
            <span>{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
            <span>{formattedDate}</span>
          </p>
          <p className="flex items-center gap-2">
            <Ticket className="h-4 w-4 text-slate-400 shrink-0" />
            <span>
              {isSoldOut ? (
                <span className="text-rose-600 dark:text-rose-400 font-medium">No seats left</span>
              ) : (
                <span>
                  <strong className="text-slate-900 dark:text-white">{event.seatsAvailable}</strong>{' '}
                  seats available
                </span>
              )}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Price per ticket</p>
          <p className="text-xl font-bold text-slate-900 dark:text-white">
            ${event.price.toFixed(2)}
          </p>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBookClick(event)}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none dark:disabled:bg-slate-800 dark:disabled:text-slate-500 transition"
        >
          {buttonLabel}
        </button>
      </div>
    </article>
  );
}
