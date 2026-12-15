"use client";

import type { AppUser } from "@/types";
import { authClient } from "@/lib/auth-client";

interface CurrentUserState {
  user: AppUser | null;
  loading: boolean;
}

export function useCurrentUser(): CurrentUserState {
  const { data: session, isPending } = authClient.useSession();
  const sessionUser = session?.user;

  return {
    user: sessionUser
      ? {
          id: sessionUser.id,
          name: sessionUser.name,
          email: sessionUser.email,
          image: sessionUser.image ?? null,
        }
      : null,
    loading: isPending,
  };
}
