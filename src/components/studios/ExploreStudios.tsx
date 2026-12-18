"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-hot-toast";
import { FiAlertCircle, FiSearch } from "react-icons/fi";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { StudioCard } from "@/components/studios/StudioCard";
import { StudioCardSkeleton } from "@/components/ui/StudioCardSkeleton";
import { apiFetch } from "@/lib/api";
import { issueAuthToken } from "@/lib/auth-token";
import { STUDIO_CATEGORIES } from "@/lib/constants";
import type { StudiosResponse } from "@/types";

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Top Rated" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
] as const;

type StudioSort = (typeof SORT_OPTIONS)[number]["value"];

function isStudioSort(value: string | null): value is StudioSort {
  return SORT_OPTIONS.some((option) => option.value === value);
}

function getPriceParam(value: string | null): string {
  if (!value) {
    return "";
  }

  const parsedValue = Number(value);
  return Number.isFinite(parsedValue) && parsedValue >= 0 ? value : "";
}

function getPageNumber(value: string | null): number {
  const parsedValue = Number(value);
  return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : 1;
}

function getPageNumbers(currentPage: number, totalPages: number): number[] {
  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

export function ExploreStudiosFallback() {
  return (
    <section
      aria-label="Loading studios"
      className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
      role="status"
    >
      <div className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: PAGE_SIZE }, (_, index) => (
          <StudioCardSkeleton key={index} />
        ))}
      </div>
    </section>
  );
}

