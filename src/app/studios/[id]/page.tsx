import { cache } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiAlertCircle } from "react-icons/fi";
import { StudioDetailsContent } from "@/components/studios/StudioDetailsContent";
import { ApiError, apiFetch } from "@/lib/api";
import type { StudioDetails, StudioDetailsResponse } from "@/types";

const isValidStudioId = (id: string) => /^[A-Za-z0-9_-]+$/.test(id);

const getStudio = cache(async (id: string): Promise<StudioDetails> => {
  const token = (await cookies()).get("studio_token")?.value;
  const response = await apiFetch<StudioDetailsResponse>(
    `studios/${encodeURIComponent(id)}`,
    {
      cache: "no-store",
      headers: token ? { Cookie: `studio_token=${token}` } : undefined,
    },
  );

  if (!response.success || !response.studio) {
    throw new Error("The studio API returned an invalid response.");
  }

  return response.studio;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  if (!isValidStudioId(id)) {
    return { title: "Studio not found | StudioSpace" };
  }

  try {
    const studio = await getStudio(id);
    const title = studio.title?.trim() || studio.name?.trim() || "Studio";
    return { title: `${title} | StudioSpace` };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { title: "Studio not found | StudioSpace" };
    }

    return { title: "Studio | StudioSpace" };
  }
}

function StudioFetchError() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <FiAlertCircle
        aria-hidden="true"
        className="mb-4 text-primary"
        size={40}
      />
      <h1 className="font-display text-3xl font-semibold">
        This studio is temporarily unavailable
      </h1>
      <p className="mt-3 max-w-xl leading-7 text-base-content/70">
        We couldn&apos;t connect to the studio service. Please try again later or
        browse other creative spaces.
      </p>
      <Link className="btn btn-primary mt-6" href="/studios">
        Explore studios
      </Link>
    </section>
  );
}

export default async function StudioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isValidStudioId(id)) {
    notFound();
  }

  try {
    const studio = await getStudio(id);
    return <StudioDetailsContent studio={studio} />;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    console.error("Unable to load studio details.", error);
    return <StudioFetchError />;
  }
}
