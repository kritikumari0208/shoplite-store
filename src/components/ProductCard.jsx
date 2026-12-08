import { memo } from 'react'
import { Link } from 'react-router-dom'
import { useTilt } from '../hooks/useTilt'
import { LOW_STOCK_THRESHOLD, formatPrice, originalPrice } from '../lib/format'
import { getModel3D } from '../lib/models3d'

import { RatingStars } from './RatingStars'
import { CubeIcon } from './icons'

/** Passed along with the link so the detail page's Back button knows where to return. */

export const ProductCard = memo(function ProductCard({ product, linkState }) {
  const tilt = useTilt()
  const hasDiscount = product.discountPercentage >= 1
  const lowStock = product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD
  const has3D = getModel3D(product.id) !== undefined

  return (
    <Link
      to={`/product/${product.id}`}
      state={linkState}
      {...tilt}
      className="tilt-card group relative flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-xl hover:shadow-zinc-900/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 dark:hover:shadow-black/40"
    >
      <div className="relative aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-800/60">
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          decoding="async"
          width={300}
          height={300}
          className="size-full object-contain p-4 transition duration-300 group-hover:scale-105"
        />
        {hasDiscount && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
        {has3D && (
          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-zinc-900/85 px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-white/90 dark:text-zinc-900">
            <CubeIcon /> 3D
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        {product.brand && (
          <p className="truncate text-[11px] font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
            {product.brand}
          </p>
        )}
        <h3 className="line-clamp-2 text-sm leading-snug font-medium text-zinc-900 dark:text-zinc-100">
          {product.title}
        </h3>
        <RatingStars rating={product.rating} />

        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
          <span className="text-base font-bold text-zinc-900 sm:text-lg dark:text-white">
            {formatPrice(product.price)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-zinc-400 line-through">
              {formatPrice(originalPrice(product.price, product.discountPercentage))}
            </span>
          )}
        </div>
        {lowStock && (
          <p className="text-xs font-medium text-orange-600 dark:text-orange-400">
            Only {product.stock} left
          </p>
        )}
      </div>

      {/* Moving shine, positioned by the tilt hook */}
      <span aria-hidden="true" className="tilt-shine pointer-events-none absolute inset-0" />
    </Link>
  )
})
