import Link from "next/link";
import {
  FiCheckCircle,
  FiHeadphones,
  FiShield,
  FiTool,
} from "react-icons/fi";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";

const assurances = [
  {
    title: "Liability protection",
    description:
      "Clear booking details help hosts and creators understand expectations before a session.",
    Icon: FiShield,
  },
  {
    title: "Verified profiles",
    description:
      "Know who you are working with through thoughtful, accountable member profiles.",
    Icon: FiCheckCircle,
  },
  {
    title: "Equipment safety",
    description:
      "Review studio rules and equipment notes in advance to plan a careful setup.",
    Icon: FiTool,
  },
  {
    title: "24/7 host support",
    description:
      "Get support when questions come up before, during, or after a booking.",
    Icon: FiHeadphones,
  },
] as const;

export function HostGuarantee() {
  return (
    <section className="bg-base-200/40 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <HomeSectionHeading
          description="Practical support and clear expectations help every creative session get off to a good start."
          title="Host with confidence. Create with support."
        />
        <div className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {assurances.map(({ title, description, Icon }) => (
            <article
              className="flex h-full flex-col rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm"
              key={title}
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/15 text-primary">
                <Icon aria-hidden="true" size={24} />
              </span>
              <h3 className="mt-5 font-display text-lg font-semibold">
                {title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-base-content/70">
                {description}
              </p>
            </article>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-2xl border border-base-300 bg-base-100 p-6 text-center sm:flex-row sm:px-8 sm:text-left">
          <div>
            <h3 className="font-display text-xl font-semibold">
              Have a space creators would love?
            </h3>
            <p className="mt-1 text-sm text-base-content/70">
              Share your studio with a community ready to make something.
            </p>
          </div>
          <Link className="btn btn-primary shrink-0" href="/add-studio">
            Host Your Space
          </Link>
        </div>
      </div>
    </section>
  );
}
