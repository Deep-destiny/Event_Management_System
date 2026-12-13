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

  const fieldClass =
    'w-full rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-coral dark:border-paper/60 dark:bg-inkdeep dark:text-paper dark:placeholder-paper/40';
  const inputClass = `mt-1 ${fieldClass}`;
  const labelClass = 'kicker block text-ink/60 dark:text-paper/60';

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border-2 border-ink bg-paperwarm p-4 shadow-popsm transition-colors dark:border-paper/80 dark:bg-ink dark:shadow-[3px_3px_0_0_#f7f7f2] sm:p-5"
    >
      <div className="mb-4 flex items-center gap-2 font-display text-sm font-extrabold text-ink dark:text-paper">
        <SlidersHorizontal className="h-4 w-4 text-coraldeep" strokeWidth={2.5} />
        <span>Search & Filter Events</span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-name" className={labelClass}>
            Event Name
          </label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink/40 dark:text-paper/40" />
            <input
              id="filter-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Symphony, Summit..."
              className={`${fieldClass} pl-9`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-venue" className={labelClass}>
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
          <label htmlFor="filter-category" className={labelClass}>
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
            <label htmlFor="filter-min-price" className={labelClass}>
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
            <label htmlFor="filter-max-price" className={labelClass}>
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
          <label htmlFor="filter-from-date" className={labelClass}>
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
          <label htmlFor="filter-to-date" className={labelClass}>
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

        <div className="flex items-end justify-end gap-2 sm:col-span-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink bg-paper px-4 py-2 font-display text-sm font-bold text-ink transition hover:-translate-y-0.5 dark:border-paper/80 dark:bg-inkdeep dark:text-paper"
          >
            <X className="h-4 w-4" strokeWidth={2.5} />
            Reset
          </button>
          <button
            type="submit"
            className="rounded-xl border-2 border-ink bg-coral px-5 py-2 font-display text-sm font-extrabold text-ink shadow-popsm transition-all hover:-translate-y-0.5 hover:shadow-pop active:translate-y-0 active:shadow-none dark:border-paper"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </form>
  );
}
