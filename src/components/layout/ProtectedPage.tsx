"use client";

import { type ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { issueAuthToken } from "@/lib/auth-token";
import { Spinner } from "@/components/ui/Spinner";
import { useCurrentUser } from "@/hooks/useCurrentUser";

interface ProtectedPageProps {
  children: ReactNode;
}

export function ProtectedPage({ children }: ProtectedPageProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useCurrentUser();
  const userId = user?.id;
  const [tokenReadyFor, setTokenReadyFor] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (loading) return;

    if (!userId) {
      setTokenReadyFor(null);
      setTokenError("");
      const loginUrl = new URLSearchParams({
        redirect: pathname,
      });
      router.replace(`/login?${loginUrl.toString()}`);
      return;
    }

    let active = true;
    setTokenReadyFor(null);
    setTokenError("");

    issueAuthToken()
      .then(() => {
        if (active) setTokenReadyFor(userId);
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Unable to synchronize a protected page session.", error);
        setTokenError(
          error instanceof Error
            ? error.message
            : "Your session could not be verified. Please try again.",
        );
      });

    return () => {
      active = false;
    };
  }, [loading, pathname, retryCount, router, userId]);

  if (!loading && userId && tokenError) {
    return (
      <section className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <p className="max-w-xl text-error" role="alert">
          {tokenError}
        </p>
        <button
          className="btn btn-primary mt-5"
          onClick={() => setRetryCount((count) => count + 1)}
          type="button"
        >
          Retry
        </button>
      </section>
    );
  }

  if (loading || !userId || tokenReadyFor !== userId) {
    return (
      <section className="flex flex-1 items-center justify-center px-4 py-16">
        <Spinner
          label={loading || !userId ? "Checking your account" : "Verifying your session"}
        />
      </section>
    );
  }

  return children;
}
