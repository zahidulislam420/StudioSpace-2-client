import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditStudioPage } from "./EditStudioForm";
import type { StudioListing, StudioLocation } from "@/types";

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStudioLocation(value: unknown): value is StudioLocation {
  return (
    isRecord(value) &&
    typeof value.address === "string" &&
    typeof value.city === "string" &&
    typeof value.state === "string"
  );
}

function toStudioListing(value: unknown, id: string): StudioListing | null {
  if (!isRecord(value)) return null;

  const location = value.location;
  if (typeof location !== "string" && !isStudioLocation(location)) {
    return null;
  }

  if (
    typeof value.category !== "string" ||
    typeof value.hourlyRate !== "number" ||
    (typeof value._id === "string" && value._id.length === 0)
  ) {
    return null;
  }

  const stringArray = (candidate: unknown): string[] | undefined =>
    Array.isArray(candidate) &&
    candidate.every((entry): entry is string => typeof entry === "string")
      ? candidate
      : undefined;

  return {
    _id: typeof value._id === "string" ? value._id : id,
    title: typeof value.title === "string" ? value.title : undefined,
    name: typeof value.name === "string" ? value.name : undefined,
    category: value.category,
    hourlyRate: value.hourlyRate,
    securityDeposit:
      typeof value.securityDeposit === "number"
        ? value.securityDeposit
        : undefined,
    maxCapacity:
      typeof value.maxCapacity === "number" ? value.maxCapacity : undefined,
    location,
    image: typeof value.image === "string" ? value.image : undefined,
    featuredImage:
      typeof value.featuredImage === "string" ? value.featuredImage : undefined,
    gallery: stringArray(value.gallery),
    amenities: stringArray(value.amenities),
    overview: typeof value.overview === "string" ? value.overview : undefined,
    rating: typeof value.rating === "number" ? value.rating : undefined,
    createdAt: typeof value.createdAt === "string" ? value.createdAt : undefined,
    ownerEmail:
      typeof value.ownerEmail === "string" ? value.ownerEmail : undefined,
  };
}

async function getStudio(id: string): Promise<StudioListing | null> {
  const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!configuredApiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const token = (await cookies()).get("studio_token")?.value;
  const url = `${configuredApiUrl.replace(/\/+$/, "")}/api/studios/${encodeURIComponent(id)}`;
  const response = await fetch(url, {
    cache: "no-store",
    headers: token ? { Cookie: `studio_token=${token}` } : undefined,
  });

  if (response.status === 404) {
    return null;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The studio service returned an invalid response.");
  }

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.message === "string"
        ? payload.message
        : `Unable to load studio (status ${response.status}).`;
    throw new Error(message);
  }

  if (
    !isRecord(payload) ||
    payload.success !== true ||
    !("studio" in payload)
  ) {
    return null;
  }

  const studio = toStudioListing(payload.studio, id);
  if (!studio) {
    throw new Error("The studio service returned an invalid studio.");
  }

  return studio;
}

function StudioLoadError() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        This listing is temporarily unavailable
      </h1>
      <p className="mt-3 max-w-xl leading-7 text-base-content/70">
        We couldn&apos;t load the studio details. Please try again or return to
        your listings.
      </p>
      <Link className="btn btn-primary mt-6" href="/my-listings">
        Back to My Listings
      </Link>
    </section>
  );
}

export default async function UpdateStudioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]+$/.test(id)) notFound();

  let studio: StudioListing | null;
  try {
    studio = await getStudio(id);
  } catch (error) {
    console.error("Unable to load studio for editing.", error);
    return <StudioLoadError />;
  }

  if (!studio) notFound();

  return <EditStudioPage studio={studio} />;
}
