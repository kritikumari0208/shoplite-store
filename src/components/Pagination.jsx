import { getPageItems } from '../lib/pagination'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'

const base =
  'inline-flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500'

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  const items = getPageItems(page, totalPages)

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${base} gap-1 border border-zinc-300 bg-white hover:bg-zinc-50 disabled:pointer-events-none disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800`}
      >
        <ChevronLeftIcon />
        <span className="hidden sm:inline">Prev</span>
        <span className="sr-only sm:hidden">Previous page</span>
      </button>

      {/* Phones show "Page 2 of 9" instead of a full list of page buttons. */}
      <span className="px-3 text-sm text-zinc-600 sm:hidden dark:text-zinc-400">
        Page <strong className="text-zinc-900 dark:text-white">{page}</strong> of {totalPages}
      </span>

      <ul className="hidden items-center gap-1.5 sm:flex">
        {items.map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <button
                type="button"
                onClick={() => onChange(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${item}`}
                className={`${base} ${
                  item === page
                    ? 'bg-indigo-600 text-white shadow-sm dark:bg-indigo-500'
                    : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} className="px-1 text-zinc-400" aria-hidden="true">
              …
            </li>
          ),
        )}
      </ul>

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className={`${base} gap-1 border border-zinc-300 bg-white hover:bg-zinc-50 disabled:pointer-events-none disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800`}
      >
        <span className="hidden sm:inline">Next</span>
        <span className="sr-only sm:hidden">Next page</span>
        <ChevronRightIcon />
      </button>
    </nav>
  )
}
