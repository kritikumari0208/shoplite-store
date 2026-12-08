import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DEFAULT_FILTERS, parseFilters, serializeFilters } from '../lib/filters'

/**
 * Filters live in the URL (e.g. `/?category=beauty&maxPrice=50&brand=Essence`).
 *
 * Why the URL instead of useState / Context / Redux:
 * - Back from the detail page brings the same filters back, with no extra code.
 * - Refreshing the page keeps the filters, and a filtered view can be shared as a link.
 * - There is only one source of truth, so the state cannot drift out of sync.
 */
export function useProductFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])

  /**
   * Any filter change sends you back to page 1 (an assignment rule). A filter
   * change replaces the history entry, so Back is not filled with every
   * keystroke. A page change pushes a new entry, so Back returns to the
   * previous page.
   */
  const setFilters = useCallback(
    (patch) => {
      const isPageChange = Object.keys(patch).length === 1 && patch.page !== undefined
      setSearchParams(
        (prev) => {
          const next = { ...parseFilters(prev), ...patch }
          if (!isPageChange) next.page = 1
          return serializeFilters(next)
        },
        { replace: !isPageChange, preventScrollReset: true },
      )
    },
    [setSearchParams],
  )

  /** Clears every filter but keeps the chosen sort order. */
  const clearFilters = useCallback(() => {
    setSearchParams(
      (prev) => serializeFilters({ ...DEFAULT_FILTERS, sort: parseFilters(prev).sort }),
      { replace: true, preventScrollReset: true },
    )
  }, [setSearchParams])

  return { filters, setFilters, clearFilters }
}
