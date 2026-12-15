import Link from "next/link";
import { STUDIO_CATEGORIES } from "@/lib/constants";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";

export function CategoryGrid() {
  return (
    <section className="bg-base-200/40 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <HomeSectionHeading
          description="Find a setting that fits the way you work, create, and collaborate."
          title="Browse by studio category"
        />
        <div className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {STUDIO_CATEGORIES.map(({ name, description, image, Icon }) => (
            <Link
              className="group relative flex h-80 overflow-hidden rounded-2xl border border-base-300 bg-base-200 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              href={`/studios?category=${encodeURIComponent(name)}`}
              key={name}
            >
              <img
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                src={image}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/5"
              />
              <div className="relative z-10 mt-auto flex w-full flex-col items-start p-5 text-white">
                <span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-content">
                  <Icon aria-hidden="true" size={22} />
                </span>
                <h3 className="font-display text-xl font-semibold">{name}</h3>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  {description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
