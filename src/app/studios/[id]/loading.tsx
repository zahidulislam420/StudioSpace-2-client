export default function StudioDetailsLoading() {
  return (
    <section
      aria-label="Loading studio details"
      className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
      role="status"
    >
      <div className="skeleton aspect-[16/9] w-full rounded-2xl" />
      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        <div className="space-y-5">
          <div className="skeleton h-6 w-40" />
          <div className="skeleton h-11 w-3/4" />
          <div className="skeleton h-5 w-48" />
          <div className="mt-8 space-y-3">
            <div className="skeleton h-7 w-36" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-11/12" />
            <div className="skeleton h-4 w-4/5" />
          </div>
          <div className="skeleton h-36 w-full rounded-2xl" />
          <div className="skeleton h-28 w-full rounded-2xl" />
          <div className="skeleton h-44 w-full rounded-2xl" />
        </div>
        <div className="skeleton h-72 w-full rounded-2xl" />
      </div>
    </section>
  );
}
