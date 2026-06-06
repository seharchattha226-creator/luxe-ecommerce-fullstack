/** Shimmer loading skeleton */
export function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse bg-neutral-200 dark:bg-neutral-800 rounded-xl ${className}`}
    />
  )
}

/** Product card skeleton for grid loading states */
export function ProductCardSkeleton() {
  return (
    <div className="product-card-inner h-full">
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <div className="p-5 sm:p-6 space-y-3 border-t border-[#e0ddd6] dark:border-[#2a2a2a]">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-3 w-1/2" />
        <div className="flex justify-between pt-2">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-10 w-10 rounded-full" />
        </div>
      </div>
    </div>
  )
}

/** Grid of product skeletons */
export function ProductGridSkeleton({ count = 8 }) {
  return (
    <ul className="product-grid" role="list">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i} className="product-grid-item">
          <ProductCardSkeleton />
        </li>
      ))}
    </ul>
  )
}
