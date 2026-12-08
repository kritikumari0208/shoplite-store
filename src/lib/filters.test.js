import { describe, expect, it } from 'vitest'

import {
  DEFAULT_FILTERS,
  applyFilters,
  countActiveFilters,
  getBrandOptions,
  getPriceBounds,
  paginate,
  parseFilters,
  serializeFilters,
  sortProducts,
} from './filters'

const product = (over) => ({
  id: 1,
  title: 'Item',
  price: 10,
  rating: 4,
  thumbnail: '',
  category: 'beauty',
  discountPercentage: 0,
  stock: 50,
  ...over,
})

const PRODUCTS = [
  product({
    id: 1,
    title: 'Red Lipstick',
    price: 12,
    rating: 4.5,
    brand: 'Glam',
    category: 'beauty',
  }),
  product({ id: 2, title: 'Mascara', price: 8, rating: 3.1, brand: 'Essence', category: 'beauty' }),
  product({
    id: 3,
    title: 'Eau de Parfum',
    price: 80,
    rating: 4.9,
    brand: 'Chanel',
    category: 'fragrances',
  }),
  product({ id: 4, title: 'Wooden Spoon', price: 5, rating: 2, category: 'kitchen' }), // no brand
]

describe('parseFilters / serializeFilters', () => {
  it('round-trips every filter through the URL', () => {
    const filters = {
      q: 'lip',
      category: 'beauty',
      minPrice: 5,
      maxPrice: 50,
      brands: ['Glam', 'Essence'],
      sort: 'price-desc',
      page: 3,
    }
    expect(parseFilters(serializeFilters(filters))).toEqual(filters)
  })

  it('omits default values from the URL', () => {
    expect(serializeFilters(DEFAULT_FILTERS).toString()).toBe('')
  })

  it('ignores invalid values instead of crashing', () => {
    const f = parseFilters(new URLSearchParams('minPrice=abc&maxPrice=-4&page=0&sort=bogus'))
    expect(f).toEqual(DEFAULT_FILTERS)
  })

  it('swaps min and max when they are reversed in the URL', () => {
    const f = parseFilters(new URLSearchParams('minPrice=100&maxPrice=10'))
    expect([f.minPrice, f.maxPrice]).toEqual([10, 100])
  })

  it('drops duplicate brands', () => {
    expect(parseFilters(new URLSearchParams('brand=A&brand=A&brand=B')).brands).toEqual(['A', 'B'])
  })
})

describe('applyFilters', () => {
  const base = { q: '', category: null, minPrice: null, maxPrice: null, brands: [] }

  it('returns everything when no filter is set', () => {
    expect(applyFilters(PRODUCTS, base)).toHaveLength(4)
  })

  it('filters by an inclusive price range', () => {
    const ids = applyFilters(PRODUCTS, { ...base, minPrice: 8, maxPrice: 12 }).map((p) => p.id)
    expect(ids).toEqual([1, 2])
  })

  it('treats several brands as OR, and drops products without a brand', () => {
    const ids = applyFilters(PRODUCTS, { ...base, brands: ['Glam', 'Chanel'] }).map((p) => p.id)
    expect(ids).toEqual([1, 3])
  })

  it('combines all filters with AND', () => {
    const ids = applyFilters(PRODUCTS, {
      ...base,
      category: 'beauty',
      brands: ['Glam', 'Essence'],
      maxPrice: 10,
    }).map((p) => p.id)
    expect(ids).toEqual([2])
  })

  it('searches title and brand, ignoring case', () => {
    expect(applyFilters(PRODUCTS, { ...base, q: 'CHANEL' }).map((p) => p.id)).toEqual([3])
    expect(applyFilters(PRODUCTS, { ...base, q: 'spoon' }).map((p) => p.id)).toEqual([4])
  })
})

describe('sortProducts', () => {
  it('sorts by price and rating without changing the input array', () => {
    const input = [...PRODUCTS]
    expect(sortProducts(input, 'price-asc').map((p) => p.id)).toEqual([4, 2, 1, 3])
    expect(sortProducts(input, 'price-desc').map((p) => p.id)).toEqual([3, 1, 2, 4])
    expect(sortProducts(input, 'rating-desc').map((p) => p.id)).toEqual([3, 1, 2, 4])
    expect(input).toEqual(PRODUCTS)
  })
})

describe('getBrandOptions', () => {
  it('lists every brand in scope, with counts from the other filters', () => {
    const facet = PRODUCTS.filter((p) => p.price < 10) // only Essence (and the unbranded spoon)
    expect(getBrandOptions(PRODUCTS, facet, [])).toEqual([
      { name: 'Chanel', count: 0 },
      { name: 'Essence', count: 1 },
      { name: 'Glam', count: 0 },
    ])
  })

  it('keeps a selected brand even if it is not in the current scope', () => {
    expect(getBrandOptions([], [], ['Ghost'])).toEqual([{ name: 'Ghost', count: 0 }])
  })
})

describe('helpers', () => {
  it('counts active filters (the price range counts once)', () => {
    expect(
      countActiveFilters({ ...DEFAULT_FILTERS, minPrice: 1, maxPrice: 5, brands: ['a', 'b'] }),
    ).toBe(3)
  })

  it('computes rounded price bounds', () => {
    expect(getPriceBounds(PRODUCTS)).toEqual({ min: 5, max: 80 })
    expect(getPriceBounds([])).toBeNull()
  })

  it('paginates and clamps out-of-range pages', () => {
    const items = Array.from({ length: 25 }, (_, i) => i)
    expect(paginate(items, 2, 12)).toMatchObject({ page: 2, totalPages: 3, start: 13, end: 24 })
    expect(paginate(items, 99, 12)).toMatchObject({ page: 3, items: [24] })
    expect(paginate([], 1, 12)).toMatchObject({ page: 1, totalPages: 1, start: 0, end: 0 })
  })
})
