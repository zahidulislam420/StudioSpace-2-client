import Link from "next/link";
import { FiAperture } from "react-icons/fi";

interface BrandProps {
  className?: string;
}

export function Brand({ className = "" }: BrandProps) {
  return (
    <Link
      aria-label="StudioSpace home"
      className={`inline-flex shrink-0 items-center gap-2.5 ${className}`}
      href="/"
    >
      <FiAperture aria-hidden="true" className="text-primary" size={27} />
      <span className="font-display text-xl font-semibold tracking-tight">
        StudioSpace
      </span>
    </Link>
  );
}
