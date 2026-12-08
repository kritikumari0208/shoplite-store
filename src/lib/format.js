const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export const formatPrice = (value) => currency.format(value)

/** DummyJSON prices are already discounted; this works back to the original. */
export function originalPrice(price, discountPercentage) {
  if (discountPercentage <= 0 || discountPercentage >= 100) return price
  return price / (1 - discountPercentage / 100)
}

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

/** "home-decoration" → "Home Decoration" (fallback when the category list is not loaded). */
export const humanize = (slug) =>
  slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

export const LOW_STOCK_THRESHOLD = 10
