import { Search, X } from 'lucide-react';

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  label = 'Search',
}) {
  return (
    <div className={`relative ${className}`}>
      <label className="sr-only" htmlFor="catalog-search">
        {label}
      </label>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-500" />
      <input
        id="catalog-search"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-cream-200 bg-white py-2.5 pl-11 pr-10 text-sm text-charcoal-900 placeholder:text-charcoal-500/70 shadow-sm transition focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-700/15"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-charcoal-500 transition hover:bg-cream-100 hover:text-charcoal-900"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
