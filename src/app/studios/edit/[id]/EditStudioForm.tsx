"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import {
  StudioForm,
  type StudioFormValues,
} from "@/components/studios/StudioForm";
import { Spinner } from "@/components/ui/Spinner";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { apiFetch } from "@/lib/api";
import type { StudioListing } from "@/types";

interface EditStudioFormProps {
  studio: StudioListing;
}

export function EditStudioForm({ studio }: EditStudioFormProps) {
  const router = useRouter();
  const { user, loading: userLoading } = useCurrentUser();
  const [submitting, setSubmitting] = useState(false);
  const title = studio.title?.trim() || studio.name?.trim() || "this listing";
  const isOwner =
    Boolean(user?.email && studio.ownerEmail) &&
    user?.email.toLowerCase() === studio.ownerEmail?.toLowerCase();

  async function updateStudio(values: StudioFormValues) {
    setSubmitting(true);

    try {
      const response = await apiFetch<{ success: boolean }>(
        `studios/${encodeURIComponent(studio._id)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        },
      );

      if (!response.success) {
        throw new Error("The studio could not be updated.");
      }

      toast.success("Your studio listing has been updated.");
      router.refresh();
      router.push("/my-listings");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update the studio. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (userLoading) {
    return (
      <section className="flex flex-1 items-center justify-center px-4 py-16">
        <Spinner label="Checking listing permissions" />
      </section>
    );
  }

  if (!isOwner) {
    return (
      <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          You can only edit your own listings
        </h1>
        <p className="mt-3 max-w-xl leading-7 text-base-content/70">
          This studio belongs to another host. You can manage the listings on
          your account from My Studio Listings.
        </p>
        <Link className="btn btn-primary mt-6" href="/my-listings">
          Back to My Listings
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
          Keep your space up to date
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Update studio listing
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-base-content/70">
          Edit the details for {title}. Your host information remains read-only.
        </p>
      </header>
      <StudioForm
        initialValues={studio}
        mode="edit"
        onSubmit={updateStudio}
        submitting={submitting}
      />
    </section>
  );
}

export function EditStudioPage({ studio }: EditStudioFormProps) {
  return (
    <ProtectedPage>
      <EditStudioForm studio={studio} />
    </ProtectedPage>
  );
}
