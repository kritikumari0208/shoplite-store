import { useMemo, useState } from 'react'

import { LineSkeleton } from '../Skeletons'
import { FilterSection, linkButtonClass } from './FilterSection'

const COLLAPSED_COUNT = 8

export function BrandFilter({ options, selected, loading, onChange, idPrefix }) {
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(false)
  const selectedSet = useMemo(() => new Set(selected), [selected])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q) return options.filter((o) => o.name.toLowerCase().includes(q))
    // Selected brands first, so they are always visible when the list is collapsed.
    const ordered = [
      ...options.filter((o) => selectedSet.has(o.name)),
      ...options.filter((o) => !selectedSet.has(o.name)),
    ]
    return expanded ? ordered : ordered.slice(0, Math.max(COLLAPSED_COUNT, selected.length))
  }, [options, query, expanded, selectedSet, selected.length])

  const toggle = (name) =>
    onChange(selectedSet.has(name) ? selected.filter((b) => b !== name) : [...selected, name])

  const hiddenCount = options.length - visible.length

  return (
    <FilterSection
      title="Brand"
      id={`${idPrefix}-brand-legend`}
      action={
        selected.length > 0 && (
          <button type="button" className={linkButtonClass} onClick={() => onChange([])}>
            Reset ({selected.length})
          </button>
        )
      }
    >
      {loading ? (
        <LineSkeleton lines={6} />
      ) : options.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">No brands in this category.</p>
      ) : (
        <>
          {options.length > COLLAPSED_COUNT && (
            <>
              <label htmlFor={`${idPrefix}-brand-search`} className="sr-only">
                Search brands
              </label>
              <input
                id={`${idPrefix}-brand-search`}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${options.length} brands`}
                className="mb-2 h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
              />
            </>
          )}

          <ul
            className={`space-y-0.5 ${expanded ? 'max-h-72 overflow-y-auto [scrollbar-width:thin]' : ''}`}
          >
            {visible.map((o) => {
              const checked = selectedSet.has(o.name)
              return (
                <li key={o.name}>
                  <label
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                      o.count === 0 && !checked
                        ? 'text-zinc-400 dark:text-zinc-600'
                        : 'text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(o.name)}
                      className="size-4 shrink-0 cursor-pointer rounded accent-indigo-600"
                    />
                    <span
                      className={`flex-1 truncate ${checked ? 'font-semibold text-zinc-900 dark:text-white' : ''}`}
                    >
                      {o.name}
                    </span>
                    <span
                      className="text-xs text-zinc-400 tabular-nums"
                      aria-label={`${o.count} products`}
                    >
                      {o.count}
                    </span>
                  </label>
                </li>
              )
            })}
            {visible.length === 0 && (
              <li className="px-2 py-1.5 text-sm text-zinc-500">No brand matches “{query}”.</li>
            )}
          </ul>

          {!query && options.length > COLLAPSED_COUNT && (
            <button
              type="button"
              className={`${linkButtonClass} mt-2 px-2`}
              aria-expanded={expanded}
              onClick={() => setExpanded((e) => !e)}
            >
              {expanded ? 'Show less' : `Show ${hiddenCount} more`}
            </button>
          )}
        </>
      )}
    </FilterSection>
  )
}
