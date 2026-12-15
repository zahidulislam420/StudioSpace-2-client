const bookingSteps = [
  {
    number: "01",
    title: "Find your space",
    description:
      "Browse independent studios by location, creative category, capacity, and amenities.",
  },
  {
    number: "02",
    title: "Check the details",
    description:
      "Review the space description, hourly rate, security deposit, and host information before you book.",
  },
  {
    number: "03",
    title: "Make something",
    description:
      "Choose a date and time that works for your project, then coordinate your visit with the studio host.",
  },
] as const;

export default function HowItWorksPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <header className="mx-auto mb-12 max-w-2xl text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          A simple way to get started
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          How it works
        </h1>
        <p className="mt-5 text-lg leading-7 text-base-content/70">
          Find a workspace that fits your idea, understand the details, and make
          time for the work.
        </p>
      </header>

      <ol className="grid auto-rows-fr gap-5 md:grid-cols-3">
        {bookingSteps.map(({ number, title, description }) => (
          <li
            className="card h-full border border-base-300 bg-base-200/60"
            key={number}
          >
            <div className="card-body">
              <span className="font-display text-sm font-semibold tracking-widest text-primary">
                {number}
              </span>
              <h2 className="font-display text-2xl font-semibold">{title}</h2>
              <p className="leading-7 text-base-content/70">{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
