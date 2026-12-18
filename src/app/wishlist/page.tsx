"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiAlertCircle, FiHeart } from "react-icons/fi";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { StudioCard } from "@/components/studios/StudioCard";
import { StudioCardSkeleton } from "@/components/ui/StudioCardSkeleton";
import { useWishlist } from "@/hooks/useWishlist";
import { apiFetch } from "@/lib/api";
import type { Studio } from "@/types";

interface WishlistResponse {
  studios: Studio[];
}

function WishlistContent() {
  const wishlist = useWishlist();
  const [studios, setStudios] = useState<Studio[] | null>(null);
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStudios(null);
    setErrorMessage("");

    apiFetch<WishlistResponse>("wishlist", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((response) => {
        if (!Array.isArray(response.studios)) {
          throw new Error("The wishlist service returned an invalid response.");
        }
        setStudios(response.studios);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Unable to load your wishlist.", error);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Your saved studios could not be loaded. Please try again.",
        );
      });

    return () => controller.abort();
  }, [retryCount]);

  const visibleStudios =
    studios?.filter((studio) => !removedIds.has(studio._id)) ?? [];

  return (
    <section className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
          Your saved spaces
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Saved studios
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-base-content/70">
          Keep the creative spaces you love close by for your next project.
        </p>
      </header>

      {(studios === null || wishlist.loading) && !errorMessage ? (
        <div aria-label="Loading saved studios" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status">
          {Array.from({ length: 6 }, (_, index) => (
            <StudioCardSkeleton key={index} />
          ))}
        </div>
      ) : errorMessage ? (
        <div className="rounded-2xl border border-base-300 bg-base-200/50 px-6 py-12 text-center">
          <FiAlertCircle aria-hidden="true" className="mx-auto mb-4 text-primary" size={36} />
          <h2 className="font-display text-2xl font-semibold">
            Your saved studios could not be loaded
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-base-content/70">{errorMessage}</p>
          <button
            className="btn btn-primary mt-5"
            onClick={() => setRetryCount((count) => count + 1)}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : visibleStudios.length === 0 ? (
        <div className="rounded-2xl border border-base-300 bg-base-200/50 px-6 py-14 text-center">
          <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary">
            <FiHeart aria-hidden="true" size={28} />
          </span>
          <h2 className="font-display text-2xl font-semibold">Your wishlist is ready</h2>
          <p className="mx-auto mt-2 max-w-lg text-base-content/70">
            Save studios you love and they will be waiting here when you need them.
          </p>
          <Link className="btn btn-primary mt-6" href="/studios">
            Explore Studios
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleStudios.map((studio) => {
            return (
              <StudioCard
                key={studio._id}
                onSavedChange={(saved) => {
                  if (!saved) {
                    setRemovedIds((current) => new Set(current).add(studio._id));
                  }
                }}
                studio={studio}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function WishlistPage() {
  return (
    <ProtectedPage>
      <WishlistContent />
    </ProtectedPage>
  );
}
