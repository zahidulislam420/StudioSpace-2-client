import { FiAperture } from "react-icons/fi";

interface SpinnerProps {
  label?: string;
  className?: string;
}

export function Spinner({
  label = "Loading StudioSpace",
  className = "",
}: SpinnerProps) {
  return (
    <div
      aria-label={label}
      className={`inline-flex items-center gap-3 text-sm text-base-content/70 ${className}`}
      role="status"
    >
      <FiAperture
        aria-hidden="true"
        className="animate-spin text-primary"
        size={28}
      />
      <span>{label}</span>
    </div>
  );
}
