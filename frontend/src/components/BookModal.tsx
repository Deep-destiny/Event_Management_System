import { Minus, Plus, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { getErrorMessage } from '../api/client';
import { bookTicketsApi } from '../api/events.api';
import { EventItem } from '../types';

interface BookModalProps {
  event: EventItem;
  onClose: () => void;
  onBooked: (ticketsBooked: number) => void;
}

export function BookModal({ event, onClose, onBooked }: BookModalProps) {
  const [ticketsInput, setTicketsInput] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const parsedTickets = Number(ticketsInput);
  const isValidCount =
    Number.isInteger(parsedTickets) && parsedTickets >= 1 && parsedTickets <= event.seatsAvailable;
  const totalCost = isValidCount ? parsedTickets * event.price : 0;

  const stepTickets = (delta: number) => {
    const base = Number.isInteger(parsedTickets) && parsedTickets >= 1 ? parsedTickets : 1;
    const next = Math.min(event.seatsAvailable, Math.max(1, base + delta));
    setTicketsInput(String(next));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isValidCount) {
      setError(`Choose a whole number between 1 and ${event.seatsAvailable}.`);
      return;
    }

    setSubmitting(true);
    try {
      await bookTicketsApi(event.id, parsedTickets);
      onBooked(parsedTickets);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not complete booking.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 !mt-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {event.code}
            </p>
            <h2 id="book-modal-title" className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {event.name}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{event.venue}</p>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="book-tickets"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Number of Tickets (max {event.seatsAvailable})
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease tickets"
                disabled={parsedTickets <= 1}
                onClick={() => stepTickets(-1)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 transition"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="book-tickets"
                type="number"
                min={1}
                max={event.seatsAvailable}
                step={1}
                value={ticketsInput}
                onChange={(e) => setTicketsInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-center text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <button
                type="button"
                aria-label="Increase tickets"
                disabled={parsedTickets >= event.seatsAvailable}
                onClick={() => stepTickets(1)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 transition"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/70">
            <span className="text-sm text-slate-600 dark:text-slate-400">Total Price</span>
            <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              ${totalCost.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition"
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
