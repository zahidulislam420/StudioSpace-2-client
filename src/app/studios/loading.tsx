import { StudioCardSkeleton } from "@/components/ui/StudioCardSkeleton";

export default function StudiosLoading() {
  return (
    <section
      aria-label="Loading studios"
      className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
      role="status"
    >
      <div className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 12 }, (_, index) => (
          <StudioCardSkeleton key={index} />
        ))}
      </div>
    </section>
  );
}
