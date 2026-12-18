"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { ProtectedPage } from "@/components/layout/ProtectedPage";
import {
  StudioForm,
  type StudioFormValues,
} from "@/components/studios/StudioForm";
import { apiFetch } from "@/lib/api";

interface CreateStudioResponse {
  success: boolean;
}

export default function AddStudioPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function createStudio(values: StudioFormValues) {
    setSubmitting(true);

    try {
      const response = await apiFetch<CreateStudioResponse>("studios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.success) {
        throw new Error("The studio could not be created.");
      }

      toast.success("Your studio listing has been created.");
      router.refresh();
      router.push("/my-listings");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to create the studio. Please try again.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ProtectedPage>
      <section className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <header className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Share your creative space
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Add a new studio
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-base-content/70">
            Tell creators what makes your studio a great place to bring their
            next project to life.
          </p>
        </header>
        <StudioForm
          initialValues={{}}
          mode="create"
          onSubmit={createStudio}
          submitting={submitting}
        />
      </section>
    </ProtectedPage>
  );
}
