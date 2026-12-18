"use client";

import { useState } from "react";
import { FiHeart } from "react-icons/fi";
import { useWishlist } from "@/hooks/useWishlist";

interface WishlistButtonProps {
  studioId: string;
  studioTitle: string;
  className?: string;
  onSavedChange?: (saved: boolean) => void;
}

export function WishlistButton({
  studioId,
  studioTitle,
  className = "",
  onSavedChange,
}: WishlistButtonProps) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(studioId);
  const [pending, setPending] = useState(false);

  async function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (pending) return;

    setPending(true);
    try {
      const nextSaved = await toggle(studioId);
      onSavedChange?.(nextSaved);
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      aria-label={
        saved
          ? `Remove ${studioTitle} from your wishlist`
          : `Save ${studioTitle} to your wishlist`
      }
      aria-pressed={saved}
      className={`btn btn-circle btn-sm border-base-300 bg-base-100/90 text-base-content shadow-md backdrop-blur transition-transform hover:scale-105 active:scale-95 ${className}`}
      disabled={pending}
      onClick={handleClick}
      type="button"
    >
      <FiHeart
        aria-hidden="true"
        className={`h-4 w-4 ${
          saved
            ? "wishlist-pop fill-primary text-primary"
            : "text-base-content/75"
        }`}
      />
    </button>
  );
}
