import { Suspense, lazy, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { getProduct, getProducts, peekProduct, peekProducts } from '../api/products'
import { Button } from '../components/Button'
import { buttonClass } from '../components/buttonClass'
import { ImageGallery } from '../components/ImageGallery'
import { ProductCard } from '../components/ProductCard'
import { RatingStars } from '../components/RatingStars'
import { ProductCardSkeleton, ProductDetailSkeleton } from '../components/Skeletons'
import { StatusMessage } from '../components/StatusMessage'
import { ArrowLeftIcon, CubeIcon, ReturnIcon, ShieldIcon, TruckIcon } from '../components/icons'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import {
  LOW_STOCK_THRESHOLD,
  formatDate,
  formatPrice,
  humanize,
  originalPrice,
} from '../lib/format'
import { getModel3D } from '../lib/models3d'

// Three.js (~600 KB) is downloaded only when someone opens the 3D view.
const ModelViewerDialog = lazy(() => import('../components/viewer3d/ModelViewerDialog'))

const SIMILAR_COUNT = 4

function parseId(param) {
  const id = Number(param)
  return Number.isInteger(id) && id > 0 ? id : null
}

export default function ProductDetailPage() {
  const { id: idParam } = useParams()
  const id = parseId(idParam)
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state

  const product = useAsync(
    `product:${idParam}`,
    () => (id === null ? Promise.reject(new ApiError('Invalid product id.', 404)) : getProduct(id)),
    () => (id === null ? undefined : peekProduct(id)),
  )

  useDocumentTitle(
    product.data?.title ?? (product.status === 'error' ? 'Product not found' : undefined),
  )

  /**
   * Back goes back through history to the listing entry (`depth` steps,
   * which counts "similar product" clicks). The listing URL holds the
   * filters, so they come back with the page and its scroll position.
   * A visitor who opened this page directly goes to the home listing.
   */
  const goBack = () => {
    if (from?.depth) navigate(-from.depth)
    else navigate('/')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button variant="secondary" onClick={goBack} className="h-10">
          <ArrowLeftIcon />
          Back to results
        </Button>
        {product.data && (
          <nav aria-label="Breadcrumb" className="min-w-0 text-sm text-zinc-500 dark:text-zinc-400">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link to="/" className="hover:text-zinc-900 hover:underline dark:hover:text-white">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  to={`/?category=${encodeURIComponent(product.data.category)}`}
                  className="hover:text-zinc-900 hover:underline dark:hover:text-white"
                >
                  {humanize(product.data.category)}
                </Link>
              </li>
              <li aria-hidden="true" className="hidden sm:block">
                /
              </li>
              <li
                aria-current="page"
                className="hidden truncate font-medium text-zinc-900 sm:block dark:text-zinc-100"
              >
                {product.data.title}
              </li>
            </ol>
          </nav>
        )}
      </div>

      {product.status === 'loading' && (
        <>
          <span className="sr-only" role="status">
            Loading product…
          </span>
          <ProductDetailSkeleton />
        </>
      )}

      {product.status === 'error' &&
        (product.error.isNotFound ? (
          <StatusMessage
            variant="empty"
            title="Product not found"
            description="This product does not exist or may have been removed."
            action={
              <Link to="/" className={buttonClass('primary')}>
                Browse all products
              </Link>
            }
          />
        ) : (
          <StatusMessage
            variant="error"
            title="Could not load this product"
            description={product.error.message}
            action={<Button onClick={product.retry}>Try again</Button>}
          />
        ))}

      {product.status === 'success' && (
        <>
          <ProductDetails key={product.data.id} product={product.data} />
          <SimilarProducts product={product.data} from={from} />
        </>
      )}
    </div>
  )
}

function ProductDetails({ product }) {
  const hasDiscount = product.discountPercentage >= 1
  const inStock = product.stock > 0
  const lowStock = inStock && product.stock <= LOW_STOCK_THRESHOLD
  const images = product.images.length > 0 ? product.images : [product.thumbnail]
  const reviews = product.reviews ?? []
  const model3d = getModel3D(product.id)
  const [viewerOpen, setViewerOpen] = useState(false)

  // Start downloading the viewer code when the pointer reaches the button, so it opens faster.
  const preloadViewer = () => void import('../components/viewer3d/ModelViewerDialog')

  const policies = [
    { icon: TruckIcon, label: 'Shipping', value: product.shippingInformation },
    { icon: ShieldIcon, label: 'Warranty', value: product.warrantyInformation },
    { icon: ReturnIcon, label: 'Returns', value: product.returnPolicy },
  ].filter((p) => p.value)

  return (
    <article>
      <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
        <div>
          <ImageGallery
            images={images}
            title={product.title}
            discount={product.discountPercentage}
            overlay={
              model3d && (
                <button
                  type="button"
                  onClick={() => setViewerOpen(true)}
                  onPointerEnter={preloadViewer}
                  onFocus={preloadViewer}
                  aria-haspopup="dialog"
                  className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-zinc-900/90 px-4 py-2.5 text-sm font-semibold text-white shadow-lg backdrop-blur transition hover:scale-105 hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:bg-white/90 dark:text-zinc-900 dark:hover:bg-white"
                >
                  <CubeIcon className="text-base" />
                  View in 3D
                </button>
              )
            }
          />
          {model3d && viewerOpen && (
            <Suspense
              fallback={
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60"
                  role="status"
                >
                  <CubeIcon className="size-10 animate-pulse text-white" />
                  <span className="sr-only">Opening 3D viewer…</span>
                </div>
              }
            >
              <ModelViewerDialog
                model={model3d}
                productTitle={product.title}
                onClose={() => setViewerOpen(false)}
              />
            </Suspense>
          )}
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
            {product.brand ?? humanize(product.category)}
          </p>
          <h1 className="mt-1 text-2xl leading-tight font-bold tracking-tight sm:text-3xl lg:text-4xl">
            {product.title}
          </h1>

          <div className="mt-3">
            <a href="#reviews" className="inline-flex rounded hover:opacity-80">
              <RatingStars rating={product.rating} size="md" count={reviews.length} />
              <span className="sr-only">, {reviews.length} reviews</span>
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-end gap-x-3 gap-y-1">
            <span className="text-3xl font-bold tracking-tight sm:text-4xl">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <>
                <span className="pb-1 text-lg text-zinc-400 line-through">
                  {formatPrice(originalPrice(product.price, product.discountPercentage))}
                </span>
                <span className="mb-1.5 rounded-md bg-rose-100 px-2 py-0.5 text-sm font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                  Save {Math.round(product.discountPercentage)}%
                </span>
              </>
            )}
          </div>

          <p
            className={`mt-3 inline-flex items-center gap-2 text-sm font-medium ${
              !inStock
                ? 'text-rose-600 dark:text-rose-400'
                : lowStock
                  ? 'text-orange-600 dark:text-orange-400'
                  : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            <span className="size-2 rounded-full bg-current" aria-hidden="true" />
            {!inStock
              ? 'Out of stock'
              : lowStock
                ? `Only ${product.stock} left in stock`
                : 'In stock'}
          </p>

          <section className="mt-8" aria-labelledby="description-heading">
            <h2
              id="description-heading"
              className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"
            >
              Description
            </h2>
            <p className="mt-2 leading-relaxed text-zinc-600 dark:text-zinc-300">
              {product.description}
            </p>
          </section>

          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-200 text-sm dark:border-zinc-800 dark:bg-zinc-800">
            {[
              ['Brand', product.brand ?? 'Not specified'],
              ['Category', humanize(product.category)],
              ['SKU', product.sku],
              [
                'Min. order',
                product.minimumOrderQuantity ? `${product.minimumOrderQuantity} units` : undefined,
              ],
            ]
              .filter((row) => Boolean(row[1]))
              .map(([label, value]) => (
                <div key={label} className="bg-white p-4 dark:bg-zinc-900">
                  <dt className="text-xs text-zinc-500 dark:text-zinc-400">{label}</dt>
                  <dd className="mt-0.5 truncate font-medium" title={value}>
                    {value}
                  </dd>
                </div>
              ))}
          </dl>

          {policies.length > 0 && (
            <ul className="mt-6 space-y-3">
              {policies.map(({ icon: Icon, label, value }) => (
                <li key={label} className="flex items-center gap-3 text-sm">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-base text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    <Icon />
                  </span>
                  <span>
                    <span className="text-zinc-500 dark:text-zinc-400">{label}: </span>
                    <span className="font-medium">{value}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {product.tags && product.tags.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tags">
              {product.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                >
                  #{tag}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <section id="reviews" className="mt-16 scroll-mt-24" aria-labelledby="reviews-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="reviews-heading" className="text-xl font-bold tracking-tight">
            Customer reviews
          </h2>
          <RatingStars rating={product.rating} size="md" />
        </div>
        {reviews.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">No reviews yet.</p>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r, i) => (
              <li
                key={`${r.reviewerName}-${i}`}
                className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                  >
                    {r.reviewerName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{r.reviewerName}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{formatDate(r.date)}</p>
                  </div>
                </div>
                <div className="mt-3">
                  <RatingStars rating={r.rating} showValue={false} />
                </div>
                <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">{r.comment}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  )
}

function SimilarProducts({ product, from }) {
  // Usually already cached: the listing page fetched this category.
  const similar = useAsync(
    `similar:${product.category}`,
    () => getProducts(product.category),
    () => peekProducts(product.category),
  )

  const items = useMemo(
    () => (similar.data ?? []).filter((p) => p.id !== product.id).slice(0, SIMILAR_COUNT),
    [similar.data, product.id],
  )

  // One more history step from the listing, so Back still lands on the results.
  // Without `from` (page opened directly) Back goes home anyway.
  const linkState = useMemo(
    () => (from ? { listingSearch: from.listingSearch, depth: from.depth + 1 } : undefined),
    [from],
  )

  if (similar.status === 'error' || (similar.status === 'success' && items.length === 0))
    return null

  return (
    <section className="mt-16" aria-labelledby="similar-heading">
      <h2 id="similar-heading" className="text-xl font-bold tracking-tight">
        More in {humanize(product.category)}
      </h2>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {similar.status === 'loading'
          ? Array.from({ length: SIMILAR_COUNT }, (_, i) => (
              <li key={i}>
                <ProductCardSkeleton />
              </li>
            ))
          : items.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} linkState={linkState} />
              </li>
            ))}
      </ul>
    </section>
  )
}
