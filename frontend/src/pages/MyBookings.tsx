import { Calendar, MapPin, Ticket } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { useBookings } from '../hooks/useBookings';

type StatusFilter = 'all' | 'confirmed' | 'cancelled';

export default function MyBookings() {
  const { bookings, loading, error, cancelBooking } = useBookings();
  const [actionError, setActionError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const counts = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === 'confirmed');
    const cancelled = bookings.filter((b) => b.status === 'cancelled');
    const totalSpent = confirmed.reduce((sum, b) => sum + b.totalPrice, 0);
    return {
      all: bookings.length,
      confirmed: confirmed.length,
      cancelled: cancelled.length,
      totalSpent,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'all') return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  const handleCancel = async (bookingId: string) => {
    setActionError('');
    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId);
    } catch (err) {
      setActionError(getErrorMessage(err, 'Could not cancel booking'));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          My Bookings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          View your confirmed passes and cancel eligible upcoming bookings.
        </p>
      </div>

      {!loading && !error && bookings.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'all', label: `All (${counts.all})` },
                { key: 'confirmed', label: `Confirmed (${counts.confirmed})` },
                { key: 'cancelled', label: `Cancelled (${counts.cancelled})` },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="text-sm text-slate-600 dark:text-slate-400">
            Active Spend:{' '}
            <strong className="text-slate-900 dark:text-white">
              ${counts.totalSpent.toFixed(2)}
            </strong>
          </div>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
        >
          {actionError}
        </div>
      )}

      {loading && (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-slate-200/70 dark:border-slate-800 dark:bg-slate-900/50"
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

      {!loading && !error && bookings.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <p className="text-base font-medium text-slate-800 dark:text-slate-200">
            You have no bookings yet
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Head to the events dashboard to reserve your first tickets.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
          >
            Browse Events
          </Link>
        </div>
      )}

      {!loading && !error && bookings.length > 0 && filteredBookings.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
          No {statusFilter} bookings found.
        </div>
      )}

      {!loading && !error && filteredBookings.length > 0 && (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const eventStartsAt = booking.event ? new Date(booking.event.startsAt).getTime() : 0;
            const canCancel =
              booking.status === 'confirmed' &&
              booking.event !== undefined &&
              !booking.event.isDeleted &&
              eventStartsAt > Date.now();

            const statusBadge =
              booking.status === 'confirmed'
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';

            return (
              <article
                key={booking.id}
                data-testid={`booking-card-${booking.id}`}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-lg dark:shadow-black/20 transition"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${statusBadge}`}
                    >
                      {booking.status}
                    </span>
                    {booking.event?.code && (
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {booking.event.code}
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {booking.event?.name ?? 'Event'}
                  </h2>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
                    {booking.event?.venue && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        {booking.event.venue}
                      </span>
                    )}
                    {booking.event?.startsAt && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        {new Date(booking.event.startsAt).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Ticket className="h-4 w-4 text-slate-400" />
                      {booking.tickets} ticket(s)
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Booked on {new Date(booking.bookedAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-3 sm:border-t-0 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Total Paid</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white">
                      ${booking.totalPrice.toFixed(2)}
                    </p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20 transition"
                    >
                      {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
