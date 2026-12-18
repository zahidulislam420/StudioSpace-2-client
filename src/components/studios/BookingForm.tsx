"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { Spinner } from "@/components/ui/Spinner";
import { ApiError, apiFetch } from "@/lib/api";
import type { Booking, StudioDetails } from "@/types";

interface BookingFormProps {
  studio: StudioDetails;
  onClose: () => void;
}

interface AvailabilityResponse {
  bookedSlots: Array<{
    startTime: string;
    endTime: string;
  }>;
}

interface CreateBookingResponse {
  success: boolean;
  booking: Booking;
}

const startTimes = Array.from({ length: 28 }, (_, index) => 8 * 60 + index * 30);
const endTimes = Array.from({ length: 28 }, (_, index) => 8 * 60 + (index + 1) * 30);

function timeLabel(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
    minutes % 60,
  ).padStart(2, "0")}`;
}

function timeValue(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function timesOverlap(
  firstStart: number,
  firstEnd: number,
  secondStart: number,
  secondEnd: number,
): boolean {
  return firstStart < secondEnd && firstEnd > secondStart;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount);
}

export function BookingForm({ studio, onClose }: BookingFormProps) {
  const router = useRouter();
  const { user } = useCurrentUser();
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [bookedSlots, setBookedSlots] = useState<AvailabilityResponse["bookedSlots"]>([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");
  const [inlineError, setInlineError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const today = format(new Date(), "yyyy-MM-dd");
  const securityDeposit = studio.securityDeposit ?? 0;
  const hours = useMemo(() => {
    if (!startTime || !endTime || timeValue(endTime) <= timeValue(startTime)) {
      return 0;
    }

    return (timeValue(endTime) - timeValue(startTime)) / 60;
  }, [endTime, startTime]);
  const rentalTotal = hours * studio.hourlyRate;
  const totalPrice = rentalTotal + securityDeposit;

  useEffect(() => {
    if (!date) {
      setBookedSlots([]);
      setAvailabilityError("");
      return;
    }

    const controller = new AbortController();
    setAvailabilityLoading(true);
    setAvailabilityError("");

    apiFetch<AvailabilityResponse>(
      `studios/${encodeURIComponent(studio._id)}/availability?date=${encodeURIComponent(date)}`,
      { cache: "no-store", signal: controller.signal },
      { redirectOnUnauthorized: false },
    )
      .then((response) => {
        if (!Array.isArray(response.bookedSlots)) {
          throw new Error("The availability service returned an invalid response.");
        }
        setBookedSlots(response.bookedSlots);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) {
          toast.error(error.message);
          router.push(
            `/login?${new URLSearchParams({
              redirect: `/studios/${studio._id}`,
            }).toString()}`,
          );
          return;
        }
        console.error("Unable to load studio availability.", error);
        setAvailabilityError(
          error instanceof Error
            ? error.message
            : "Availability could not be loaded. Please try again.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setAvailabilityLoading(false);
      });

    return () => controller.abort();
  }, [date, router, studio._id]);

  function isUnavailable(start: number, end: number): boolean {
    return bookedSlots.some((slot) =>
      timesOverlap(start, end, timeValue(slot.startTime), timeValue(slot.endTime)),
    );
  }

  function handleDateChange(value: string) {
    setDate(value);
    setInlineError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInlineError("");

    if (!date) {
      setInlineError("Choose a booking date.");
      return;
    }
    if (date < today) {
      setInlineError("The booking date cannot be in the past.");
      return;
    }
    if (!startTime || !endTime || timeValue(endTime) <= timeValue(startTime)) {
      setInlineError("Choose an end time after the start time.");
      return;
    }
    if (hours < 1 || hours > 12) {
      setInlineError("Bookings must be between 1 and 12 hours.");
      return;
    }
    if (isUnavailable(timeValue(startTime), timeValue(endTime))) {
      setInlineError("That time overlaps an existing booking. Choose another time.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiFetch<CreateBookingResponse>(
        "bookings",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studioId: studio._id,
            date,
            startTime,
            endTime,
          }),
        },
        { redirectOnUnauthorized: false },
      );

      if (!response.success || !response.booking) {
        throw new Error("The booking could not be created.");
      }

      toast.success("Your booking request has been submitted.");
      onClose();
      router.push("/my-bookings");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        toast.error(error.message);
        router.push(
          `/login?${new URLSearchParams({
            redirect: `/studios/${studio._id}`,
          }).toString()}`,
        );
        return;
      }

      const message =
        error instanceof Error
          ? error.message
          : "Unable to submit your booking. Please try again.";
      if (error instanceof ApiError && error.status === 409) {
        setInlineError(message);
        toast.error(message);
        try {
          const availability = await apiFetch<AvailabilityResponse>(
            `studios/${encodeURIComponent(studio._id)}/availability?date=${encodeURIComponent(date)}`,
            { cache: "no-store" },
            { redirectOnUnauthorized: false },
          );
          if (!Array.isArray(availability.bookedSlots)) {
            throw new Error("The availability service returned an invalid response.");
          }
          setBookedSlots(availability.bookedSlots);
        } catch (availabilityFailure) {
          console.error("Unable to refresh studio availability.", availabilityFailure);
          if (
            availabilityFailure instanceof ApiError &&
            availabilityFailure.status === 401
          ) {
            router.push(
              `/login?${new URLSearchParams({
                redirect: `/studios/${studio._id}`,
              }).toString()}`,
            );
          }
        }
      } else {
        toast.error(message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
      <label className="form-control w-full">
        <span className="label-text mb-2 font-medium">Date</span>
        <input
          className="input input-bordered w-full"
          min={today}
          onChange={(event) => handleDateChange(event.target.value)}
          required
          type="date"
          value={date}
        />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="form-control w-full">
          <span className="label-text mb-2 font-medium">Start time</span>
          <select
            className="select select-bordered w-full"
            onChange={(event) => setStartTime(event.target.value)}
            required
            value={startTime}
          >
            <option disabled value="">
              Choose a start time
            </option>
            {startTimes.map((minutes) => {
              const label = timeLabel(minutes);
              const end = endTime && timeValue(endTime) > minutes
                ? timeValue(endTime)
                : minutes + 30;
              return (
                <option
                  disabled={
                    (Boolean(endTime) && minutes >= timeValue(endTime)) ||
                    (Boolean(date) && isUnavailable(minutes, end))
                  }
                  key={label}
                  value={label}
                >
                  {label}
                </option>
              );
            })}
          </select>
        </label>
        <label className="form-control w-full">
          <span className="label-text mb-2 font-medium">End time</span>
          <select
            className="select select-bordered w-full"
            onChange={(event) => setEndTime(event.target.value)}
            required
            value={endTime}
          >
            <option disabled value="">
              Choose an end time
            </option>
            {endTimes.map((minutes) => {
              const label = timeLabel(minutes);
              return (
                <option
                  disabled={
                    (Boolean(startTime) && minutes <= timeValue(startTime)) ||
                    (Boolean(date) &&
                      isUnavailable(
                        startTime ? timeValue(startTime) : minutes - 30,
                        minutes,
                      ))
                  }
                  key={label}
                  value={label}
                >
                  {label}
                </option>
              );
            })}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="form-control w-full">
          <span className="label-text mb-2 font-medium">Name</span>
          <input
            className="input input-bordered w-full"
            readOnly
            value={user?.name ?? ""}
          />
        </label>
        <label className="form-control w-full">
          <span className="label-text mb-2 font-medium">Email</span>
          <input
            className="input input-bordered w-full"
            readOnly
            type="email"
            value={user?.email ?? ""}
          />
        </label>
      </div>

      {availabilityLoading && (
        <Spinner className="text-sm" label="Checking availability" />
      )}
      {availabilityError && (
        <p className="text-sm text-error" role="alert">
          {availabilityError}
        </p>
      )}
      {bookedSlots.length > 0 && (
        <div aria-label="Already booked times" className="space-y-2">
          <p className="text-sm font-medium">Already booked</p>
          <ul className="flex flex-wrap gap-2">
            {bookedSlots.map((slot) => (
              <li
                className="badge badge-error badge-outline"
                key={`${slot.startTime}-${slot.endTime}`}
              >
                Booked {slot.startTime}-{slot.endTime}
              </li>
            ))}
          </ul>
        </div>
      )}

      <section
        aria-label="Booking price summary"
        className="space-y-2 rounded-xl border border-base-300 bg-base-200/50 p-4 text-sm"
      >
        <p className="flex justify-between gap-3">
          <span className="text-base-content/70">Hours</span>
          <span>{hours || "—"}{hours ? " hrs" : ""}</span>
        </p>
        <p className="flex justify-between gap-3">
          <span className="text-base-content/70">Rental total</span>
          <span>${formatCurrency(rentalTotal)}</span>
        </p>
        <p className="flex justify-between gap-3">
          <span className="text-base-content/70">Security deposit</span>
          <span>${formatCurrency(securityDeposit)}</span>
        </p>
        <p className="flex justify-between gap-3 border-t border-base-300 pt-2 font-semibold">
          <span>Grand total</span>
          <span>${formatCurrency(totalPrice)}</span>
        </p>
      </section>

      {inlineError && (
        <p className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error" role="alert">
          {inlineError}
        </p>
      )}

      <button
        className="btn btn-primary w-full"
        disabled={submitting || availabilityLoading}
        type="submit"
      >
        {submitting ? (
          <>
            <span className="loading loading-spinner loading-sm" />
            Submitting booking…
          </>
        ) : (
          "Request booking"
        )}
      </button>
    </form>
  );
}
