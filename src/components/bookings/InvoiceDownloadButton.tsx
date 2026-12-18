"use client";

import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiDownload } from "react-icons/fi";
import { generateInvoicePdf } from "@/lib/invoice";
import type { Booking } from "@/types";

interface InvoiceDownloadButtonProps {
  booking: Booking;
}

export function InvoiceDownloadButton({
  booking,
}: InvoiceDownloadButtonProps) {
  const [generating, setGenerating] = useState(false);

  if (booking.status !== "Confirmed" && booking.status !== "Completed") {
    return null;
  }

  async function handleDownload() {
    if (generating) return;
    setGenerating(true);
    try {
      await new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => resolve());
      });
      generateInvoicePdf(booking);
      toast.success("Your invoice has been downloaded.");
    } catch (error) {
      console.error("Unable to generate booking invoice.", error);
      toast.error("Unable to generate the invoice. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <button
      className="btn btn-outline btn-sm"
      disabled={generating}
      onClick={handleDownload}
      type="button"
    >
      {generating ? (
        <>
          <span aria-hidden="true" className="loading loading-spinner loading-xs" />
          Generating...
        </>
      ) : (
        <>
          <FiDownload aria-hidden="true" />
          Download Invoice
        </>
      )}
    </button>
  );
}
