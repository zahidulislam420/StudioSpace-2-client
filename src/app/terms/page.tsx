export default function TermsPage() {
  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
      <header className="mb-10">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          StudioSpace policies
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Marketplace terms
        </h1>
        <p className="mt-4 text-base-content/65">
          These guidelines help guests and hosts use StudioSpace responsibly.
        </p>
      </header>

      <div className="space-y-8 leading-7 text-base-content/75">
        <section>
          <h2 className="mb-2 font-display text-xl font-semibold text-base-content">
            Using the marketplace
          </h2>
          <p>
            Keep your account and listing information accurate. Use StudioSpace
            to arrange legitimate creative bookings, and communicate with other
            members respectfully.
          </p>
        </section>
        <section>
          <h2 className="mb-2 font-display text-xl font-semibold text-base-content">
            Host and guest responsibilities
          </h2>
          <p>
            Hosts are responsible for describing their spaces, amenities,
            rates, deposits, and house rules clearly. Guests should review
            listing details, arrive at the agreed time, and leave the space in
            the condition arranged with the host.
          </p>
        </section>
        <section>
          <h2 className="mb-2 font-display text-xl font-semibold text-base-content">
            Bookings and changes
          </h2>
          <p>
            Confirm the booking details and any cancellation or deposit
            arrangements with the host before a session. StudioSpace listings
            connect guests with independent hosts; a listing does not make
            StudioSpace the owner or operator of that venue.
          </p>
        </section>
        <section>
          <h2 className="mb-2 font-display text-xl font-semibold text-base-content">
            Safe and respectful conduct
          </h2>
          <p>
            Do not misuse the service, misrepresent a space, or interfere with
            another member&apos;s booking. We may restrict access when activity
            threatens the safety or reliability of the marketplace.
          </p>
        </section>
      </div>
    </article>
  );
}
