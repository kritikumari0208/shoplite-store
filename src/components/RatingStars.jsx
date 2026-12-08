const STAR_PATH =
  'M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.5l-5.87 3.08 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z'

/** Five stars that can be partly filled (4.3 shows 4 full stars and a 30% star). */
export function RatingStars({ rating, size = 'sm', showValue = true, count }) {
  const clamped = Math.max(0, Math.min(5, rating))
  const starSize = size === 'sm' ? 'size-3.5' : 'size-5'

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex" role="img" aria-label={`Rated ${clamped.toFixed(1)} out of 5`}>
        {Array.from({ length: 5 }, (_, i) => {
          const fill = Math.max(0, Math.min(1, clamped - i)) * 100
          return (
            <span key={i} className={`relative ${starSize}`}>
              <svg
                viewBox="0 0 24 24"
                className="absolute inset-0 size-full fill-zinc-200 dark:fill-zinc-700"
              >
                <path d={STAR_PATH} />
              </svg>
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill}%` }}>
                <svg viewBox="0 0 24 24" className={`${starSize} fill-amber-400`}>
                  <path d={STAR_PATH} />
                </svg>
              </span>
            </span>
          )
        })}
      </div>
      {showValue && (
        <span
          className={`font-medium text-zinc-600 dark:text-zinc-400 ${size === 'sm' ? 'text-xs' : 'text-sm'}`}
          aria-hidden="true"
        >
          {clamped.toFixed(1)}
          {count !== undefined && (
            <span className="font-normal text-zinc-400 dark:text-zinc-500"> ({count})</span>
          )}
        </span>
      )}
    </div>
  )
}
