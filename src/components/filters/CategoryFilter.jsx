import { LineSkeleton } from '../Skeletons'
import { FilterSection, linkButtonClass } from './FilterSection'

export function CategoryFilter({ categories, value, onChange, idPrefix }) {
  const name = `${idPrefix}-category`

  return (
    <FilterSection
      title="Category"
      id={`${name}-legend`}
      action={
        value && (
          <button type="button" className={linkButtonClass} onClick={() => onChange(null)}>
            Reset
          </button>
        )
      }
    >
      {categories.status === 'loading' && <LineSkeleton lines={7} />}

      {categories.status === 'error' && (
        <div role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Could not load categories.{' '}
          <button type="button" onClick={categories.retry} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      {categories.status === 'success' && (
        <div className="-mx-1 max-h-72 space-y-0.5 overflow-y-auto px-1 [scrollbar-width:thin]">
          {[{ slug: '', name: 'All categories' }, ...categories.data].map((c) => {
            const checked = (value ?? '') === c.slug
            return (
              <label
                key={c.slug || 'all'}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition has-focus-visible:outline-2 has-focus-visible:outline-indigo-500 ${
                  checked
                    ? 'bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                <input
                  type="radio"
                  name={name}
                  value={c.slug}
                  checked={checked}
                  onChange={() => onChange(c.slug || null)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`size-1.5 shrink-0 rounded-full ${checked ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-transparent'}`}
                />
                {c.name}
              </label>
            )
          })}
        </div>
      )}
    </FilterSection>
  )
}
