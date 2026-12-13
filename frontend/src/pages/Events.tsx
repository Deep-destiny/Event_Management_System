import { ArrowUpDown, CheckCircle2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BookModal } from '../components/BookModal';
import { EventCard } from '../components/EventCard';
import { SearchFilters } from '../components/SearchFilters';
import { TopSellers } from '../components/TopSellers';
import { useEvents } from '../hooks/useEvents';
import { rankTopSellers } from '../lib/popularity';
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

  // Best sellers among the events currently on screen, and each one's podium place.
  const topSellers = useMemo(() => rankTopSellers(events), [events]);
  const rankById = useMemo(
    () => new Map(topSellers.map((event, index) => [event.id, index + 1])),
    [topSellers],
  );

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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 border-b-2 border-ink pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-paper/80">
        <div>
          <span className="kicker inline-flex items-center gap-2 text-coraldeep">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-coral" />
            Live Box Office
          </span>
          <h1 className="mt-2 font-display text-4xl font-extrabold leading-none text-ink dark:text-paper">
            Upcoming Events
          </h1>
          <p className="mt-2 text-sm text-ink/60 dark:text-paper/60">
            Concerts, conferences, sports and theatre — with real-time seat counts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="h-4 w-4 text-ink/40 dark:text-paper/40" />
          <select
            aria-label="Sort events"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-xl border-2 border-ink bg-paperwarm px-3 py-2 font-display text-sm font-bold text-ink focus:outline-none focus:ring-2 focus:ring-coral dark:border-paper/80 dark:bg-ink dark:text-paper"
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
          className="flex items-center justify-between rounded-xl border-2 border-ink bg-lime px-4 py-3 text-sm font-semibold text-ink shadow-popsm"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            {toastMessage}
          </span>
          <button
            type="button"
            onClick={() => setToastMessage('')}
            className="text-xs font-bold underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {!loading && !error && <TopSellers events={topSellers} onBook={setSelectedEvent} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {QUICK_CATEGORIES.map((pill) => {
            const isActive = (activeFilters.category ?? '') === pill.value;
            return (
              <button
                key={pill.label}
                type="button"
                onClick={() => handleQuickCategory(pill.value)}
                className={`rounded-full border-2 border-ink px-3.5 py-1.5 font-display text-xs font-bold transition hover:-translate-y-0.5 ${
                  isActive
                    ? 'bg-ink text-paper shadow-popsm dark:bg-paper dark:text-ink dark:border-paper'
                    : 'bg-paperwarm text-ink dark:border-paper/80 dark:bg-ink dark:text-paper'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {!loading && !error && (
          <span className="kicker text-ink/50 dark:text-paper/50">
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
              className="h-60 animate-pulse rounded-2xl border-2 border-ink/30 bg-paperalt dark:border-paper/20 dark:bg-ink"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-2xl border-2 border-coraldeep bg-coral/15 p-6 text-center text-sm font-semibold text-coraldeep dark:text-coralsoft"
        >
          {error}
        </div>
      )}

      {!loading && !error && sortedEvents.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-ink/40 bg-paperwarm p-12 text-center dark:border-paper/30 dark:bg-ink">
          <p className="font-display text-lg font-extrabold text-ink dark:text-paper">
            No upcoming events found
          </p>
          <p className="mt-1 text-sm text-ink/60 dark:text-paper/60">
            Try clearing or adjusting your search filters.
          </p>
        </div>
      )}

      {!loading && !error && sortedEvents.length > 0 && (
        <div className="grid grid-cols-1 gap-x-6 gap-y-12 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          {sortedEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              rank={rankById.get(event.id)}
              onBookClick={setSelectedEvent}
            />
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
