"use client";

import { toast } from "react-hot-toast";

export function ToastTestButton() {
  return (
    <button
      className="btn btn-outline"
      onClick={() => toast.success("StudioSpace is ready to go.")}
      type="button"
    >
      Test success toast
    </button>
  );
}
