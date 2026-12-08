import { useState } from 'react'

/** Main image plus clickable thumbnails. The thumbnail row is hidden when there is only one image. */
export function ImageGallery({ images, title, discount, overlay }) {
  const [active, setActive] = useState(0)
  const current = images[active] ?? images[0]

  return (
    <div className="space-y-3 md:sticky md:top-24">
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <img
          key={current}
          src={current}
          alt={images.length > 1 ? `${title}, image ${active + 1} of ${images.length}` : title}
          className="animate-fade-in size-full object-contain p-6 sm:p-10"
        />
        {discount !== undefined && discount >= 1 && (
          <span className="absolute top-4 left-4 rounded-full bg-rose-600 px-3 py-1 text-sm font-semibold text-white">
            -{Math.round(discount)}%
          </span>
        )}
        {overlay}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Product images">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              aria-pressed={i === active}
              className={`size-16 shrink-0 overflow-hidden rounded-xl border-2 bg-white p-1 transition sm:size-20 dark:bg-zinc-900 ${
                i === active
                  ? 'border-indigo-600 dark:border-indigo-400'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={src} alt="" loading="lazy" className="size-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
