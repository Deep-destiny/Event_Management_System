import { Calendar, MapPin, Ticket } from 'lucide-react';
import { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

const CATEGORY_STYLES: Record<string, string> = {
  concert: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  conference: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  sports: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  theatre: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export function EventCard({ event, onBookClick }: EventCardProps) {
  const isStarted = new Date(event.startsAt).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isDisabled = isStarted || isSoldOut;

  const badgeStyle =
    CATEGORY_STYLES[event.category.toLowerCase()] ??
    'bg-indigo-500/15 text-indigo-300 border-indigo-500/30';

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
      className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5 shadow-lg shadow-black/25 hover:border-slate-700 transition"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${badgeStyle}`}
          >
            {event.category}
          </span>
          <span className="font-mono text-xs text-slate-400">{event.code}</span>
        </div>

        <h2 className="mt-3 text-lg font-bold text-white leading-snug">{event.name}</h2>

        <div className="mt-3 space-y-2 text-sm text-slate-300">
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
                <span className="text-rose-400 font-medium">No seats left</span>
              ) : (
                <span>
                  <strong className="text-white">{event.seatsAvailable}</strong> seats available
                </span>
              )}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
        <div>
          <p className="text-xs text-slate-400">Price per ticket</p>
          <p className="text-xl font-bold text-white">${event.price.toFixed(2)}</p>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBookClick(event)}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none transition"
        >
          {buttonLabel}
        </button>
      </div>
    </article>
  );
}
