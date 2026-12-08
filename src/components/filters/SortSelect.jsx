import { SORT_OPTIONS } from '../../lib/filters'

export function SortSelect({ value, onChange }) {
  return (
    <div className="relative">
      <label htmlFor="sort" className="sr-only">
        Sort by
      </label>
      <select
        id="sort"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-zinc-300 bg-white pr-9 pl-3.5 text-sm font-medium focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 focus:outline-none sm:w-auto dark:border-zinc-700 dark:bg-zinc-900"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.value === 'relevance' ? 'Sort: Featured' : o.label}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 fill-none stroke-zinc-500 stroke-2"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  )
}
