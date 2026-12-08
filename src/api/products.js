import { fetchJson, peekJson } from './client'

/*
 * What the DummyJSON API returns:
 *
 * GET /products/{id}: one product
 *   { id, title, description, category, price, discountPercentage, rating, stock,
 *     brand (missing on some products), sku, tags, thumbnail, images[],
 *     warrantyInformation, shippingInformation, availabilityStatus, returnPolicy,
 *     minimumOrderQuantity, reviews: [{ rating, comment, date, reviewerName }] }
 *
 * GET /products and /products/category/{slug}: { products: [...], total, skip, limit }
 *   (the listing asks only for the fields in LIST_FIELDS below)
 *
 * GET /products/categories: [{ slug, name, url }]
 */

/** Only the fields the listing page needs: keeps the payload small. */
const LIST_FIELDS = 'id,title,price,rating,thumbnail,brand,category,discountPercentage,stock'

/**
 * `limit=0` asks DummyJSON for every item in the scope (194 products in total).
 * Price and brand filters are not supported by the API, so they run on the
 * client; fetching the whole scope keeps the result count and pagination correct.
 */
function productsPath(category) {
  const query = `?limit=0&select=${LIST_FIELDS}`
  return category
    ? `/products/category/${encodeURIComponent(category)}${query}`
    : `/products${query}`
}

export function getProducts(category) {
  return fetchJson(productsPath(category)).then((r) => r.products)
}

export function peekProducts(category) {
  return peekJson(productsPath(category))?.products
}

export const getCategories = () => fetchJson('/products/categories')
export const peekCategories = () => peekJson('/products/categories')

export const getProduct = (id) => fetchJson(`/products/${id}`)
export const peekProduct = (id) => peekJson(`/products/${id}`)
