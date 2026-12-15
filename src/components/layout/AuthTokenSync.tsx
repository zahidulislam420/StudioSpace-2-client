"use client";

import { useEffect, useRef } from "react";
import { toast } from "react-hot-toast";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { issueAuthToken } from "@/lib/auth-token";

export function AuthTokenSync() {
  const { user } = useCurrentUser();
  const attemptedUserId = useRef<string | null>(null);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) {
      attemptedUserId.current = null;
      return;
    }

    if (attemptedUserId.current === userId) {
      return;
    }

    attemptedUserId.current = userId;
    void issueAuthToken().catch((error: unknown) => {
      console.error("Unable to synchronize the server auth token.", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to synchronize your server session.",
      );
    });
  }, [userId]);

  return null;
}
