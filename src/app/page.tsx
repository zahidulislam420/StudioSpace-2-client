import { ToastTestButton } from "@/components/home/ToastTestButton";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function Home() {
  return (
    <section className="flex flex-1 items-center justify-center bg-base-100 px-6 py-16 text-base-content">
      <section className="flex w-full max-w-lg flex-col items-center gap-8 text-center">
        <div className="flex w-full justify-end">
          <ThemeToggle />
        </div>
        <div className="space-y-3">
          <h1 className="font-display text-5xl font-semibold tracking-tight">
            StudioSpace
          </h1>
          <p className="text-base-content/70">
            Find a space for your next creative session.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button className="btn btn-primary" type="button">
            Explore studios
          </button>
          <ToastTestButton />
        </div>
      </section>
    </section>
  );
}
