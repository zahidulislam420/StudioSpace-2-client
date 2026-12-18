"use client";

import { useState } from "react";
import { formatDistanceToNow, isValid } from "date-fns";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import {
  FiCheckCircle,
  FiDollarSign,
  FiMapPin,
  FiShield,
  FiStar,
  FiUsers,
} from "react-icons/fi";
import { BookingModal } from "@/components/studios/BookingModal";
import { StudioGallery } from "@/components/studios/StudioGallery";
import { WishlistButton } from "@/components/studios/WishlistButton";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { StudioDetails, StudioReview } from "@/types";

interface StudioDetailsContentProps {
  studio: StudioDetails;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(amount);
}

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();

  return initials || "?";
}

function getRelativeDate(value: string): string {
  const date = new Date(value);
  return isValid(date) ? formatDistanceToNow(date, { addSuffix: true }) : "Recently";
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating.toFixed(1)} out of 5 stars`} className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, index) => (
        <FiStar
          aria-hidden="true"
          className={
            index < Math.round(rating)
              ? "fill-primary text-primary"
              : "text-base-content/30"
          }
          key={index}
          size={15}
        />
      ))}
    </span>
  );
}

function ReviewCard({ review }: { review: StudioReview }) {
  const name = review.userName.trim() || "Guest";

  return (
    <article className="rounded-xl border border-base-300 bg-base-200/40 p-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/20 text-sm font-semibold text-base-content"
        >
          {getInitials(name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{name}</h3>
            <time className="text-xs text-base-content/60">
              {getRelativeDate(review.createdAt)}
            </time>
          </div>
          <div className="mt-1">
            <RatingStars rating={review.rating} />
          </div>
          <p className="mt-3 whitespace-pre-line text-sm leading-6 text-base-content/75">
            {review.comment}
          </p>
        </div>
      </div>
    </article>
  );
}

export function StudioDetailsContent({ studio }: StudioDetailsContentProps) {
  const router = useRouter();
  const { user, loading: userLoading } = useCurrentUser();
  const [bookingOpen, setBookingOpen] = useState(false);
  const title = studio.title?.trim() || studio.name?.trim() || "Studio";
  const location =
    typeof studio.location === "string"
      ? studio.location
      : [studio.location.city, studio.location.state].filter(Boolean).join(", ") ||
        studio.location.address;
  const rating = studio.rating ?? 0;
  const reviews = studio.reviews ?? [];
  const reviewCount = studio.reviewCount ?? reviews.length;
  const isOwner =
    Boolean(user?.email && studio.ownerEmail) &&
    user?.email.toLowerCase() === studio.ownerEmail?.toLowerCase();
  const hostName = studio.host?.name?.trim() || "Studio host";
  const hostSince = studio.host?.memberSince
    ? new Date(studio.host.memberSince)
    : null;
  const formattedHostSince =
    hostSince && isValid(hostSince)
      ? new Intl.DateTimeFormat("en-US", {
          month: "long",
          year: "numeric",
        }).format(hostSince)
      : null;
  const amenities = studio.amenities ?? [];

  function handleBooking() {
    if (userLoading) {
      return;
    }

    if (!user) {
      toast.error("Please log in to book a studio");
      const redirect = `/studios/${encodeURIComponent(studio._id)}`;
      router.push(`/login?${new URLSearchParams({ redirect }).toString()}`);
      return;
    }

    if (isOwner) {
      return;
    }

    setBookingOpen(true);
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <StudioGallery studio={studio} />

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
        <article className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span className="badge badge-outline border-primary/50 text-primary">
              {studio.category}
            </span>
            <span className="flex items-center gap-1.5 text-sm text-base-content/70">
              <FiMapPin aria-hidden="true" className="shrink-0 text-primary" />
              <span>{location}</span>
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </h1>
            <WishlistButton studioId={studio._id} studioTitle={title} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 font-semibold">
              <FiStar aria-hidden="true" className="fill-primary text-primary" />
              {rating.toFixed(1)}
            </span>
            <span className="text-sm text-base-content/65">
              ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
            </span>
          </div>

          <section className="mt-8">
            <h2 className="font-display text-xl font-semibold">Overview</h2>
            <p className="mt-3 whitespace-pre-line leading-7 text-base-content/75">
              {studio.overview ||
                "This creative space is ready to host your next project. Contact the host for more information about the studio and its setup."}
            </p>
          </section>

          <section className="mt-8">
            <h2 className="font-display text-xl font-semibold">Studio specs</h2>
            <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-base-300 bg-base-200/40 p-4">
                <dt className="flex items-center gap-2 text-sm text-base-content/70">
                  <FiUsers aria-hidden="true" className="text-primary" />
                  Max capacity
                </dt>
                <dd className="mt-2 font-semibold">
                  {studio.maxCapacity != null
                    ? `${studio.maxCapacity} people`
                    : "Not listed"}
                </dd>
              </div>
              <div className="rounded-xl border border-base-300 bg-base-200/40 p-4">
                <dt className="flex items-center gap-2 text-sm text-base-content/70">
                  <FiDollarSign aria-hidden="true" className="text-primary" />
                  Hourly rate
                </dt>
                <dd className="mt-2 font-semibold">
                  ${formatCurrency(studio.hourlyRate)} / hr
                </dd>
              </div>
              <div className="rounded-xl border border-base-300 bg-base-200/40 p-4">
                <dt className="flex items-center gap-2 text-sm text-base-content/70">
                  <FiShield aria-hidden="true" className="text-primary" />
                  Security deposit
                </dt>
                <dd className="mt-2 font-semibold">
                  {studio.securityDeposit != null
                    ? `$${formatCurrency(studio.securityDeposit)}`
                    : "Not listed"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="mt-8">
            <h2 className="font-display text-xl font-semibold">Amenities</h2>
            {amenities.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {amenities.map((amenity) => (
                  <li
                    className="badge badge-lg gap-2 border-base-300 bg-base-200/60"
                    key={amenity}
                  >
                    <FiCheckCircle
                      aria-hidden="true"
                      className="text-primary"
                    />
                    {amenity}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-base-content/65">
                No amenities have been listed yet.
              </p>
            )}
          </section>

          <section className="mt-8">
            <h2 className="font-display text-xl font-semibold">Your host</h2>
            <div className="mt-4 flex items-center gap-4 rounded-2xl border border-base-300 bg-base-200/40 p-4">
              {studio.host?.image ? (
                <img
                  alt={hostName}
                  className="h-16 w-16 shrink-0 rounded-full object-cover"
                  src={studio.host.image}
                />
              ) : (
                <span
                  aria-label={hostName}
                  className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-primary/20 text-lg font-semibold text-base-content"
                >
                  {getInitials(hostName)}
                </span>
              )}
              <div className="min-w-0">
                <h3 className="font-semibold">{hostName}</h3>
                <span className="badge badge-success badge-outline mt-1 gap-1">
                  <FiCheckCircle aria-hidden="true" />
                  Verified host
                </span>
                {formattedHostSince && (
                  <p className="mt-2 text-sm text-base-content/65">
                    Member since {formattedHostSince}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="mt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-semibold">Reviews</h2>
              <p className="text-sm text-base-content/65">
                {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
              </p>
            </div>
            {reviews.length > 0 ? (
              <div className="mt-4 space-y-3">
                {reviews.map((review, index) => (
                  <ReviewCard
                    key={review._id ?? `${review.userName}-${review.createdAt}-${index}`}
                    review={review}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-base-300 bg-base-200/40 px-5 py-8 text-center">
                <FiStar
                  aria-hidden="true"
                  className="mx-auto mb-2 text-primary"
                  size={24}
                />
                <p className="font-medium">No reviews yet</p>
                <p className="mt-1 text-sm text-base-content/65">
                  Be the first to share your experience at this studio.
                </p>
              </div>
            )}
          </section>
        </article>

        <aside className="lg:sticky lg:top-24">
          <div className="card border border-base-300 bg-base-100 shadow-lg">
            <div className="card-body gap-5 p-5 sm:p-6">
              <p className="font-display text-3xl font-semibold">
                ${formatCurrency(studio.hourlyRate)}
                <span className="ml-1 text-base font-normal text-base-content/65">
                  / hr
                </span>
              </p>
              <WishlistButton
                className="btn-outline self-start"
                studioId={studio._id}
                studioTitle={title}
              />
              <div className="space-y-3 border-y border-base-300 py-4 text-sm">
                <p className="flex items-center justify-between gap-3">
                  <span className="text-base-content/70">Security deposit</span>
                  <span className="font-medium">
                    {studio.securityDeposit != null
                      ? `$${formatCurrency(studio.securityDeposit)}`
                      : "Not listed"}
                  </span>
                </p>
                <p className="flex items-center justify-between gap-3">
                  <span className="text-base-content/70">Max capacity</span>
                  <span className="font-medium">
                    {studio.maxCapacity != null
                      ? `${studio.maxCapacity} people`
                      : "Not listed"}
                  </span>
                </p>
              </div>
              <button
                className={`btn w-full ${isOwner ? "btn-disabled" : "btn-primary"}`}
                disabled={userLoading || isOwner}
                onClick={handleBooking}
                type="button"
              >
                {isOwner
                  ? "This is your listing"
                  : userLoading
                    ? "Checking your account..."
                    : "Book Workspace Now"}
              </button>
              <p className="text-center text-xs text-base-content/60">
                You can review booking details before confirming.
              </p>
            </div>
          </div>
        </aside>
      </div>

      <BookingModal
        onClose={() => setBookingOpen(false)}
        open={bookingOpen}
        studio={studio}
      />
    </section>
  );
}
