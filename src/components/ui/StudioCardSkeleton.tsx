export function StudioCardSkeleton() {
  return (
    <article
      aria-label="Loading studio"
      className="card h-full overflow-hidden border border-base-300 bg-base-200"
      role="status"
    >
      <div className="skeleton aspect-[4/3] w-full rounded-none" />
      <div className="card-body gap-4">
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-4 w-1/2" />
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="skeleton h-4 w-1/3" />
          <div className="skeleton h-9 w-24 rounded-lg" />
        </div>
      </div>
    </article>
  );
}
