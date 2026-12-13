import { ArrowUpDown, CheckCircle2, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BookModal } from '../components/BookModal';
import { EventCard } from '../components/EventCard';
import { SearchFilters } from '../components/SearchFilters';
import { useEvents } from '../hooks/useEvents';
import { EventItem } from '../types';

type SortOption = 'soonest' | 'price-asc' | 'price-desc' | 'seats-desc';

const QUICK_CATEGORIES = [
  { label: 'All', value: '' },
  { label: 'Concert', value: 'concert' },
  { label: 'Conference', value: 'conference' },
  { label: 'Sports', value: 'sports' },
  { label: 'Theatre', value: 'theatre' },
];

export default function Events() {
  const { events, loading, error, activeFilters, applyFilters, refresh } = useEvents();
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('soonest');

  const sortedEvents = useMemo(() => {
    const copy = [...events];
    switch (sortBy) {
      case 'price-asc':
        return copy.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return copy.sort((a, b) => b.price - a.price);
      case 'seats-desc':
        return copy.sort((a, b) => b.seatsAvailable - a.seatsAvailable);
      case 'soonest':
      default:
        return copy.sort(
          (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
        );
    }
  }, [events, sortBy]);

  const handleBooked = (ticketsBooked: number) => {
    const bookedName = selectedEvent?.name ?? 'the event';
    setSelectedEvent(null);
    setToastMessage(`Booking confirmed: ${ticketsBooked} ticket(s) for ${bookedName}!`);
    refresh();
  };

  const handleQuickCategory = (category: string) => {
    applyFilters({ ...activeFilters, category });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <Sparkles className="h-3.5 w-3.5" />
            Live Box Office
          </span>
          <h1 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Upcoming Events
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse concerts, conferences, sports, and theatre shows with real-time seat counts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="h-4 w-4 text-slate-400" />
          <select
            aria-label="Sort events"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="soonest">Soonest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="seats-desc">Most Seats Available</option>
          </select>
        </div>
      </div>

      {toastMessage && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {toastMessage}
          </span>
          <button
            type="button"
            onClick={() => setToastMessage('')}
            className="text-xs font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {QUICK_CATEGORIES.map((pill) => {
            const isActive = (activeFilters.category ?? '') === pill.value;
            return (
              <button
                key={pill.label}
                type="button"
                onClick={() => handleQuickCategory(pill.value)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {!loading && !error && (
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Showing {sortedEvents.length} event{sortedEvents.length === 1 ? '' : 's'}
          </span>
        )}
      </div>

      <SearchFilters onApply={applyFilters} />

      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-60 animate-pulse rounded-2xl border border-slate-200 bg-slate-200/70 dark:border-slate-800 dark:bg-slate-900/50"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-center text-sm text-rose-700 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {!loading && !error && sortedEvents.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/50">
          <p className="text-base font-medium text-slate-800 dark:text-slate-200">
            No upcoming events found
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing or adjusting your search filters.
          </p>
        </div>
      )}

      {!loading && !error && sortedEvents.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sortedEvents.map((event) => (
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