export function ExploreStudios() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: userLoading } = useCurrentUser();
  const userId = user?.id;
  const queryString = searchParams.toString();
  const searchFromUrl = searchParams.get("search") ?? "";
  const rawCategory = searchParams.get("category") ?? "";
  const category = STUDIO_CATEGORIES.some(({ name }) => name === rawCategory)
    ? rawCategory
    : "";
  const minPrice = getPriceParam(searchParams.get("minPrice"));
  const maxPrice = getPriceParam(searchParams.get("maxPrice"));
  const sortParam = searchParams.get("sort");
  const sort: StudioSort = isStudioSort(sortParam) ? sortParam : "newest";
  const page = getPageNumber(searchParams.get("page"));
  const [search, setSearch] = useState(searchFromUrl);
  const [response, setResponse] = useState<StudiosResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    setSearch(searchFromUrl);
  }, [searchFromUrl]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const params = new URLSearchParams(queryString);
      const trimmedSearch = search.trim();
      const currentSearch = params.get("search") ?? "";

      if (trimmedSearch === currentSearch) {
        return;
      }

      if (trimmedSearch) {
        params.set("search", trimmedSearch);
      } else {
        params.delete("search");
      }

      params.set("page", "1");
      const nextQuery = params.toString();
      router.replace(nextQuery ? `/studios?${nextQuery}` : "/studios", {
        scroll: false,
      });
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [queryString, router, search]);

  const apiParams = new URLSearchParams({
    limit: String(PAGE_SIZE),
    page: String(page),
    sort,
  });
  if (category) {
    apiParams.set("category", category);
  }
  if (searchFromUrl.trim()) {
    apiParams.set("search", searchFromUrl.trim());
  }
  if (minPrice) {
    apiParams.set("minPrice", minPrice);
  }
  if (maxPrice) {
    apiParams.set("maxPrice", maxPrice);
  }
  const apiQuery = apiParams.toString();

  useEffect(() => {
    if (userLoading) return;

    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    setResponse(null);

    async function loadStudios() {
      try {
        if (userId) {
          await issueAuthToken();
        }
        if (controller.signal.aborted) return;

        const result = await apiFetch<StudiosResponse>(`studios?${apiQuery}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        setResponse(result);
      } catch (error: unknown) {
        if (controller.signal.aborted) return;
        console.error("Unable to load studios.", error);
        setFailed(true);
        toast.error("We couldn't load studios. Please try again.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadStudios();

    return () => controller.abort();
  }, [apiQuery, retryCount, userId, userLoading]);

  function updateFilter(name: string, value: string) {
    const params = new URLSearchParams(queryString);
    if (value) {
      params.set(name, value);
    } else {
      params.delete(name);
    }

    if (name !== "page") {
      params.set("page", "1");
    }
    const nextQuery = params.toString();
    router.replace(nextQuery ? `/studios?${nextQuery}` : "/studios", {
      scroll: false,
    });
  }

  function clearFilters() {
    setSearch("");
    router.replace("/studios", { scroll: false });
  }

  const totalPages = Math.max(
    1,
    Math.ceil((response?.total ?? 0) / PAGE_SIZE),
  );

  useEffect(() => {
    if (!response || page <= totalPages) {
      return;
    }

    const params = new URLSearchParams(queryString);
    params.set("page", String(totalPages));
    router.replace(`/studios?${params.toString()}`, { scroll: false });
  }, [page, queryString, response, router, totalPages]);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="mb-8">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
          Find your creative space
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Explore studios
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-base-content/70">
          Discover inspiring studios for your next shoot, recording session, or
          creative project.
        </p>
      </header>

      <div className="mb-8 rounded-2xl border border-base-300 bg-base-200/50 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <label className="form-control lg:col-span-2">
            <span className="label-text mb-2 font-medium">Search studios</span>
            <span className="input input-bordered flex items-center gap-2">
              <FiSearch aria-hidden="true" className="shrink-0 text-base-content/60" />
              <input
                aria-label="Search studios"
                className="min-w-0 grow bg-transparent outline-none"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Name, location, or keyword"
                type="search"
                value={search}
              />
            </span>
          </label>

          <label className="form-control">
            <span className="label-text mb-2 font-medium">Category</span>
            <select
              className="select select-bordered w-full"
              onChange={(event) => updateFilter("category", event.target.value)}
              value={category}
            >
              <option value="">All categories</option>
              {STUDIO_CATEGORIES.map(({ name }) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label className="form-control">
            <span className="label-text mb-2 font-medium">Min price / hr</span>
            <input
              className="input input-bordered w-full"
              min="0"
              onChange={(event) => updateFilter("minPrice", event.target.value)}
              placeholder="Any"
              type="number"
              value={minPrice}
            />
          </label>

          <label className="form-control">
            <span className="label-text mb-2 font-medium">Max price / hr</span>
            <input
              className="input input-bordered w-full"
              min="0"
              onChange={(event) => updateFilter("maxPrice", event.target.value)}
              placeholder="Any"
              type="number"
              value={maxPrice}
            />
          </label>

          <label className="form-control">
            <span className="label-text mb-2 font-medium">Sort by</span>
            <select
              className="select select-bordered w-full"
              onChange={(event) => updateFilter("sort", event.target.value)}
              value={sort}
            >
              {SORT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            className="btn btn-ghost btn-sm"
            onClick={clearFilters}
            type="button"
          >
            Clear filters
          </button>
        </div>
      </div>

      {loading ? (
        <div
          aria-label="Loading studios"
          className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          role="status"
        >
          {Array.from({ length: PAGE_SIZE }, (_, index) => (
            <StudioCardSkeleton key={index} />
          ))}
        </div>
      ) : failed ? (
        <div className="rounded-2xl border border-base-300 bg-base-200/50 px-6 py-12 text-center">
          <FiAlertCircle
            aria-hidden="true"
            className="mx-auto mb-4 text-primary"
            size={34}
          />
          <h2 className="font-display text-2xl font-semibold">
            Studios are taking a short break
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-base-content/70">
            We couldn&apos;t load the studio collection just now. Please try
            again.
          </p>
          <button
            className="btn btn-primary mt-5"
            onClick={() => setRetryCount((count) => count + 1)}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : response && response.studios.length === 0 ? (
        <div className="rounded-2xl border border-base-300 bg-base-200/50 px-6 py-12 text-center">
          <FiSearch
            aria-hidden="true"
            className="mx-auto mb-4 text-primary"
            size={34}
          />
          <h2 className="font-display text-2xl font-semibold">
            No studios found
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-base-content/70">
            Try adjusting your search or filters, or share your own creative
            space with the community.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              className="btn btn-outline"
              onClick={clearFilters}
              type="button"
            >
              Clear filters
            </button>
            <Link className="btn btn-primary" href="/add-studio">
              Host Your Space
            </Link>
          </div>
        </div>
      ) : response ? (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-sm text-base-content/70">
              Showing {response.studios.length} of {response.total} studios
            </p>
            {totalPages > 1 && (
              <p className="text-sm text-base-content/60">
                Page {page} of {totalPages}
              </p>
            )}
          </div>

          <div className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {response.studios.map((studio) => (
              <StudioCard key={studio._id} studio={studio} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Studio results pages"
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              <button
                aria-label="Previous page"
                className="btn btn-ghost btn-sm"
                disabled={page <= 1}
                onClick={() => updateFilter("page", String(page - 1))}
                type="button"
              >
                Previous
              </button>
              {getPageNumbers(page, totalPages).map((pageNumber) => (
                <button
                  aria-current={pageNumber === page ? "page" : undefined}
                  aria-label={`Page ${pageNumber}`}
                  className={`btn btn-sm ${pageNumber === page ? "btn-primary" : "btn-ghost"}`}
                  key={pageNumber}
                  onClick={() => updateFilter("page", String(pageNumber))}
                  type="button"
                >
                  {pageNumber}
                </button>
              ))}
              <button
                aria-label="Next page"
                className="btn btn-ghost btn-sm"
                disabled={page >= totalPages}
                onClick={() => updateFilter("page", String(page + 1))}
                type="button"
              >
                Next
              </button>
            </nav>
          )}
        </>
      ) : null}
    </section>
  );
}
