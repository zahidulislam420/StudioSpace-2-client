"use client";

import { FcGoogle } from "react-icons/fc";

interface GoogleSignInButtonProps {
  disabled: boolean;
  isLoading: boolean;
  onClick: () => void;
}

export function GoogleSignInButton({
  disabled,
  isLoading,
  onClick,
}: GoogleSignInButtonProps) {
  return (
    <button
      className="btn btn-outline w-full"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <FcGoogle aria-hidden="true" size={20} />
      {isLoading ? "Connecting to Google…" : "Continue with Google"}
    </button>
  );
}
