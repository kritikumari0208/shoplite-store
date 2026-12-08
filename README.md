# ShopLite: Product Listing & Detail App

A responsive e-commerce product browser built for the **Leegality Frontend Engineer assessment**. It uses the public [DummyJSON Products API](https://dummyjson.com/docs/products).

**Live demo:** https://shoplite-store.vercel.app

**Stack:** React 19 (JavaScript) · React Router 7 · Tailwind CSS 4 · Three.js · Vite · Vitest + Testing Library

---

## Features

### Required by the brief
- **Product listing page** with filters on the left, a product grid on the right and pagination at the bottom.
- **Product cards** showing the image, title, price and rating. Clicking a card opens `/product/:id`.
- **Filters:**
  - **Category:** the list is fetched from `/products/categories`; picking one loads `/products/category/{slug}`.
  - **Price range:** min and max inputs, applied with an Apply button (or Enter).
  - **Brand:** unique brands taken from the fetched products, with multi-select.
- Filters **work together**, update the list **immediately**, and **send you back to page 1** when they change.
- **Loading and error states**, with a Retry button on every request.
- **Product detail page** showing the image, name, price, rating, description, brand and category.
- **Back button** returns to the listing with **every filter still applied**, including the page and scroll position.

### Extras
| | |
|---|---|
| 🔗 **Filters in the URL** | Filters survive Back, refresh and shared links (`/?category=beauty&maxPrice=20&brand=Essence`). |
| 🔍 **Header search** | In the header, as in the mockups. Matches title, brand and category, and keeps the other filters. The list updates 300 ms after typing stops, or right away on Enter. From the detail page, Enter opens the results. |
| ↕️ **Sorting** | Featured, price (low to high and high to low), and rating. |
| 🏷️ **Active filter chips** | Remove one filter at a time, or use "Clear all". |
| 🔢 **Brand counts** | Each brand shows how many results it would add with the other filters applied. Brands can be searched, and a long list collapses. |
| 💲 **Price: Apply button, presets and validation** | Min/Max with an **Apply** button (or Enter), as in the mockup, so half-typed values never filter the list. One-click preset ranges, and a message when min > max or a value is negative. |
| 📱 **Fully responsive** | 2, 3 or 4 column grid. On mobile and tablet the header ☰ button (or "Filters") opens the filters in an accessible slide-in drawer, the search moves to its own row, and pagination shrinks to "Page x of y". |
| 🖼️ **Rich detail page** | Image gallery, discount and original price, stock status, shipping, warranty and return info, tags, customer reviews, breadcrumb, and "More in this category". |
| ⚡ **Request caching** | Each API response is fetched once per session. Going back to a page shows it instantly, with no loading flash. Requests made at the same time are combined into one. |
| 🦴 **Skeleton loaders** | Shown instead of spinners, which avoids layout shift. |
| 🪑 **View in 3D** | Furniture with a 3D model has a "View in 3D" button. You can rotate (mouse or touch), zoom, auto-rotate, reset the view and **switch colours**. Built with plain Three.js, and loaded only when opened (see below). |
| 🎴 **3D tilt cards** | Product cards tilt toward the mouse, with a moving shine. There are no re-renders while the mouse moves, and the effect is off for touch input and reduced motion. |
| 🌗 **Dark mode** | Follows the system setting the first time, then remembers your choice, with no flash on load. |
| ♿ **Accessibility** | Semantic HTML, labelled controls, keyboard support, focus trap and Escape in the filter drawer and 3D viewer, a skip link, `aria-live` result counts, and support for reduced motion. |
| 🧱 **Resilience** | Route error boundary, 404 page, "Product not found" page, and bad URL values are fixed quietly instead of crashing. |
| 📦 **Code splitting** | The detail page is loaded only when it is first opened, and the 3D viewer (Three.js) only when "View in 3D" is clicked. |
| ✅ **Tests** | 35 tests: unit tests for the filter, URL and pagination logic, and integration tests for full user flows against a mocked API. |

---

## Getting started

Requires **Node.js 20.19+** (or 22.12+).

```bash
npm install
npm run dev        # start the dev server at http://localhost:5173
npm test           # run all tests once
npm run build      # build for production (output in dist/)
npm run preview    # serve the production build locally
npm run lint       # lint with oxlint
```

No environment variables or API keys are needed.

---

## Project structure

```
src/
├── api/
│   ├── client.js            # fetch wrapper: ApiError + in-memory cache
│   └── products.js          # DummyJSON endpoint functions
├── components/
│   ├── filters/             # FilterPanel, Category/Price/Brand filters, SearchBar,
│   │                        # SortSelect, ActiveFilters, FilterDrawer (mobile)
│   ├── viewer3d/            # createViewer.js (plain Three.js) + ModelViewerDialog (lazy)
│   ├── Header.jsx, HeaderSearch.jsx, RootLayout.jsx
│   ├── ProductCard.jsx, Pagination.jsx, RatingStars.jsx, ImageGallery.jsx,
│   └── Skeletons.jsx, StatusMessage.jsx, Button.jsx, icons.jsx
├── hooks/
│   ├── useProductFilters.js # filter state <-> URL search params
│   ├── useAsync.js          # data fetching: loading/error/retry, no race conditions
│   ├── useModal.js          # focus trap, Escape, scroll lock (drawer + 3D viewer)
│   ├── useTilt.js           # card tilt via CSS variables (no re-renders)
│   ├── useFiltersDrawer.js  # shares drawer state between the header ☰ and the listing
│   └── useDebouncedCallback.js, useTheme.js, useDocumentTitle.js
├── lib/
│   ├── filters.js           # pure functions: parse/serialize, filter, sort, paginate
│   ├── pagination.js        # page-number list with ellipses
│   ├── models3d.js          # product id -> 3D model (with license info)
│   └── format.js            # price and date formatting
├── pages/                   # ProductListPage, ProductDetailPage, NotFoundPage, RouteError
└── routes.jsx               # route table (detail page lazy-loaded)
```

**Layers:** `api` (talks to the server) → `hooks` (React state) → `lib` (pure logic, no React) → `components`/`pages` (UI). The business logic lives in `lib/` as pure functions, so it is easy to test and does not depend on React.

---

## Design mockups

The brief includes three mockups: two of the listing page and one of the detail page. The app follows them: a dark header with a ☰ menu, search and actions; filters on the left (categories, a Min/Max price with **Apply**, and brand checkboxes); a 4-column card grid with the image, title, price, stars and rating; Previous / numbered / Next pagination; and a detail page with a Back button, the product info, description and **reviews**.

Where the mockups and the written brief differ, I followed the **written brief**:

| Mockup | Implementation | Why |
|---|---|---|
| Category **checkboxes** (several at once) | Single-select category | The brief says *"Selecting **a** category"*, and the endpoint it names, `/products/category/{category}`, takes one category. |
| Price **Apply** button | Apply button (or Enter), as in the mockup | The list updates the moment Apply is pressed, which meets *"update **immediately**"*. Filtering while typing would run on half-typed prices ("1" while typing "100"). Category, brand and the price presets apply on click. |
| Second search box at the top of the sidebar | One search, in the header | Two search inputs for the same thing would be confusing. |
| Cart and profile icons in the header | Theme toggle only | Buttons that do nothing would mislead users; a cart and accounts are out of scope. |
| Pagination under the detail-page image | Not added | A single product has nothing to page through; this looks like a mockup artefact. |

---

## Architectural decisions

### 1. The URL is the only place filter state is stored
All filters, the sort order and the page number live in the URL search params (`useProductFilters`). I did not use `useState`, Context or Redux for them. The only Context in the app is a tiny one for whether the mobile filter drawer is open, because both the header ☰ button and the listing page open it.

- The requirement "filters stay applied when navigating back" is met by the browser itself, with no extra code to save and restore state.
- Refreshing keeps the filters, and a filtered view can be shared as a link.
- The UI cannot drift out of sync with the URL, because the URL is the only copy.
- `parseFilters` checks every value, so a bad link (`?page=-1&minPrice=abc`) falls back to defaults instead of crashing.
- A filter change **replaces** the history entry and a page change **pushes** one. Back therefore moves between result pages, not through every keystroke.

### 2. Category comes from the API; price, brand and search are filtered in the browser
DummyJSON can filter by category, but not by price or brand. The listing therefore loads every product in the current category with `limit=0`, plus `select=` so it gets only the fields the cards need. The other filters, sorting and pagination then run in the browser.

I chose this over paging on the server (`limit`/`skip`) because combining server pages with browser filters breaks:

- A page of 12 from the server could have only 2 products left after the price filter.
- The total count and the number of pages would be wrong.
- The list of brands would include only the current page's brands.

The whole catalogue is 194 products. With `select`, the "all products" response is small, and filtering it in the browser takes well under a millisecond. The trade-off is covered under [Improvements](#improvements-with-more-time).

### 3. Faceted brand filter
Brand options come from **every product in the selected category**, so a brand does not disappear when you change the price. Each brand's **count** uses the other active filters (search and price) but not the brand filter itself. This is how large stores show filter counts. Changing the category clears the brand selection, because brands differ between categories.

### 4. A small data-fetching hook instead of a library
`useAsync` plus a promise cache in `api/client.js` cover what this app needs:
- **Request deduplication:** components that ask for the same URL at the same time share one request.
- **Instant cached reads:** `peek` returns finished data synchronously, so going back to the listing renders the final page straight away. Combined with React Router's `<ScrollRestoration>`, the scroll position comes back too.
- **No race conditions:** a response that arrives after the user has changed category is ignored. The state is tied to the request key, so data from an old key is never shown.
- **Retry:** failed requests are removed from the cache, so Retry sends a new request.

TanStack Query would be the natural next step if the app grew (see below). For two screens, a small hook keeps the bundle small and shows how this works under the hood.

### 5. Back-button behaviour
Each card link passes `{ depth }` in the router state. "Back to results" runs `navigate(-depth)`, a real history step back, which brings back the exact listing URL and its scroll position. `depth` goes up by one each time you open a "More in this category" product, so Back still lands on the results. If the page was opened directly, for example from a shared link, Back goes to `/`.

### 6. "View in 3D" (Three.js)
DummyJSON has only photos, so two furniture products (the sofa and the chair) are linked to free glTF models from the [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets) in `lib/models3d.js`. The viewer labels them **"Demo model"**: they show how the feature works and are not exact copies of the products. In a real store, each product would have its own model URL from the catalogue API.

- **Plain Three.js, no React wrapper.** `createViewer.js` controls the whole 3D lifecycle directly: renderer, studio environment map (`RoomEnvironment` + PMREM), ACES tone mapping, soft shadow, `OrbitControls` with damping and limits, and auto-framing from the model's bounding box. It also frees GPU memory correctly in `dispose()`.
- **Colour variants.** The models use the `KHR_materials_variants` glTF extension, which stores several colourways in one file. The colour buttons switch materials on the meshes without downloading anything else.
- **No effect on the main bundle.** The viewer and Three.js (~160 KB gzipped) are a separate chunk loaded with `React.lazy`. They start downloading when the pointer moves over the button. The models (3–4 MB) are fetched only when the viewer opens, with a progress bar.
- **Graceful fallback.** Without WebGL the viewer shows a message instead of crashing (covered by a test). Load errors show a Retry button. The dialog uses the same accessible modal hook as the filter drawer.

### 7. Other choices
- **Search is debounced** (300 ms after typing stops, or right away on Enter). **Price uses an Apply button** instead, because a price range is typed in two boxes and filtering on half-typed numbers would make the results jump.
- **Inputs that follow outside changes:** the search and price inputs keep their own text, so typing stays responsive. They update when the URL changes from somewhere else (Clear all, a chip) by adjusting state during render, as React recommends, rather than in an effect.
- **No UI library:** the brief asked to avoid heavy UI libraries. Tailwind and small hand-written components cover everything, including the accessible drawer and dialog.
- **Data router:** `createBrowserRouter` was used for `<ScrollRestoration>`, route `errorElement` error boundaries and `lazy` routes.

---

## Assumptions

- **Products without a brand.** About 90 of the 194 DummyJSON products have no `brand` field. They appear when no brand is selected and are hidden when one or more brands are selected. The detail page shows "Not specified".
- **Multiple brands use OR.** Selecting Apple and Samsung shows products from either brand. Different filters (category, price, brand, search) are combined with AND.
- **The price range is inclusive.** It compares against the API `price`, which is the final, discounted price. The struck-through "original price" is worked back from `discountPercentage`.
- **Currency is USD,** as in the API data.
- **Search** matches title, brand and category in the browser, because the API's `/products/search` endpoint cannot be combined with a category.
- **"Featured" sort** keeps the API's default order.
- **Page size** is 12 products (3 or 4 full rows in the grid).

---

## Testing

```bash
npm test
```

- **`lib/filters.test.js`:** URL parsing and serializing (round trip, invalid input, swapped min and max), combined filtering, brand counts, sorting (without changing the input array) and pagination limits.
- **`lib/pagination.test.js`:** the page-number list with ellipses.
- **`app.test.jsx`:** integration tests that render the whole app with a mocked `fetch`:
  - loading, then results
  - brand and price filters combined, with the URL checked
  - pagination going back to page 1 when a filter changes
  - choosing a category calls the category endpoint and clears brands
  - error, then Retry, then success
  - empty state, then Clear all
  - card, then detail, then **Back, with the filters kept**
  - a product ID that does not exist shows "Product not found"
  - searching from the header keeps the other filters
  - price applies only on Apply or Enter (not while typing), and min > max shows an error
  - the header ☰ button opens the filter drawer
  - the 3D button appears only for products with a model, and the viewer shows a message instead of crashing when WebGL is missing

---

## Improvements with more time

1. **Paging on the server, for a large catalogue.** With thousands of products, loading a whole category would be too slow. Price, brand and search filtering would need to move to a backend or BFF (backend-for-frontend), using cursor pagination and facet counts from the server (as Elasticsearch or Algolia provide).
2. **TanStack Query** in place of the custom cache, for stale-while-revalidate, background refetching, prefetching on hover and devtools.
3. **Virtualised or infinite-scroll grid** (with `IntersectionObserver`) as an optional alternative to pagination.
4. **Range slider** for price, with accessible dual thumbs.
5. **Image optimisation:** responsive `srcset` and blur-up placeholders, which need an image CDN.
6. **E2E tests with Playwright** across several viewports, plus visual regression tests and automated a11y checks (axe).
7. **Cart, wishlist and recently-viewed lists**, stored in `localStorage`.
8. **CI pipeline** (GitHub Actions) running lint, tests and build on every PR, with Lighthouse CI budgets.
9. **i18n and local currency** formatting.
10. **AR "view in your room"** on mobile (WebXR or Quick Look with USDZ), and compressing the 3D models with Draco or Meshopt to cut their 3–4 MB size.
11. **TypeScript**, to catch type errors at build time once the app or the team grows. For now the data shapes are documented in comments (`api/products.js`, `hooks/useAsync.js`).

---

## Credits

- Product data and images: [DummyJSON](https://dummyjson.com).
- 3D models from the [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets):
  - *Sheen Chair* by Eric Chadwick, Wayfair LLC, under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
  - *Glam Velvet Sofa* by Eric Chadwick, Wayfair LLC, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
