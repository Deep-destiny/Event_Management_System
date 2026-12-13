import { Pencil, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../../api/client';
import {
  addSeatsApi,
  createEventApi,
  deleteEventApi,
  listEventsApi,
  updateEventApi,
} from '../../api/events.api';
import { EventItem } from '../../types';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

function toLocalDateTimeValue(isoString: string): string {
  const date = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function ManageEvents() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  // Form state (used for both Create and Edit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('concert');
  const [startsAt, setStartsAt] = useState('');
  const [price, setPrice] = useState('50');
  const [seatsAvailable, setSeatsAvailable] = useState('100');
  const [submitting, setSubmitting] = useState(false);

  // Per-event add seats inputs
  const [seatAdditions, setSeatAdditions] = useState<Record<string, string>>({});

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listEventsApi();
      setEvents(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load events'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const resetForm = () => {
    setEditingId(null);
    setCode('');
    setName('');
    setVenue('');
    setCategory('concert');
    setStartsAt('');
    setPrice('50');
    setSeatsAvailable('100');
  };

  const startEdit = (event: EventItem) => {
    setError('');
    setStatusMessage('');
    setEditingId(event.id);
    setCode(event.code);
    setName(event.name);
    setVenue(event.venue);
    setCategory(event.category);
    setStartsAt(toLocalDateTimeValue(event.startsAt));
    setPrice(String(event.price));
    setSeatsAvailable(String(event.seatsAvailable));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');

    if (!code.trim() || !name.trim() || !venue.trim() || !startsAt) {
      setError('Please complete all required event fields.');
      return;
    }

    const payload = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      venue: venue.trim(),
      category,
      startsAt: new Date(startsAt).toISOString(),
      price: Number(price),
      seatsAvailable: Number(seatsAvailable),
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await updateEventApi(editingId, payload);
        setStatusMessage(`Updated event "${payload.name}".`);
      } else {
        await createEventApi(payload);
        setStatusMessage(`Created event "${payload.name}".`);
      }
      resetForm();
      await loadEvents();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to save event.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (event: EventItem) => {
    setError('');
    setStatusMessage('');
    try {
      await deleteEventApi(event.id);
      setStatusMessage(`Deleted event "${event.name}".`);
      if (editingId === event.id) resetForm();
      await loadEvents();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to delete event.'));
    }
  };

  const handleAddSeats = async (eventId: string) => {
    const raw = seatAdditions[eventId] ?? '10';
    const seats = Number(raw);
    if (!Number.isInteger(seats) || seats < 1) {
      setError('Seats to add must be a positive whole number.');
      return;
    }
    setError('');
    setStatusMessage('');
    try {
      const updated = await addSeatsApi(eventId, seats);
      setStatusMessage(`Added ${seats} seat(s) to "${updated.name}".`);
      setSeatAdditions((prev) => ({ ...prev, [eventId]: '' }));
      await loadEvents();
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to add seats.'));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Manage Events</h1>
        <p className="mt-1 text-sm text-slate-400">
          Create new events, edit details, add seat inventory, or cancel events.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {error}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
        >
          {statusMessage}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6 shadow-xl shadow-black/25 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            {editingId ? 'Edit Event' : 'Create New Event'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-slate-400 hover:text-white underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="admin-code" className="block text-xs font-medium text-slate-300">
              Event Code
            </label>
            <input
              id="admin-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="CONF-2027"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-name" className="block text-xs font-medium text-slate-300">
              Event Name
            </label>
            <input
              id="admin-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Midnight Symphony"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-venue" className="block text-xs font-medium text-slate-300">
              Venue
            </label>
            <input
              id="admin-venue"
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Grand Opera House"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-category" className="block text-xs font-medium text-slate-300">
              Category
            </label>
            <select
              id="admin-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="admin-starts-at" className="block text-xs font-medium text-slate-300">
              Date & Time
            </label>
            <input
              id="admin-starts-at"
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white [color-scheme:dark] focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-price" className="block text-xs font-medium text-slate-300">
              Ticket Price ($)
            </label>
            <input
              id="admin-price"
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-seats" className="block text-xs font-medium text-slate-300">
              Initial Seats
            </label>
            <input
              id="admin-seats"
              type="number"
              min="0"
              step="1"
              value={seatsAvailable}
              onChange={(e) => setSeatsAvailable(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition"
            >
              <Plus className="h-4 w-4" />
              {submitting ? 'Saving...' : editingId ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Upcoming Events Inventory</h2>

        {loading && <p className="text-sm text-slate-400">Loading events...</p>}

        {!loading && events.length === 0 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
            No upcoming events available. Create one above.
          </div>
        )}

        {!loading && events.length > 0 && (
          <div className="space-y-3">
            {events.map((event) => (
              <div
                key={event.id}
                data-testid={`admin-event-row-${event.id}`}
                className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-indigo-400">{event.code}</span>
                    <span className="text-xs text-slate-500">•</span>
                    <span className="text-xs capitalize text-slate-400">{event.category}</span>
                  </div>
                  <h3 className="text-base font-bold text-white">{event.name}</h3>
                  <p className="text-sm text-slate-400">
                    {event.venue} • {new Date(event.startsAt).toLocaleString()} • $
                    {event.price.toFixed(2)} •{' '}
                    <strong className="text-slate-200">{event.seatsAvailable}</strong> seats left
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <input
                      aria-label={`Add seats for ${event.name}`}
                      type="number"
                      min="1"
                      step="1"
                      placeholder="10"
                      value={seatAdditions[event.id] ?? ''}
                      onChange={(e) =>
                        setSeatAdditions((prev) => ({ ...prev, [event.id]: e.target.value }))
                      }
                      className="w-20 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSeats(event.id)}
                      className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition"
                    >
                      Add
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => startEdit(event)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(event)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
