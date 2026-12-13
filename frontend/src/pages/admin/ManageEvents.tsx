import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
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
  const [inventoryQuery, setInventoryQuery] = useState('');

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

  const totalSeats = useMemo(
    () => events.reduce((sum, evt) => sum + evt.seatsAvailable, 0),
    [events],
  );

  const visibleEvents = useMemo(() => {
    const q = inventoryQuery.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (evt) =>
        evt.name.toLowerCase().includes(q) ||
        evt.code.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q),
    );
  }, [events, inventoryQuery]);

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

  const inputClass =
    'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Manage Events
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Create new events, edit details, add seat inventory, or cancel events.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm dark:border-slate-800 dark:bg-slate-900/75">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Upcoming
            </p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">{events.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm dark:border-slate-800 dark:bg-slate-900/75">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Open Seats
            </p>
            <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{totalSeats}</p>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300"
        >
          {statusMessage}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-xl dark:shadow-black/25 space-y-4 transition-colors"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {editingId ? 'Edit Event' : 'Create New Event'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="admin-code"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Event Code
            </label>
            <input
              id="admin-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="CONF-2027"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="admin-name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Event Name
            </label>
            <input
              id="admin-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Midnight Symphony"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="admin-venue"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Venue
            </label>
            <input
              id="admin-venue"
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Grand Opera House"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="admin-category"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Category
            </label>
            <select
              id="admin-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="admin-starts-at"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Date & Time
            </label>
            <input
              id="admin-starts-at"
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              className={`${inputClass} dark:[color-scheme:dark]`}
            />
          </div>

          <div>
            <label
              htmlFor="admin-price"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Ticket Price ($)
            </label>
            <input
              id="admin-price"
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="admin-seats"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Initial Seats
            </label>
            <input
              id="admin-seats"
              type="number"
              min="0"
              step="1"
              value={seatsAvailable}
              onChange={(e) => setSeatsAvailable(e.target.value)}
              className={inputClass}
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
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Upcoming Events Inventory
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              aria-label="Filter inventory"
              value={inventoryQuery}
              onChange={(e) => setInventoryQuery(e.target.value)}
              placeholder="Quick filter inventory..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500"
            />
          </div>
        </div>

        {loading && <p className="text-sm text-slate-500 dark:text-slate-400">Loading events...</p>}

        {!loading && visibleEvents.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
            No upcoming events match your inventory view.
          </div>
        )}

        {!loading && visibleEvents.length > 0 && (
          <div className="space-y-3">
            {visibleEvents.map((event) => (
              <div
                key={event.id}
                data-testid={`admin-event-row-${event.id}`}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900/75 transition"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
                      {event.code}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">•</span>
                    <span className="text-xs capitalize text-slate-500 dark:text-slate-400">
                      {event.category}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {event.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {event.venue} • {new Date(event.startsAt).toLocaleString()} • $
                    {event.price.toFixed(2)} •{' '}
                    <strong className="text-slate-900 dark:text-slate-200">
                      {event.seatsAvailable}
                    </strong>{' '}
                    seats left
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
                      className="w-20 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSeats(event.id)}
                      className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20 transition"
                    >
                      Add
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => startEdit(event)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 transition"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(event)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20 transition"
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
