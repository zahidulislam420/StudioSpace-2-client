"use client";

import { useState } from "react";
import { toast } from "react-hot-toast";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import { ApiError, apiFetch } from "@/lib/api";

export default function DashboardPage() {
  const [isTestingServerAuth, setIsTestingServerAuth] = useState(false);

  async function handleTestServerAuth() {
    setIsTestingServerAuth(true);

    try {
      const result = await apiFetch<unknown>("/me");
      const resultMessage =
        typeof result === "string" ? result : JSON.stringify(result);

      toast.success(resultMessage || "Server authentication succeeded.");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return;
      }

      toast.error(
        error instanceof ApiError
          ? error.message
          : "Unable to test server authentication.",
      );
    } finally {
      setIsTestingServerAuth(false);
    }
  }

  return (
    <ProtectedPage>
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Dashboard
        </h1>
        <button
          className="btn btn-primary mt-6"
          disabled={isTestingServerAuth}
          onClick={handleTestServerAuth}
          type="button"
        >
          {isTestingServerAuth ? "Testing server auth…" : "Test server auth"}
        </button>
      </section>
    </ProtectedPage>
  );
}
