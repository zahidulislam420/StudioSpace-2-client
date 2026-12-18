"use client";

import { useEffect, type ReactNode } from "react";
import { FiAlertTriangle, FiLoader } from "react-icons/fi";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  danger = false,
  loading = false,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading, onClose, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <section
        aria-labelledby="confirm-modal-title"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-base-300 bg-base-100 p-6 shadow-2xl"
        role="dialog"
      >
        <span
          aria-hidden="true"
          className={`mb-4 grid h-11 w-11 place-items-center rounded-xl ${
            danger ? "bg-error/15 text-error" : "bg-primary/15 text-primary"
          }`}
        >
          <FiAlertTriangle size={22} />
        </span>
        <h2
          className="font-display text-xl font-semibold"
          id="confirm-modal-title"
        >
          {title}
        </h2>
        <div className="mt-2 leading-6 text-base-content/75">{message}</div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            className="btn btn-ghost"
            disabled={loading}
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className={`btn ${danger ? "btn-error" : "btn-primary"}`}
            disabled={loading}
            onClick={onConfirm}
            type="button"
          >
            {loading && <FiLoader aria-hidden="true" className="animate-spin" />}
            {loading ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
