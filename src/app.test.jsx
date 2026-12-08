import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from './routes'
import { clearApiCache } from './api/client'

/** 15 products: enough for two pages (12 per page). */
const PRODUCTS = Array.from({ length: 15 }, (_, i) => ({
  id: i + 1,
  title: `Product ${i + 1}`,
  description: `Description ${i + 1}`,
  category: i < 10 ? 'beauty' : 'fragrances',
  price: (i + 1) * 10,
  discountPercentage: 5,
  rating: 4,
  stock: 30,
  brand: i % 2 === 0 ? 'Alpha' : 'Beta',
  thumbnail: `https://img/${i + 1}.png`,
  images: [`https://img/${i + 1}.png`],
}))

const CATEGORIES = [
  { slug: 'beauty', name: 'Beauty', url: '' },
  { slug: 'fragrances', name: 'Fragrances', url: '' },
]

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } })

let failProducts = false

function mockApi() {
  const fetchMock = vi.fn(async (input) => {
    const url = new URL(String(input))
    const path = url.pathname
    if (path === '/products/categories') return json(CATEGORIES)
    if (path === '/products') {
      if (failProducts) return json({ message: 'boom' }, 500)
      return json({ products: PRODUCTS, total: PRODUCTS.length, skip: 0, limit: 0 })
    }
    const category = path.match(/^\/products\/category\/(.+)$/)
    if (category) {
      const products = PRODUCTS.filter((p) => p.category === category[1])
      return json({ products, total: products.length, skip: 0, limit: 0 })
    }
    const single = path.match(/^\/products\/(\d+)$/)
    if (single) {
      const product = PRODUCTS.find((p) => p.id === Number(single[1]))
      return product ? json(product) : json({ message: 'not found' }, 404)
    }
    return json({ message: 'unknown' }, 404)
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderApp(initialEntry = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [initialEntry] })
  render(<RouterProvider router={router} />)
  return router
}

const productLinks = () => screen.getAllByRole('link', { name: /Product \d+/ })

beforeEach(() => {
  failProducts = false
  clearApiCache()
  mockApi()
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Product listing page', () => {
  it('shows a loading state, then the first page of products', async () => {
    renderApp()
    expect(screen.getByText('Loading products…')).toBeInTheDocument()
    expect(await screen.findByText('Showing 1–12 of 15 results')).toBeInTheDocument()
    expect(productLinks()).toHaveLength(12)
  })

  it('combines brand and price filters', async () => {
    const user = userEvent.setup()
    const router = renderApp()
    await screen.findByText(/of 15 results/)

    const sidebar = screen.getByRole('complementary', { name: 'Product filters' })
    await user.click(within(sidebar).getByRole('checkbox', { name: /Alpha/ }))
    expect(await screen.findByText(/of 8 results/)).toBeInTheDocument()

    await user.click(within(sidebar).getByRole('button', { name: '$25 – $100' }))
    // Alpha products cost 10, 30, 50, 70, 90, … → 30, 50, 70, 90 are in range
    expect(await screen.findByText(/of 4 results/)).toBeInTheDocument()
    expect(router.state.location.search).toBe('?minPrice=25&maxPrice=100&brand=Alpha')
  })

  it('goes back to page 1 when a filter changes', async () => {
    const user = userEvent.setup()
    const router = renderApp('/?page=2')
    expect(await screen.findByText('Showing 13–15 of 15 results')).toBeInTheDocument()

    const sidebar = screen.getByRole('complementary', { name: 'Product filters' })
    await user.click(within(sidebar).getByRole('checkbox', { name: /Beta/ }))
    await screen.findByText('Showing 1–7 of 7 results')
    expect(router.state.location.search).toBe('?brand=Beta')
  })

  it('loads a category from the API and clears selected brands', async () => {
    const user = userEvent.setup()
    const router = renderApp('/?brand=Alpha')
    await screen.findByText(/of 8 results/)

    const sidebar = screen.getByRole('complementary', { name: 'Product filters' })
    await user.click(await within(sidebar).findByRole('radio', { name: 'Fragrances' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Fragrances' })).toBeInTheDocument()
    expect(await screen.findByText(/of 5 results/)).toBeInTheDocument()
    expect(router.state.location.search).toBe('?category=fragrances')
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/products/category/fragrances'))
  })

  it('shows an error with a working retry button', async () => {
    const user = userEvent.setup()
    failProducts = true
    renderApp()
    expect(await screen.findByText('Could not load products')).toBeInTheDocument()

    failProducts = false
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText(/of 15 results/)).toBeInTheDocument()
  })

  it('searches from the header and keeps the other filters', async () => {
    const user = userEvent.setup()
    const router = renderApp('/?brand=Alpha')
    await screen.findByText(/of 8 results/)

    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'Product 1{Enter}')
    // Alpha products whose title contains "Product 1": 1, 11, 13, 15
    expect(await screen.findByText(/of 4 results/)).toBeInTheDocument()
    expect(router.state.location.search).toBe('?q=Product+1&brand=Alpha')
  })

  it('applies the price range with the Apply button', async () => {
    const user = userEvent.setup()
    const router = renderApp()
    await screen.findByText(/of 15 results/)

    const sidebar = screen.getByRole('complementary', { name: 'Product filters' })
    const apply = within(sidebar).getByRole('button', { name: 'Apply' })
    expect(apply).toBeDisabled()

    await user.type(within(sidebar).getByLabelText('Maximum price'), '40')
    // Typing alone does not filter (no half-typed values); it waits for Apply.
    await new Promise((r) => setTimeout(r, 700))
    expect(router.state.location.search).toBe('')
    expect(screen.getByText(/of 15 results/)).toBeInTheDocument()

    await user.click(apply)
    expect(await screen.findByText(/of 4 results/)).toBeInTheDocument()
    expect(router.state.location.search).toBe('?maxPrice=40')
  })

  it('applies the price range on Enter', async () => {
    const user = userEvent.setup()
    const router = renderApp()
    await screen.findByText(/of 15 results/)

    const sidebar = screen.getByRole('complementary', { name: 'Product filters' })
    await user.type(within(sidebar).getByLabelText('Minimum price'), '100{Enter}')
    expect(await screen.findByText(/of 6 results/)).toBeInTheDocument()
    expect(router.state.location.search).toBe('?minPrice=100')
  })

  it('shows an error and does not filter when min is greater than max', async () => {
    const user = userEvent.setup()
    const router = renderApp()
    await screen.findByText(/of 15 results/)

    const sidebar = screen.getByRole('complementary', { name: 'Product filters' })
    await user.type(within(sidebar).getByLabelText('Minimum price'), '90')
    await user.type(within(sidebar).getByLabelText('Maximum price'), '10')
    await user.click(within(sidebar).getByRole('button', { name: 'Apply' }))

    expect(within(sidebar).getByRole('alert')).toHaveTextContent(/cannot be greater/)
    expect(router.state.location.search).toBe('')
  })

  it('opens the filter drawer from the header menu button', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText(/of 15 results/)

    await user.click(screen.getByRole('button', { name: 'Open filters' }))
    const drawer = screen.getByRole('dialog', { name: 'Filters' })
    expect(within(drawer).getByRole('button', { name: 'Show 15 results' })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows an empty state when nothing matches', async () => {
    const user = userEvent.setup()
    renderApp('/?minPrice=1000')
    expect(await screen.findByText('No products match your filters')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear all filters' }))
    expect(await screen.findByText(/of 15 results/)).toBeInTheDocument()
  })
})

describe('Product detail page', () => {
  it('opens from a card and keeps the filters when going back', async () => {
    const user = userEvent.setup()
    const router = renderApp('/?brand=Beta&sort=price-desc')
    await screen.findByText(/of 7 results/)

    await user.click(productLinks()[0]) // most expensive Beta product = Product 14
    expect(await screen.findByRole('heading', { level: 1, name: 'Product 14' })).toBeInTheDocument()
    expect(screen.getByText('Description 14')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/product/14')

    await user.click(screen.getByRole('button', { name: /Back to results/ }))
    await screen.findByText(/of 7 results/)
    expect(router.state.location.search).toBe('?brand=Beta&sort=price-desc')
  })

  it('offers "View in 3D" only for products with a model, and degrades gracefully without WebGL', async () => {
    const user = userEvent.setup()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null) // jsdom has no WebGL
    renderApp('/product/14')
    await screen.findByRole('heading', { level: 1, name: 'Product 14' })

    await user.click(screen.getByRole('button', { name: /View in 3D/ }))
    const dialog = await screen.findByRole('dialog', { name: /View in 3D/ })
    expect(within(dialog).getByRole('alert')).toHaveTextContent(/does not support 3D/)

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('does not show the 3D button for products without a model', async () => {
    renderApp('/product/1')
    await screen.findByRole('heading', { level: 1, name: 'Product 1' })
    expect(screen.queryByRole('button', { name: /View in 3D/ })).not.toBeInTheDocument()
  })

  it('shows "not found" for a product that does not exist', async () => {
    renderApp('/product/999')
    expect(await screen.findByText('Product not found')).toBeInTheDocument()
  })
})
