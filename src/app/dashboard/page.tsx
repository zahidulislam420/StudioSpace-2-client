"use client";

import { useEffect, useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import Link from "next/link";
import { toast } from "react-hot-toast";
import {
  FiAlertCircle,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiHome,
  FiUsers,
} from "react-icons/fi";
import { InvoiceDownloadButton } from "@/components/bookings/InvoiceDownloadButton";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { apiFetch } from "@/lib/api";
import type {
  Booking,
  BookingStatus,
  StudioListing,
  StudioListingsResponse,
} from "@/types";

interface BookingsResponse {
  bookings: Booking[];
}

interface DashboardData {
  studios: StudioListing[];
  myBookings: Booking[];
  hostBookings: Booking[];
}

interface HostBookingAction {
  booking: Booking;
  status: BookingStatus;
  label: string;
}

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
  return isValid(parsed) ? format(parsed, "EEE, MMM d, yyyy") : value;
}

function DashboardSkeleton() {
  return (
    <div aria-label="Loading dashboard" className="mt-8 space-y-8" role="status">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="rounded-2xl border border-base-300 p-5" key={index}>
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton mt-4 h-9 w-1/3" />
          </div>
        ))}
      </div>
      <div className="space-y-4">
        {Array.from({ length: 3 }, (_, index) => (
          <div className="rounded-2xl border border-base-300 p-5" key={index}>
            <div className="skeleton h-5 w-1/3" />
            <div className="skeleton mt-4 h-4 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useCurrentUser();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [pendingAction, setPendingAction] = useState<HostBookingAction | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setErrorMessage("");

    Promise.all([
      apiFetch<StudioListingsResponse>("my-studios", {
        cache: "no-store",
        signal: controller.signal,
      }),
      apiFetch<BookingsResponse>("my-bookings", {
        cache: "no-store",
        signal: controller.signal,
      }),
      apiFetch<BookingsResponse>("host-bookings", {
        cache: "no-store",
        signal: controller.signal,
      }),
    ])
      .then(([studioResponse, myBookingsResponse, hostBookingsResponse]) => {
        if (
          !studioResponse.success ||
          !Array.isArray(studioResponse.studios) ||
          !Array.isArray(myBookingsResponse.bookings) ||
          !Array.isArray(hostBookingsResponse.bookings)
        ) {
          throw new Error("The dashboard service returned an invalid response.");
        }
        setData({
          studios: studioResponse.studios,
          myBookings: myBookingsResponse.bookings,
          hostBookings: hostBookingsResponse.bookings,
        });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Unable to load dashboard data.", error);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Your dashboard could not be loaded. Please try again.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [retryCount]);

  async function updateBookingStatus(
    booking: Booking,
    status: BookingStatus,
  ) {
    if (actionLoading) return;
    setActionLoading(true);

    try {
      const response = await apiFetch<{ success?: boolean }>(
        `bookings/${encodeURIComponent(booking._id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
          cache: "no-store",
        },
      );
      if (response.success === false) {
        throw new Error("The booking status could not be updated.");
      }

      setData((current) =>
        current
          ? {
              ...current,
              hostBookings: current.hostBookings.map((item) =>
                item._id === booking._id ? { ...item, status } : item,
              ),
            }
          : current,
      );
      toast.success(
        status === "Confirmed"
          ? "Booking confirmed."
          : status === "Completed"
            ? "Booking marked as completed."
            : status === "Cancelled"
              ? "Booking cancelled."
              : "Booking updated.",
      );
      setPendingAction(null);
    } catch (error) {
      console.error("Unable to update host booking.", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update this booking. Please try again.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  const pendingHostBookings =
    data?.hostBookings.filter((booking) => booking.status === "Pending").length ?? 0;
  const confirmedHostBookings =
    data?.hostBookings.filter((booking) => booking.status === "Confirmed").length ?? 0;
  const statCards = [
    { label: "My listings", value: data?.studios.length ?? 0, icon: FiHome },
    { label: "My bookings", value: data?.myBookings.length ?? 0, icon: FiCalendar },
    {
      label: "Pending requests",
      value: pendingHostBookings,
      icon: FiClock,
    },
    {
      label: "Confirmed bookings",
      value: confirmedHostBookings,
      icon: FiCheckCircle,
    },
  ];

  return (
    <ProtectedPage>
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Your StudioSpace
            </p>
            <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Welcome, {user?.name?.trim() || "Creator"}
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-base-content/70">
              Manage your spaces and keep every studio booking moving smoothly.
            </p>
          </div>
          <Link className="btn btn-primary shrink-0" href="/my-listings">
            Manage listings
          </Link>
        </header>

        {loading ? (
          <DashboardSkeleton />
        ) : errorMessage ? (
          <div className="mt-8 rounded-2xl border border-base-300 bg-base-200/50 px-6 py-12 text-center">
            <FiAlertCircle aria-hidden="true" className="mx-auto mb-4 text-primary" size={36} />
            <h2 className="font-display text-2xl font-semibold">
              Dashboard data could not be loaded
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
        ) : data ? (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statCards.map(({ icon: Icon, label, value }) => (
                <article
                  className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm"
                  key={label}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-base-content/70">{label}</p>
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">
                      <Icon aria-hidden="true" size={20} />
                    </span>
                  </div>
                  <p className="mt-3 font-display text-3xl font-semibold">{value}</p>
                </article>
              ))}
            </div>

            <section className="mt-12">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                    Hosting
                  </p>
                  <h2 className="font-display text-2xl font-semibold sm:text-3xl">
                    Booking requests
                  </h2>
                </div>
                <span className="text-sm text-base-content/65">
                  {data.hostBookings.length}{" "}
                  {data.hostBookings.length === 1 ? "booking" : "bookings"}
                </span>
              </div>

              {data.hostBookings.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-base-300 bg-base-200/40 px-6 py-12 text-center">
                  <FiUsers aria-hidden="true" className="mx-auto mb-3 text-primary" size={30} />
                  <h3 className="font-display text-xl font-semibold">No booking requests yet</h3>
                  <p className="mt-2 text-sm text-base-content/70">
                    Requests for your studio listings will appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid gap-4">
                  {data.hostBookings.map((booking) => (
                    <article
                      className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6"
                      key={booking._id}
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="font-display text-xl font-semibold">
                              <Link
                                className="transition-colors hover:text-primary"
                                href={`/studios/${encodeURIComponent(booking.studioId)}`}
                              >
                                {booking.studioTitle}
                              </Link>
                            </h3>
                            <span className={`badge ${statusClassNames[booking.status]}`}>
                              {booking.status}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-base-content/70">
                            Guest: <span className="font-medium text-base-content">{booking.userName}</span>
                            {booking.userEmail ? ` · ${booking.userEmail}` : ""}
                          </p>
                          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-base-content/70">
                            <FiCalendar aria-hidden="true" className="text-primary" />
                            {formatBookingDate(booking.date)}
                            <span aria-hidden="true">·</span>
                            <FiClock aria-hidden="true" className="text-primary" />
                            {booking.startTime}–{booking.endTime}
                            <span aria-hidden="true">·</span>
                            <span>{booking.hours} hours</span>
                            <span aria-hidden="true">·</span>
                            <strong className="text-base-content">
                              ${formatCurrency(booking.totalPrice)}
                            </strong>
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <InvoiceDownloadButton booking={booking} />
                          {booking.status === "Pending" ? (
                            <>
                              <button
                                className="btn btn-primary btn-sm"
                                disabled={actionLoading}
                                onClick={() => void updateBookingStatus(booking, "Confirmed")}
                                type="button"
                              >
                                Confirm
                              </button>
                              <button
                                className="btn btn-error btn-outline btn-sm"
                                disabled={actionLoading}
                                onClick={() =>
                                  setPendingAction({
                                    booking,
                                    status: "Cancelled",
                                    label: "Decline request",
                                  })
                                }
                                type="button"
                              >
                                Decline
                              </button>
                            </>
                          ) : booking.status === "Confirmed" ? (
                            <>
                              <button
                                className="btn btn-primary btn-sm"
                                disabled={actionLoading}
                                onClick={() => void updateBookingStatus(booking, "Completed")}
                                type="button"
                              >
                                Mark Completed
                              </button>
                              <button
                                className="btn btn-error btn-outline btn-sm"
                                disabled={actionLoading}
                                onClick={() =>
                                  setPendingAction({
                                    booking,
                                    status: "Cancelled",
                                    label: "Cancel booking",
                                  })
                                }
                                type="button"
                              >
                                Cancel
                              </button>
                            </>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </section>

      <ConfirmModal
        confirmLabel={pendingAction?.label ?? "Confirm"}
        danger
        loading={actionLoading}
        message={
          <>
            {pendingAction?.label === "Decline request"
              ? "Decline the booking request from "
              : "Cancel the confirmed booking from "}
            <strong>{pendingAction?.booking.userName ?? "this guest"}</strong> for{" "}
            <strong>{pendingAction?.booking.studioTitle ?? "this studio"}</strong>?
          </>
        }
        onClose={() => {
          if (!actionLoading) setPendingAction(null);
        }}
        onConfirm={() => {
          if (pendingAction) {
            void updateBookingStatus(pendingAction.booking, pendingAction.status);
          }
        }}
        open={pendingAction !== null}
        title={pendingAction?.label === "Decline request" ? "Decline this request?" : "Cancel this booking?"}
      />
    </ProtectedPage>
  );
}
