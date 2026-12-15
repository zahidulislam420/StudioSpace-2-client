"use client";

import { type ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/Spinner";
import { useCurrentUser } from "@/hooks/useCurrentUser";

interface ProtectedPageProps {
  children: ReactNode;
}

export function ProtectedPage({ children }: ProtectedPageProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useCurrentUser();

  useEffect(() => {
    if (!loading && !user) {
      const loginUrl = new URLSearchParams({
        redirect: pathname,
      });
      router.replace(`/login?${loginUrl.toString()}`);
    }
  }, [loading, pathname, router, user]);

  if (loading || !user) {
    return (
      <section className="flex flex-1 items-center justify-center px-4 py-16">
        <Spinner label={loading ? "Checking your account" : "Taking you to sign in"} />
      </section>
    );
  }

  return children;
}
