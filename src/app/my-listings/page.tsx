"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import {
  FiAlertCircle,
  FiMapPin,
  FiPlus,
  FiStar,
  FiTrash2,
} from "react-icons/fi";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { apiFetch } from "@/lib/api";
import type {
  StudioListing,
  StudioListingsResponse,
} from "@/types";

function getTitle(studio: StudioListing): string {
  return studio.title?.trim() || studio.name?.trim() || "Untitled studio";
}

function getImage(studio: StudioListing): string {
  return studio.image || studio.featuredImage || "";
}

function getLocation(studio: StudioListing): string {
  if (typeof studio.location === "string") {
    return studio.location;
  }

  return (
    [studio.location.city, studio.location.state].filter(Boolean).join(", ") ||
    studio.location.address ||
    "Location not listed"
  );
}

function formatRate(rate: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(rate);
}

function formatCreatedDate(value: string | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(date);
}

function ListingActions({ studio }: { studio: StudioListing }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        className="btn btn-ghost btn-sm"
        href={`/studios/${encodeURIComponent(studio._id)}`}
      >
        View
      </Link>
      <Link
        className="btn btn-outline btn-sm"
        href={`/studios/edit/${encodeURIComponent(studio._id)}`}
      >
        Update
      </Link>
    </div>
  );
}

