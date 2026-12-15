import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <svg
        aria-labelledby="studio-404-title studio-404-description"
        className="mb-8 h-auto w-full max-w-md text-base-content"
        fill="none"
        role="img"
        viewBox="0 0 480 300"
        xmlns="http://www.w3.org/2000/svg"
      >
        <title id="studio-404-title">A quiet studio with a camera</title>
        <desc id="studio-404-description">
          A camera sits beneath a spotlight in an empty creative studio.
        </desc>
        <path
          d="M66 248H414"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity=".25"
          strokeWidth="3"
        />
        <path d="M240 34 137 218h206L240 34Z" fill="var(--color-primary)" fillOpacity=".12" />
        <path
          d="M240 35v24m-20-15 7 20m-27-7 14 16m-28 1 19 10"
          stroke="var(--color-primary)"
          strokeLinecap="round"
          strokeWidth="4"
        />
        <path
          d="M171 177h139a15 15 0 0 1 15 15v39H156v-39a15 15 0 0 1 15-15Z"
          fill="var(--color-base-200)"
          stroke="currentColor"
          strokeOpacity=".7"
          strokeWidth="3"
        />
        <path
          d="m190 177 12-18h48l13 18"
          fill="var(--color-base-200)"
          stroke="currentColor"
          strokeOpacity=".7"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <circle
          cx="240"
          cy="207"
          r="25"
          fill="var(--color-base-100)"
          stroke="var(--color-primary)"
          strokeWidth="5"
        />
        <circle cx="240" cy="207" r="13" fill="var(--color-primary)" fillOpacity=".7" />
        <circle cx="298" cy="190" r="4" fill="var(--color-primary)" />
        <path
          d="M152 239h176m-135 16h94"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity=".25"
          strokeWidth="3"
        />
      </svg>
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
        404 — Off set
      </p>
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        This space is between sessions.
      </h1>
      <p className="mt-4 max-w-md leading-7 text-base-content/70">
        We couldn&apos;t find that page. Let&apos;s get you back to the studio
        directory.
      </p>
      <Link className="btn btn-primary mt-7" href="/">
        Return to Home
      </Link>
    </section>
  );
}
