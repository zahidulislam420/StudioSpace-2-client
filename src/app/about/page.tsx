export default function AboutPage() {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
      <header className="mb-10">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          About StudioSpace
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Good work needs room to happen.
        </h1>
      </header>

      <div className="space-y-6 text-lg leading-8 text-base-content/75">
        <p>
          StudioSpace brings independent creative workspaces and the people
          who need them together. From a photo studio to a rehearsal room, the
          right setting can help an idea become a finished project.
        </p>
        <p>
          We help guests discover spaces that suit their work and give studio
          hosts a clear place to share their facilities, amenities, and
          availability. Each listing is presented with practical details so
          both sides can plan with confidence.
        </p>
        <p>
          Our goal is to support a more connected creative community, one
          session and one independent studio at a time.
        </p>
      </div>
    </section>
  );
}
