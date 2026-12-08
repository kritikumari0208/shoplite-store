import { formatPrice } from '../../lib/format'

import { XIcon } from '../icons'

function priceLabel(min, max) {
  if (min !== null && max !== null) return `${formatPrice(min)} – ${formatPrice(max)}`
  if (min !== null) return `Over ${formatPrice(min)}`
  return `Under ${formatPrice(max ?? 0)}`
}

/** Removable "chips" for every active filter. */
export function ActiveFilters({ filters, categoryName, onChange, onClearAll }) {
  const chips = []

  if (filters.q)
    chips.push({ key: 'q', label: `“${filters.q}”`, onRemove: () => onChange({ q: '' }) })
  if (filters.category) {
    chips.push({
      key: 'category',
      label: categoryName ?? filters.category,
      onRemove: () => onChange({ category: null, brands: [] }),
    })
  }
  if (filters.minPrice !== null || filters.maxPrice !== null) {
    chips.push({
      key: 'price',
      label: priceLabel(filters.minPrice, filters.maxPrice),
      onRemove: () => onChange({ minPrice: null, maxPrice: null }),
    })
  }
  for (const brand of filters.brands) {
    chips.push({
      key: `brand-${brand}`,
      label: brand,
      onRemove: () => onChange({ brands: filters.brands.filter((b) => b !== brand) }),
    })
  }

  if (chips.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters" role="region">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          aria-label={`Remove filter: ${chip.label}`}
          className="group inline-flex max-w-full items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 py-1 pr-2 pl-3 text-xs font-medium text-indigo-800 transition hover:border-indigo-300 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-200 dark:hover:bg-indigo-500/20"
        >
          <span className="truncate">{chip.label}</span>
          <XIcon className="shrink-0 text-indigo-500 group-hover:text-indigo-800 dark:group-hover:text-white" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="px-1 text-xs font-semibold text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-white"
      >
        Clear all
      </button>
    </div>
  )
}
