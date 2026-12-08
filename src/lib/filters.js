export const SORT_OPTIONS = [
  { value: 'relevance', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Avg. Customer Rating' },
]

export const DEFAULT_FILTERS = {
  q: '',
  category: null,
  minPrice: null,
  maxPrice: null,
  brands: [],
  sort: 'relevance',
  page: 1,
}

function isSortOption(value) {
  return SORT_OPTIONS.some((o) => o.value === value)
}

function toPrice(value) {
  if (value === null || value.trim() === '') return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}

/**
 * The URL is the single source of truth for filters. This turns it into a plain
 * object and quietly fixes bad values (hand-edited or stale links) instead of
 * crashing.
 */
export function parseFilters(params) {
  let minPrice = toPrice(params.get('minPrice'))
  let maxPrice = toPrice(params.get('maxPrice'))
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    ;[minPrice, maxPrice] = [maxPrice, minPrice]
  }

  const page = Number(params.get('page'))
  const sort = params.get('sort')

  return {
    q: (params.get('q') ?? '').trim(),
    category: params.get('category') || null,
    minPrice,
    maxPrice,
    brands: [...new Set(params.getAll('brand').filter(Boolean))],
    sort: isSortOption(sort) ? sort : DEFAULT_FILTERS.sort,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

/** The reverse of parseFilters. Defaults are left out to keep URLs short. */
export function serializeFilters(filters) {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  if (filters.category) params.set('category', filters.category)
  if (filters.minPrice !== null) params.set('minPrice', String(filters.minPrice))
  if (filters.maxPrice !== null) params.set('maxPrice', String(filters.maxPrice))
  for (const brand of filters.brands) params.append('brand', brand)
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set('sort', filters.sort)
  if (filters.page > 1) params.set('page', String(filters.page))
  return params
}

export function countActiveFilters(filters) {
  return (
    (filters.q ? 1 : 0) +
    (filters.category ? 1 : 0) +
    (filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0) +
    filters.brands.length
  )
}

/** All filters are combined with AND. Selected brands are combined with OR. */
export function applyFilters(products, f) {
  const q = f.q.toLowerCase()
  const brands = new Set(f.brands)

  return products.filter((p) => {
    if (f.category && p.category !== f.category) return false
    if (f.minPrice !== null && p.price < f.minPrice) return false
    if (f.maxPrice !== null && p.price > f.maxPrice) return false
    if (brands.size > 0 && (!p.brand || !brands.has(p.brand))) return false
    if (q) {
      const haystack = `${p.title} ${p.brand ?? ''} ${p.category}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })
}

export function sortProducts(products, sort) {
  if (sort === 'relevance') return products
  const sorted = [...products]
  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price)
    case 'rating-desc':
      return sorted.sort((a, b) => b.rating - a.rating)
  }
}

/**
 * Brand options come from every product in the selected category, so a brand
 * does not disappear while you change the price. Counts come from `facetProducts`
 * (every filter except brand), so each number says how many results that brand
 * would add.
 */
export function getBrandOptions(scopeProducts, facetProducts, selected) {
  const counts = new Map()
  for (const p of scopeProducts) if (p.brand) counts.set(p.brand, 0)
  for (const name of selected) if (!counts.has(name)) counts.set(name, 0)
  for (const p of facetProducts) if (p.brand) counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1)

  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function getPriceBounds(products) {
  if (products.length === 0) return null
  let min = Infinity
  let max = -Infinity
  for (const p of products) {
    if (p.price < min) min = p.price
    if (p.price > max) max = p.price
  }
  return { min: Math.floor(min), max: Math.ceil(max) }
}

export function paginate(items, page, perPage) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage))
  const current = Math.min(Math.max(1, page), totalPages)
  const start = (current - 1) * perPage
  return {
    items: items.slice(start, start + perPage),
    page: current,
    totalPages,
    start: items.length === 0 ? 0 : start + 1,
    end: Math.min(start + perPage, items.length),
  }
}
