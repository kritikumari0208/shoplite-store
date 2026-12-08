const pulse = 'animate-pulse rounded bg-zinc-200 dark:bg-zinc-800'

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="aspect-square animate-pulse bg-zinc-100 dark:bg-zinc-800/60" />
      <div className="space-y-2.5 p-3 sm:p-4">
        <div className={`${pulse} h-2.5 w-1/3`} />
        <div className={`${pulse} h-3.5 w-full`} />
        <div className={`${pulse} h-3.5 w-2/3`} />
        <div className={`${pulse} h-3 w-1/2`} />
        <div className={`${pulse} h-5 w-1/3`} />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 12 }) {
  return (
    <div
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4"
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function ProductDetailSkeleton() {
  return (
    <div className="grid gap-8 md:grid-cols-2 lg:gap-12" aria-hidden="true">
      <div className="space-y-3">
        <div className="aspect-square animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className={`${pulse} size-16 rounded-xl`} />
          ))}
        </div>
      </div>
      <div className="space-y-4">
        <div className={`${pulse} h-3 w-24`} />
        <div className={`${pulse} h-8 w-3/4`} />
        <div className={`${pulse} h-4 w-40`} />
        <div className={`${pulse} h-10 w-48`} />
        <div className="space-y-2 pt-4">
          <div className={`${pulse} h-3.5 w-full`} />
          <div className={`${pulse} h-3.5 w-full`} />
          <div className={`${pulse} h-3.5 w-2/3`} />
        </div>
      </div>
    </div>
  )
}

export function LineSkeleton({ lines = 6 }) {
  return (
    <div className="space-y-2.5" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className={`${pulse} h-4`} style={{ width: `${60 + ((i * 17) % 35)}%` }} />
      ))}
    </div>
  )
}
