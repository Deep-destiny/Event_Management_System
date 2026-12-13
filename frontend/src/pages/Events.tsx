import { CheckCircle2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { BookModal } from '../components/BookModal';
import { EventCard } from '../components/EventCard';
import { SearchFilters } from '../components/SearchFilters';
import { useEvents } from '../hooks/useEvents';
import { EventItem } from '../types';

export default function Events() {
  const { events, loading, error, applyFilters, refresh } = useEvents();
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [toastMessage, setToastMessage] = useState('');

  const handleBooked = (ticketsBooked: number) => {
    const bookedName = selectedEvent?.name ?? 'the event';
    setSelectedEvent(null);
    setToastMessage(`Booking confirmed: ${ticketsBooked} ticket(s) for ${bookedName}!`);
    refresh();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-400">
            <Sparkles className="h-3.5 w-3.5" />
            Live Box Office
          </span>
          <h1 className="mt-1 text-3xl font-bold text-white tracking-tight">Upcoming Events</h1>
          <p className="mt-1 text-sm text-slate-400">
            Browse concerts, conferences, sports, and theatre shows with real-time seat counts.
          </p>
        </div>
      </div>

      {toastMessage && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {toastMessage}
          </span>
          <button
            type="button"
            onClick={() => setToastMessage('')}
            className="text-xs text-emerald-200 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <SearchFilters onApply={applyFilters} />

      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-60 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-center text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center">
          <p className="text-base font-medium text-slate-200">No upcoming events found</p>
          <p className="mt-1 text-sm text-slate-400">
            Try clearing or adjusting your search filters.
          </p>
        </div>
      )}

      {!loading && !error && events.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBookClick={setSelectedEvent} />
          ))}
        </div>
      )}

      {selectedEvent && (
        <BookModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onBooked={handleBooked}
        />
      )}
    </div>
  );
}
