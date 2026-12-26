type SkeletonProps = {
  className?: string
}

/** Bloc de chargement (DESIGN.md §5.3). */
export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div aria-hidden="true" className={`animate-pulse rounded bg-gray-100 ${className}`.trim()} />
  )
}
