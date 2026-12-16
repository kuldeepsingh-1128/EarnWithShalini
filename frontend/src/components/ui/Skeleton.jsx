export function CardSkeletonGrid({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-cream-200 bg-white p-4 shadow-card"
        >
          <div className="aspect-[16/10] w-full animate-pulse rounded-xl bg-cream-100" />
          <div className="mt-4 h-4 w-24 animate-pulse rounded-full bg-cream-100" />
          <div className="mt-3 h-5 w-3/4 animate-pulse rounded bg-cream-100" />
          <div className="mt-2 h-4 w-full animate-pulse rounded bg-cream-100" />
          <div className="mt-4 flex items-center justify-between">
            <div className="h-4 w-20 animate-pulse rounded bg-cream-100" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-cream-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
