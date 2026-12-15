import {
  FiCalendar,
  FiCheckCircle,
  FiCompass,
  FiFilm,
} from "react-icons/fi";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";

const steps = [
  {
    title: "Discover Spaces",
    description: "Compare local studios by style, location, and the details you need.",
    Icon: FiCompass,
  },
  {
    title: "Select Shoot Hours",
    description: "Choose a date and the booking window that works for your crew.",
    Icon: FiCalendar,
  },
  {
    title: "Book Instantly",
    description: "Review the listing details and confirm your reservation online.",
    Icon: FiCheckCircle,
  },
  {
    title: "Create & Produce",
    description: "Arrive ready to make, record, photograph, or bring your project to life.",
    Icon: FiFilm,
  },
] as const;

export function HowItWorks() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <HomeSectionHeading
          description="A clear path from finding your space to getting your work made."
          title="How booking works"
        />
        <ol className="grid auto-rows-fr grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ title, description, Icon }, index) => (
            <li
              className="relative flex h-full flex-col items-center rounded-2xl border border-base-300 bg-base-100 p-6 text-center shadow-sm"
              key={title}
            >
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-[calc(50%+2.75rem)] top-11 hidden h-px w-[calc(100%-5.5rem)] bg-base-300 lg:block"
                />
              )}
              <span className="relative z-10 grid h-20 w-20 place-items-center rounded-full border border-primary/30 bg-base-200 text-primary">
                <Icon aria-hidden="true" size={30} />
              </span>
              <span className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-primary">
                Step {index + 1}
              </span>
              <h3 className="mt-2 font-display text-xl font-semibold">
                {title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-base-content/70">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
