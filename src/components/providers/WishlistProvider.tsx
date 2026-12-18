"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { issueAuthToken } from "@/lib/auth-token";
import { apiFetch } from "@/lib/api";

interface WishlistContextValue {
  savedStudioIds: ReadonlySet<string>;
  loading: boolean;
  isSaved: (studioId: string) => boolean;
  toggle: (studioId: string) => Promise<boolean>;
}

interface WishlistIdsResponse {
  ids: string[];
}

export const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, loading: userLoading } = useCurrentUser();
  const userId = user?.id;
  const pathname = usePathname();
  const router = useRouter();
  const [savedStudioIds, setSavedStudioIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const savedIdsRef = useRef<Set<string>>(new Set());
  const pendingIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (userLoading) return;

    if (!userId) {
      const emptyIds = new Set<string>();
      savedIdsRef.current = emptyIds;
      setSavedStudioIds(emptyIds);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setSavedStudioIds(new Set());
    savedIdsRef.current = new Set();

    async function loadWishlistIds() {
      try {
        await issueAuthToken();
        if (controller.signal.aborted) return;

        const response = await apiFetch<WishlistIdsResponse>(
          "wishlist/ids",
          { cache: "no-store", signal: controller.signal },
          { redirectOnUnauthorized: false },
        );
        if (!Array.isArray(response.ids) || response.ids.some((id) => typeof id !== "string")) {
          throw new Error("The wishlist service returned an invalid response.");
        }
        const ids = new Set(response.ids);
        savedIdsRef.current = ids;
        setSavedStudioIds(ids);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Unable to load wishlist IDs.", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Your wishlist could not be loaded. Please try again.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadWishlistIds();

    return () => controller.abort();
  }, [userId, userLoading]);

  const isSaved = useCallback(
    (studioId: string) => savedStudioIds.has(studioId),
    [savedStudioIds],
  );

  const toggle = useCallback(
    async (studioId: string): Promise<boolean> => {
      if (!userId) {
        toast.error("Please log in to save studios");
        const currentPath =
          typeof window === "undefined"
            ? pathname
            : `${window.location.pathname}${window.location.search}`;
        router.push(
          `/login?${new URLSearchParams({ redirect: currentPath }).toString()}`,
        );
        return false;
      }

      if (pendingIdsRef.current.has(studioId)) {
        return savedIdsRef.current.has(studioId);
      }

      pendingIdsRef.current.add(studioId);
      const wasSaved = savedIdsRef.current.has(studioId);
      const shouldSave = !wasSaved;
      const optimisticIds = new Set(savedIdsRef.current);
      if (shouldSave) {
        optimisticIds.add(studioId);
      } else {
        optimisticIds.delete(studioId);
      }
      savedIdsRef.current = optimisticIds;
      setSavedStudioIds(optimisticIds);

      try {
        const response = await apiFetch<{ success?: boolean }>(
          `wishlist/${encodeURIComponent(studioId)}`,
          { method: shouldSave ? "POST" : "DELETE", cache: "no-store" },
          { redirectOnUnauthorized: false },
        );
        if (response.success === false) {
          throw new Error("Your wishlist could not be updated. Please try again.");
        }
        toast.success(
          shouldSave ? "Saved to your wishlist" : "Removed from your wishlist",
        );
        return shouldSave;
      } catch (error) {
        const rollbackIds = new Set(savedIdsRef.current);
        if (wasSaved) {
          rollbackIds.add(studioId);
        } else {
          rollbackIds.delete(studioId);
        }
        savedIdsRef.current = rollbackIds;
        setSavedStudioIds(rollbackIds);
        console.error("Unable to update wishlist.", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Your wishlist could not be updated. Please try again.",
        );
        return wasSaved;
      } finally {
        pendingIdsRef.current.delete(studioId);
      }
    },
    [pathname, router, userId],
  );

  const value = useMemo(
    () => ({ savedStudioIds, loading, isSaved, toggle }),
    [isSaved, loading, savedStudioIds, toggle],
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}
