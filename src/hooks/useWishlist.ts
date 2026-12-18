"use client";

import { useContext } from "react";
import { WishlistContext } from "@/components/providers/WishlistProvider";

export function useWishlist() {
  const wishlist = useContext(WishlistContext);
  if (!wishlist) {
    throw new Error("useWishlist must be used within a WishlistProvider.");
  }
  return wishlist;
}
