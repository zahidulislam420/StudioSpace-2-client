"use client";

import { useEffect, useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { FiAlertCircle, FiCalendar, FiClock } from "react-icons/fi";
import { InvoiceDownloadButton } from "@/components/bookings/InvoiceDownloadButton";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { apiFetch } from "@/lib/api";
import type { Booking, BookingStatus } from "@/types";

interface MyBookingsResponse {
  bookings: Booking[];
}

type BookingFilter = "All" | BookingStatus;

const filters: BookingFilter[] = [
  "All",
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
];

const statusClassNames: Record<BookingStatus, string> = {
  Pending: "badge-warning",
  Confirmed: "badge-success",
  Completed: "badge-info",
  Cancelled: "badge-error",
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount);
}

function formatBookingDate(value: string): string {
  const parsed = parseISO(value);
  return isValid(parsed) ? format(parsed, "EEEE, MMMM d, yyyy") : value;
}

function BookingSkeletons() {
  return (
    <div aria-label="Loading your bookings" className="mt-8 grid gap-4" role="status">
      {Array.from({ length: 3 }, (_, index) => (
        <div
          className="flex flex-col gap-4 rounded-2xl border border-base-300 p-4 sm:flex-row"
          key={index}
        >
          <div className="skeleton aspect-[16/10] w-full shrink-0 rounded-xl sm:h-32 sm:w-48" />
          <div className="flex-1 space-y-3 py-1">
            <div className="skeleton h-6 w-2/3" />
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-9 w-36" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [filter, setFilter] = useState<BookingFilter>("All");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setErrorMessage("");

    apiFetch<MyBookingsResponse>("my-bookings", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((response) => {
        if (!Array.isArray(response.bookings)) {
          throw new Error("The booking service returned an invalid response.");
        }
        setBookings(response.bookings);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Unable to load your bookings.", error);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Your bookings could not be loaded. Please try again.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [retryCount]);

  async function cancelBooking() {
    if (!selectedBooking || cancelling) return;
    setCancelling(true);

    try {
      const response = await apiFetch<{ success?: boolean }>(
        `bookings/${encodeURIComponent(selectedBooking._id)}/cancel`,
        { method: "PATCH", cache: "no-store" },
      );
      if (response.success === false) {
        throw new Error("This booking could not be cancelled.");
      }

      setBookings((current) =>
        current?.map((booking) =>
          booking._id === selectedBooking._id
            ? { ...booking, status: "Cancelled" }
            : booking,
        ) ?? [],
      );
      toast.success("Your booking has been cancelled.");
      setSelectedBooking(null);
    } catch (error) {
      console.error("Unable to cancel booking.", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to cancel this booking. Please try again.",
      );
    } finally {
      setCancelling(false);
    }
  }

  const visibleBookings =
    bookings?.filter((booking) => filter === "All" || booking.status === filter) ?? [];

  return (
    <ProtectedPage>
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Your creative sessions
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            My bookings
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-base-content/70">
            Review upcoming studio sessions and keep track of your booking requests.
          </p>
        </header>

        {loading ? (
          <BookingSkeletons />
        ) : errorMessage ? (
          <div className="rounded-2xl border border-base-300 bg-base-200/50 px-6 py-12 text-center">
            <FiAlertCircle aria-hidden="true" className="mx-auto mb-4 text-primary" size={36} />
            <h2 className="font-display text-2xl font-semibold">
              Your bookings could not be loaded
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
        ) : bookings?.length === 0 ? (
          <div className="rounded-2xl border border-base-300 bg-base-200/50 px-6 py-14 text-center">
            <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary">
              <FiCalendar aria-hidden="true" size={28} />
            </span>
            <h2 className="font-display text-2xl font-semibold">Your next session starts here</h2>
            <p className="mx-auto mt-2 max-w-lg text-base-content/70">
              Explore creative spaces and send a booking request for your next project.
            </p>
            <Link className="btn btn-primary mt-6" href="/studios">
              Explore Studios
            </Link>
          </div>
        ) : bookings ? (
          <>
            <div aria-label="Filter bookings" className="mb-6 flex flex-wrap gap-2" role="group">
              {filters.map((bookingFilter) => (
                <button
                  aria-pressed={filter === bookingFilter}
                  className={`btn btn-sm ${
                    filter === bookingFilter ? "btn-primary" : "btn-ghost"
                  }`}
                  key={bookingFilter}
                  onClick={() => setFilter(bookingFilter)}
                  type="button"
                >
                  {bookingFilter}
                </button>
              ))}
            </div>

            {visibleBookings.length > 0 ? (
              <div className="grid gap-4">
                {visibleBookings.map((booking) => (
                  <article
                    className="flex flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm sm:flex-row"
                    key={booking._id}
                  >
                    {booking.studioImage ? (
                      <img
                        alt=""
                        className="aspect-[16/10] w-full bg-base-200 object-cover sm:aspect-auto sm:h-44 sm:w-60"
                        loading="lazy"
                        src={booking.studioImage}
                      />
                    ) : (
                      <div className="aspect-[16/10] w-full bg-base-200 sm:h-44 sm:w-60" />
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h2 className="font-display text-xl font-semibold">
                            <Link
                              className="transition-colors hover:text-primary"
                              href={`/studios/${encodeURIComponent(booking.studioId)}`}
                            >
                              {booking.studioTitle}
                            </Link>
                          </h2>
                          <span className={`badge ${statusClassNames[booking.status]}`}>
                            {booking.status}
                          </span>
                        </div>
                        <p className="mt-3 flex items-center gap-2 text-sm text-base-content/70">
                          <FiCalendar aria-hidden="true" className="shrink-0 text-primary" />
                          {formatBookingDate(booking.date)}
                        </p>
                        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-base-content/70">
                          <FiClock aria-hidden="true" className="shrink-0 text-primary" />
                          <span>
                            {booking.startTime}–{booking.endTime}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{booking.hours} hours</span>
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                        <p className="text-lg font-semibold">${formatCurrency(booking.totalPrice)}</p>
                        <InvoiceDownloadButton booking={booking} />
                        {booking.status === "Pending" && (
                          <button
                            className="btn btn-error btn-outline btn-sm"
                            onClick={() => setSelectedBooking(booking)}
                            type="button"
                          >
                            Cancel Booking
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-base-300 bg-base-200/40 px-5 py-8 text-center text-base-content/70">
                No {filter.toLowerCase()} bookings found.
              </p>
            )}
          </>
        ) : null}
      </section>

      <ConfirmModal
        confirmLabel="Cancel booking"
        danger
        loading={cancelling}
        message={
          <>
            Are you sure you want to cancel your booking for{" "}
            <strong>{selectedBooking?.studioTitle ?? "this studio"}</strong>?
          </>
        }
        onClose={() => {
          if (!cancelling) setSelectedBooking(null);
        }}
        onConfirm={() => void cancelBooking()}
        open={selectedBooking !== null}
        title="Cancel this booking?"
      />
    </ProtectedPage>
  );
}