function ListingSkeleton() {
  return (
    <div aria-label="Loading your studio listings" className="mt-8" role="status">
      <div className="hidden overflow-hidden rounded-2xl border border-base-300 md:block">
        <div className="skeleton h-12 rounded-none" />
        {Array.from({ length: 4 }, (_, index) => (
          <div
            className="flex items-center gap-5 border-t border-base-300 p-4"
            key={index}
          >
            <div className="skeleton h-14 w-20 shrink-0" />
            <div className="skeleton h-5 w-1/4" />
            <div className="skeleton h-5 w-1/6" />
            <div className="skeleton h-5 w-1/5" />
          </div>
        ))}
      </div>
      <div className="grid auto-rows-fr gap-4 md:hidden">
        {Array.from({ length: 3 }, (_, index) => (
          <article
            className="overflow-hidden rounded-2xl border border-base-300"
            key={index}
          >
            <div className="skeleton aspect-[16/9] rounded-none" />
            <div className="space-y-3 p-5">
              <div className="skeleton h-6 w-2/3" />
              <div className="skeleton h-4 w-1/2" />
              <div className="skeleton h-9 w-full" />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function MyListingsPage() {
  const router = useRouter();
  const [studios, setStudios] = useState<StudioListing[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [selectedStudio, setSelectedStudio] = useState<StudioListing | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setErrorMessage("");

    apiFetch<StudioListingsResponse>("my-studios", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.success || !Array.isArray(response.studios)) {
          throw new Error("The studio service returned an invalid listings response.");
        }
        setStudios(response.studios);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Unable to load studio listings.", error);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Your listings could not be loaded. Please try again.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [retryCount]);

  const closeDeleteModal = useCallback(() => {
    if (!deleting) setSelectedStudio(null);
  }, [deleting]);

  async function handleDelete() {
    if (!selectedStudio || deleting) return;

    setDeleting(true);
    try {
      const response = await apiFetch<{ success: boolean }>(
        `studios/${encodeURIComponent(selectedStudio._id)}`,
        { method: "DELETE", cache: "no-store" },
      );
      if (!response.success) {
        throw new Error("The studio could not be deleted.");
      }
      setStudios((current) =>
        current?.filter((studio) => studio._id !== selectedStudio._id) ?? [],
      );
      toast.success(`${getTitle(selectedStudio)} was deleted.`);
      setSelectedStudio(null);
      router.refresh();
    } catch (error) {
      console.error("Unable to delete studio listing.", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to delete this listing. Please try again.",
      );
    } finally {
      setDeleting(false);
    }
  }

  const listingCards = (studio: StudioListing) => (
    <article
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm"
      key={studio._id}
    >
      {getImage(studio) ? (
        <img
          alt={getTitle(studio)}
          className="aspect-[16/9] w-full bg-base-200 object-cover"
          loading="lazy"
          src={getImage(studio)}
        />
      ) : (
        <div
          aria-label="No studio image"
          className="aspect-[16/9] w-full bg-base-200"
          role="img"
        />
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="line-clamp-2 font-display text-lg font-semibold">
            {getTitle(studio)}
          </h2>
          <span className="badge badge-outline shrink-0 border-primary/50 text-primary">
            {studio.category}
          </span>
        </div>
        <p className="mt-3 flex items-center gap-2 text-sm text-base-content/70">
          <FiMapPin aria-hidden="true" className="shrink-0 text-primary" />
          <span className="truncate">{getLocation(studio)}</span>
        </p>
        <div className="mt-3 flex items-center justify-between gap-3 text-sm">
          <p>
            <strong>${formatRate(studio.hourlyRate)}</strong>
            <span className="text-base-content/65"> / hr</span>
          </p>
          <span className="flex items-center gap-1">
            <FiStar aria-hidden="true" className="fill-primary text-primary" />
            {studio.rating == null ? "New" : studio.rating.toFixed(1)}
          </span>
        </div>
        <p className="mt-2 text-xs text-base-content/60">
          Listed {formatCreatedDate(studio.createdAt)}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-base-300 pt-4">
          <ListingActions studio={studio} />
          <button
            aria-label={`Delete ${getTitle(studio)}`}
            className="btn btn-error btn-outline btn-sm"
            onClick={() => setSelectedStudio(studio)}
            type="button"
          >
            <FiTrash2 aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <ProtectedPage>
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Your creative spaces
            </p>
            <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              My studio listings
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-base-content/70">
              Manage the spaces you share with the StudioSpace community.
            </p>
          </div>
          <Link className="btn btn-primary shrink-0" href="/add-studio">
            <FiPlus aria-hidden="true" />
            Add Studio
          </Link>
        </header>

        {loading ? (
          <ListingSkeleton />
        ) : errorMessage ? (
          <div className="mt-8 rounded-2xl border border-base-300 bg-base-200/50 px-6 py-12 text-center">
            <FiAlertCircle
              aria-hidden="true"
              className="mx-auto mb-4 text-primary"
              size={36}
            />
            <h2 className="font-display text-2xl font-semibold">
              Your listings could not be loaded
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-base-content/70">
              {errorMessage}
            </p>
            <button
              className="btn btn-primary mt-5"
              onClick={() => setRetryCount((count) => count + 1)}
              type="button"
            >
              Try again
            </button>
          </div>
        ) : studios?.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-base-300 bg-base-200/50 px-6 py-14 text-center">
            <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary">
              <FiPlus aria-hidden="true" size={28} />
            </span>
            <h2 className="font-display text-2xl font-semibold">
              Your next listing starts here
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-base-content/70">
              Share a creative space and help someone bring their next idea to life.
            </p>
            <Link className="btn btn-primary mt-6" href="/add-studio">
              Add New Studio
            </Link>
          </div>
        ) : studios ? (
          <>
            <div className="mt-8 hidden overflow-hidden rounded-2xl border border-base-300 bg-base-100 md:block">
              <div className="overflow-x-auto">
                <table className="table table-zebra">
                  <thead>
                    <tr>
                      <th>Studio</th>
                      <th>Category</th>
                      <th>Rate</th>
                      <th>Location</th>
                      <th>Rating</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studios.map((studio) => (
                      <tr key={studio._id}>
                        <td>
                          <div className="flex min-w-48 items-center gap-3">
                            {getImage(studio) ? (
                              <img
                                alt=""
                                className="h-14 w-20 shrink-0 rounded-lg bg-base-200 object-cover"
                                loading="lazy"
                                src={getImage(studio)}
                              />
                            ) : (
                              <span className="h-14 w-20 shrink-0 rounded-lg bg-base-200" />
                            )}
                            <span className="line-clamp-2 font-semibold">
                              {getTitle(studio)}
                            </span>
                          </div>
                        </td>
                        <td>{studio.category}</td>
                        <td>${formatRate(studio.hourlyRate)} / hr</td>
                        <td className="max-w-48 truncate">{getLocation(studio)}</td>
                        <td>
                          <span className="flex items-center gap-1">
                            <FiStar
                              aria-hidden="true"
                              className="fill-primary text-primary"
                            />
                            {studio.rating == null ? "New" : studio.rating.toFixed(1)}
                          </span>
                        </td>
                        <td>{formatCreatedDate(studio.createdAt)}</td>
                        <td>
                          <div className="flex items-center gap-1">
                            <ListingActions studio={studio} />
                            <button
                              aria-label={`Delete ${getTitle(studio)}`}
                              className="btn btn-error btn-outline btn-sm"
                              onClick={() => setSelectedStudio(studio)}
                              type="button"
                            >
                              <FiTrash2 aria-hidden="true" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="mt-8 grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 md:hidden">
              {studios.map(listingCards)}
            </div>
          </>
        ) : null}
      </section>
      <ConfirmModal
        confirmLabel="Delete listing"
        danger
        loading={deleting}
        message={
          <>
            Are you sure you want to delete{" "}
            <strong>{selectedStudio ? getTitle(selectedStudio) : "this studio"}</strong>
            ? This action cannot be undone.
          </>
        }
        onClose={closeDeleteModal}
        onConfirm={() => void handleDelete()}
        open={selectedStudio !== null}
        title="Delete this studio listing?"
      />
    </ProtectedPage>
  );
}
