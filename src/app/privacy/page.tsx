export default function PrivacyPage() {
  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
      <header className="mb-10">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          StudioSpace policies
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Privacy notice
        </h1>
        <p className="mt-4 text-base-content/65">
          This notice explains how StudioSpace handles information when you use
          the marketplace.
        </p>
      </header>

      <div className="space-y-8 leading-7 text-base-content/75">
        <section>
          <h2 className="mb-2 font-display text-xl font-semibold text-base-content">
            Information you provide
          </h2>
          <p>
            When you create an account, publish a studio listing, or contact a
            host, you may provide details such as your name, email address,
            profile image, studio information, and booking requests.
          </p>
        </section>
        <section>
          <h2 className="mb-2 font-display text-xl font-semibold text-base-content">
            How information is used
          </h2>
          <p>
            Information is used to operate the marketplace, help guests and
            hosts coordinate bookings, respond to support requests, and
            maintain the security of the service. We do not sell personal
            information.
          </p>
        </section>
        <section>
          <h2 className="mb-2 font-display text-xl font-semibold text-base-content">
            Your choices and questions
          </h2>
          <p>
            You can review or update account details associated with your
            profile. Contact the StudioSpace team if you have a privacy
            question or want to ask about your information.
          </p>
        </section>
        <p className="border-t border-base-300 pt-5 text-sm text-base-content/60">
          This notice describes the current marketplace experience and may be
          updated as StudioSpace develops.
        </p>
      </div>
    </article>
  );
}
