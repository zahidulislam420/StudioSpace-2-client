import { ProtectedPage } from "@/components/layout/ProtectedPage";

export default function MyListingsPage() {
  return (
    <ProtectedPage>
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          My studio listings
        </h1>
      </section>
    </ProtectedPage>
  );
}
