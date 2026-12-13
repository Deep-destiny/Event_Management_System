import { Search, SlidersHorizontal, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { EventSearchParams } from '../types';

interface SearchFiltersProps {
  onApply: (filters: EventSearchParams) => void;
}

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

export function SearchFilters({ onApply }: SearchFiltersProps) {
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onApply({
      name,
      venue,
      category,
      fromDate: fromDate ? new Date(fromDate).toISOString() : '',
      toDate: toDate ? new Date(`${toDate}T23:59:59.999Z`).toISOString() : '',
      minPrice,
      maxPrice,
    });
  };

  const handleReset = () => {
    setName('');
    setVenue('');
    setCategory('');
    setFromDate('');
    setToDate('');
    setMinPrice('');
    setMaxPrice('');
    onApply({});
  };

  const inputClass =
    'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500';

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-xl dark:shadow-black/20 transition-colors"
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200 mb-4">
        <SlidersHorizontal className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        <span>Search & Filter Events</span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="filter-name"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Event Name
          </label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
            <input
              id="filter-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Symphony, Summit..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="filter-venue"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="Opera House, Stadium..."
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Category
          </label>
          <select
            id="filter-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClass}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="filter-min-price"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Min ($)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="filter-max-price"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Max ($)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="500"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="filter-from-date"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            From Date
          </label>
          <input
            id="filter-from-date"
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className={`${inputClass} dark:[color-scheme:dark]`}
          />
        </div>

        <div>
          <label
            htmlFor="filter-to-date"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            To Date
          </label>
          <input
            id="filter-to-date"
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className={`${inputClass} dark:[color-scheme:dark]`}
          />
        </div>

        <div className="sm:col-span-2 flex items-end justify-end gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 transition"
          >
            <X className="h-4 w-4" />
            Reset
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </form>
  );
}
