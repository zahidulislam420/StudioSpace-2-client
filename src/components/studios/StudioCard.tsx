import Link from "next/link";
import { FiMapPin, FiStar } from "react-icons/fi";
import { WishlistButton } from "@/components/studios/WishlistButton";
import type { Studio } from "@/types";

interface StudioCardProps {
  studio: Studio;
  onSavedChange?: (saved: boolean) => void;
}

export function StudioCard({ studio, onSavedChange }: StudioCardProps) {
  const title = studio.title?.trim() || studio.name?.trim() || "Studio";
  const image = studio.image || studio.featuredImage || "";
  const rating = studio.rating ?? 0;
  const formattedRate = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(studio.hourlyRate);
  const formattedLocation =
    typeof studio.location === "string"
      ? studio.location
      : [studio.location.city, studio.location.state]
            .filter(Boolean)
            .join(", ") || studio.location.address;

  return (
    <article className="card h-full overflow-hidden border border-base-300 bg-base-100 shadow-sm transition-shadow hover:shadow-lg">
      <figure className="relative aspect-[4/3] w-full overflow-hidden bg-base-200">
        <img
          alt={title}
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          loading="lazy"
          src={image}
        />
        <WishlistButton
          className="absolute right-3 top-3 z-10"
          onSavedChange={onSavedChange}
          studioId={studio._id}
          studioTitle={title}
        />
      </figure>
      <div className="card-body flex flex-1 gap-3 p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="badge badge-outline max-w-[70%] truncate border-primary/50 text-primary">
            {studio.category}
          </span>
          <span className="badge gap-1 border-0 bg-primary/15 font-semibold text-base-content">
            <FiStar aria-hidden="true" className="fill-primary text-primary" />
            {studio.rating == null ? "New" : rating.toFixed(1)}
          </span>
        </div>
        <h3 className="line-clamp-2 min-h-14 font-display text-lg font-semibold leading-7">
          {title}
        </h3>
        <p className="flex min-h-6 items-center gap-1.5 truncate text-sm text-base-content/70">
          <FiMapPin aria-hidden="true" className="shrink-0 text-primary" />
          <span className="truncate">{formattedLocation}</span>
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-base-300 pt-4">
          <p className="font-semibold">
            ${formattedRate} <span className="text-sm font-normal text-base-content/70">/ hr</span>
          </p>
          <Link className="btn btn-primary btn-sm" href={`/studios/${studio._id}`}>
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
