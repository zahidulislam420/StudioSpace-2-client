"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiAlertCircle, FiSearch } from "react-icons/fi";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { issueAuthToken } from "@/lib/auth-token";
import { ApiError, apiFetch } from "@/lib/api";
import { StudioCardSkeleton } from "@/components/ui/StudioCardSkeleton";
import { StudioCard } from "@/components/studios/StudioCard";
import type { Studio, StudioLocation, StudiosResponse } from "@/types";

interface FeaturedStudiosProps {
  studios: Studio[];
}

function isStudioLocation(value: unknown): value is StudioLocation {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const location = value as Record<string, unknown>;
  return (
    typeof location.address === "string" &&
    typeof location.city === "string" &&
    typeof location.state === "string"
  );
}

function isStudio(value: unknown): value is Studio {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const studio = value as Record<string, unknown>;
  return (
    typeof studio._id === "string" &&
    (typeof studio.name === "string" || typeof studio.title === "string") &&
    typeof studio.category === "string" &&
    typeof studio.hourlyRate === "number" &&
    (typeof studio.featuredImage === "string" ||
      typeof studio.image === "string") &&
    (typeof studio.location === "string" ||
      isStudioLocation(studio.location)) &&
    (studio.rating == null || typeof studio.rating === "number")
  );
}

function isStudiosResponse(payload: unknown): payload is StudiosResponse {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return false;
  }

  const response = payload as Record<string, unknown>;
  return (
    typeof response.success === "boolean" &&
    typeof response.total === "number" &&
    typeof response.page === "number" &&
    Array.isArray(response.studios) &&
    response.studios.every(isStudio)
  );
}

function StudioGrid({ studios }: FeaturedStudiosProps) {
  return (
    <div className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {studios.map((studio) => (
        <StudioCard key={studio._id} studio={studio} />
      ))}
    </div>
  );
}

function FeaturedStudiosFallback() {
  return (
    <div
      aria-label="Loading featured studios"
      className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
      role="status"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <StudioCardSkeleton key={index} />
      ))}
    </div>
  );
}

function FeaturedStudiosMessage({
  failed,
  onRetry,
}: {
  failed: boolean;
  onRetry?: () => void;
}) {
  const Icon = failed ? FiAlertCircle : FiSearch;

  return (
    <div className="rounded-2xl border border-base-300 bg-base-200/50 px-6 py-12 text-center">
      <Icon aria-hidden="true" className="mx-auto mb-4 text-primary" size={32} />
      <h3 className="font-display text-xl font-semibold">
        {failed ? "Studios are taking a short break" : "New spaces are on the way"}
      </h3>
      <p className="mx-auto mt-2 max-w-lg text-base-content/70">
        {failed
          ? "We couldn't load the featured spaces just now. Please try again or explore the full collection."
          : "There are no featured studios to show at the moment. Explore all spaces to find the right fit."}
      </p>
      {failed ? (
        <button
          className="btn btn-primary mt-5"
          onClick={onRetry}
          type="button"
        >
          Try again
        </button>
      ) : (
        <Link className="btn btn-primary mt-5" href="/studios">
          Browse all studios
        </Link>
      )}
    </div>
  );
}

export function FeaturedStudios() {
  const { user, loading: userLoading } = useCurrentUser();
  const userId = user?.id;
  const [studios, setStudios] = useState<Studio[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (userLoading) return;

    const controller = new AbortController();
    setStudios(null);
    setFailed(false);

    async function loadFeaturedStudios() {
      try {
        if (userId) {
          await issueAuthToken();
        }
        if (controller.signal.aborted) return;

        const payload = await apiFetch<unknown>(
          "studios?limit=6&sort=rating",
          { cache: "no-store", signal: controller.signal },
          { redirectOnUnauthorized: false },
        );
        if (!isStudiosResponse(payload)) {
          throw new Error("The featured studios service returned an invalid response.");
        }
        setStudios(payload.studios.slice(0, 6));
      } catch (error) {
        if (controller.signal.aborted) return;
        if (!(error instanceof ApiError && error.status === 401)) {
          console.error("Unable to load featured studios.", error);
        }
        setFailed(true);
      }
    }

    void loadFeaturedStudios();

    return () => controller.abort();
  }, [retryCount, userId, userLoading]);

  if (failed) {
    return (
      <FeaturedStudiosMessage
        failed
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    );
  }

  if (studios === null) {
    return <FeaturedStudiosFallback />;
  }

  return studios.length > 0 ? (
    <StudioGrid studios={studios} />
  ) : (
    <FeaturedStudiosMessage failed={false} />
  );
}

export { FeaturedStudiosFallback };
