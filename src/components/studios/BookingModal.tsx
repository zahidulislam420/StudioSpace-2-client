"use client";

import { useEffect } from "react";
import type { StudioDetails } from "@/types";

interface BookingModalProps {
  studio: StudioDetails;
  open: boolean;
  onClose: () => void;
}

export function BookingModal({ studio, open, onClose }: BookingModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  const title = studio.title || studio.name || "Studio";
  const image = studio.image || studio.featuredImage;
  const formattedRate = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(studio.hourlyRate);

  return (
    <div
      aria-label="Booking dialog backdrop"
      className="modal modal-open bg-black/50"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      role="presentation"
    >
      <section
        aria-labelledby="booking-modal-title"
        aria-modal="true"
        className="modal-box max-w-xl border border-base-300 bg-base-100"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              className="font-display text-2xl font-semibold"
              id="booking-modal-title"
            >
              Book this studio
            </h2>
            <p className="mt-1 text-sm text-base-content/70">
              Review the space before continuing.
            </p>
          </div>
          <button
            aria-label="Close booking dialog"
            className="btn btn-circle btn-ghost btn-sm"
            onClick={onClose}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className="mt-5 flex items-center gap-4 rounded-xl border border-base-300 bg-base-200/50 p-3">
          {image ? (
            <img
              alt=""
              className="h-20 w-24 shrink-0 rounded-lg object-cover"
              src={image}
            />
          ) : (
            <div className="h-20 w-24 shrink-0 rounded-lg bg-base-300" />
          )}
          <div className="min-w-0">
            <h3 className="line-clamp-2 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-base-content/70">
              ${formattedRate} / hr
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-dashed border-base-300 bg-base-200/40 p-6 text-center">
          <p className="font-medium">Booking form placeholder</p>
          <p className="mt-1 text-sm text-base-content/70">
            The booking form will be added in the next stage.
          </p>
        </div>
      </section>
    </div>
  );
}
