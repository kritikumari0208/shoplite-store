import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { getCategories, getProducts, peekCategories, peekProducts } from '../api/products'
import { Button } from '../components/Button'
import { ProductCard } from '../components/ProductCard'
import { Pagination } from '../components/Pagination'
import { ProductGridSkeleton } from '../components/Skeletons'
import { StatusMessage } from '../components/StatusMessage'
import { ActiveFilters } from '../components/filters/ActiveFilters'
import { FilterDrawer } from '../components/filters/FilterDrawer'
import { FilterPanel } from '../components/filters/FilterPanel'
import { SortSelect } from '../components/filters/SortSelect'
import { FilterIcon } from '../components/icons'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useFiltersDrawer } from '../hooks/useFiltersDrawer'
import { useProductFilters } from '../hooks/useProductFilters'
import {
  applyFilters,
  countActiveFilters,
  getBrandOptions,
  getPriceBounds,
  paginate,
  sortProducts,
} from '../lib/filters'
import { humanize } from '../lib/format'

export const PAGE_SIZE = 12
const NO_PRODUCTS = []

export default function ProductListPage() {
  const { filters, setFilters, clearFilters } = useProductFilters()
  const location = useLocation()
  // Shared with the ☰ button in the header.
  const { open: drawerOpen, setOpen: setDrawerOpen } = useFiltersDrawer()
  useEffect(() => () => setDrawerOpen(false), [setDrawerOpen])
  const resultsRef = useRef(null)

  const categories = useAsync('categories', getCategories, peekCategories)
  const products = useAsync(
    `products:${filters.category ?? 'all'}`,
    () => getProducts(filters.category),
    () => peekProducts(filters.category),
  )

  // The steps below run in the browser:
  // category products → price/search filter → brand filter → sort → current page.
  const scoped = products.data ?? NO_PRODUCTS
  const { q, category, minPrice, maxPrice, brands, sort } = filters

  const facetProducts = useMemo(
    () => applyFilters(scoped, { q, category, minPrice, maxPrice, brands: [] }),
    [scoped, q, category, minPrice, maxPrice],
  )
  const results = useMemo(
    () =>
      sortProducts(
        applyFilters(facetProducts, {
          q: '',
          category: null,
          minPrice: null,
          maxPrice: null,
          brands,
        }),
        sort,
      ),
    [facetProducts, brands, sort],
  )
  const brandOptions = useMemo(
    () => getBrandOptions(scoped, facetProducts, brands),
    [scoped, facetProducts, brands],
  )
  const priceBounds = useMemo(() => getPriceBounds(scoped), [scoped])
  const pageData = paginate(results, filters.page, PAGE_SIZE)

  const categoryName = category
    ? (categories.data?.find((c) => c.slug === category)?.name ?? humanize(category))
    : null
  useDocumentTitle(categoryName ?? 'All products')

  const linkState = useMemo(() => ({ listingSearch: location.search, depth: 1 }), [location.search])

  const goToPage = useCallback(
    (page) => {
      setFilters({ page })
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      resultsRef.current?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    },
    [setFilters],
  )

  const activeCount = countActiveFilters(filters)
  const isLoading = products.status === 'loading'

  const panel = (idPrefix) => (
    <FilterPanel
      idPrefix={idPrefix}
      filters={filters}
      categories={categories}
      brandOptions={brandOptions}
      brandsLoading={isLoading}
      priceBounds={priceBounds}
      onChange={setFilters}
    />
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {categoryName ?? 'All products'}
        </h1>
        <p
          className="mt-1 text-sm text-zinc-500 dark:text-zinc-400"
          aria-live="polite"
          aria-atomic="true"
        >
          {isLoading
            ? 'Loading products…'
            : products.status === 'error'
              ? ''
              : results.length === 0
                ? 'No results'
                : `Showing ${pageData.start}–${pageData.end} of ${results.length} result${results.length === 1 ? '' : 's'}`}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden lg:block" aria-label="Product filters">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 [scrollbar-width:thin] dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">Filters</h2>
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-white"
                >
                  Clear all
                </button>
              )}
            </div>
            {panel('sidebar')}
          </div>
        </aside>

        <section aria-label="Products" className="min-w-0">
          <div ref={resultsRef} className="scroll-mt-36 space-y-4 sm:scroll-mt-24">
            <div className="flex items-center justify-between gap-3">
              <h2 className="hidden items-center gap-2 text-lg font-semibold lg:flex">Products</h2>
              <div className="flex flex-1 gap-3 lg:flex-none">
                <Button
                  variant="secondary"
                  className="h-11 flex-1 lg:hidden"
                  onClick={() => setDrawerOpen(true)}
                  aria-haspopup="dialog"
                >
                  <FilterIcon />
                  Filters
                  {activeCount > 0 && (
                    <span className="flex size-5 items-center justify-center rounded-full bg-indigo-600 text-[11px] text-white dark:bg-indigo-500">
                      {activeCount}
                    </span>
                  )}
                </Button>
                <div className="flex-1 sm:flex-none">
                  <SortSelect
                    value={filters.sort}
                    onChange={(value) => setFilters({ sort: value })}
                  />
                </div>
              </div>
            </div>

            <ActiveFilters
              filters={filters}
              categoryName={categoryName}
              onChange={setFilters}
              onClearAll={clearFilters}
            />
          </div>

          <div className="mt-6">
            {isLoading && <ProductGridSkeleton count={PAGE_SIZE} />}

            {products.status === 'error' && (
              <StatusMessage
                variant="error"
                title="Could not load products"
                description={products.error.message}
                action={<Button onClick={products.retry}>Try again</Button>}
              />
            )}

            {products.status === 'success' && results.length === 0 && (
              <StatusMessage
                variant="empty"
                title="No products match your filters"
                description="Try removing a filter, widening the price range or searching for something else."
                action={
                  activeCount > 0 && (
                    <Button variant="secondary" onClick={clearFilters}>
                      Clear all filters
                    </Button>
                  )
                }
              />
            )}

            {products.status === 'success' && results.length > 0 && (
              <>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                  {pageData.items.map((product) => (
                    <li key={product.id}>
                      <ProductCard product={product} linkState={linkState} />
                    </li>
                  ))}
                </ul>
                <div className="mt-10">
                  <Pagination
                    page={pageData.page}
                    totalPages={pageData.totalPages}
                    onChange={goToPage}
                  />
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        resultCount={products.status === 'success' ? results.length : null}
      >
        {panel('drawer')}
        {activeCount > 0 && (
          <Button variant="ghost" className="mt-2 w-full" onClick={clearFilters}>
            Clear all filters
          </Button>
        )}
      </FilterDrawer>
    </div>
  )
}
