"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { authClient } from "@/lib/auth-client";

const passwordRules = [
  { label: "At least 6 characters", test: (value: string) => value.length >= 6 },
  { label: "One uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { label: "One lowercase letter", test: (value: string) => /[a-z]/.test(value) },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [password, setPassword] = useState("");
  const [submissionType, setSubmissionType] = useState<
    "email" | "google" | null
  >(null);
  const [formError, setFormError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const failingRules = passwordRules.filter((rule) => !rule.test(password));
    if (failingRules.length > 0) {
      const message = `Password must include: ${failingRules
        .map((rule) => rule.label.toLowerCase())
        .join(", ")}.`;
      setFormError(message);
      toast.error("Please meet all password requirements.");
      return;
    }

    setSubmissionType("email");

    try {
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: photoURL.trim() || undefined,
      });

      if (result.error) {
        const message = result.error.message || "Unable to create your account.";
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Your account is ready. Sign in to continue.");
      router.push("/login");
    } catch (error) {
      console.error("Registration failed.", error);
      const message = "Registration failed. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmissionType(null);
    }
  }

  async function handleGoogleSignIn() {
    setFormError("");
    setSubmissionType("google");

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (result.error) {
        const message = result.error.message || "Google sign-in failed.";
        setFormError(message);
        toast.error(message);
        setSubmissionType(null);
      }
    } catch (error) {
      console.error("Google sign-in failed.", error);
      const message = "Google sign-in failed. Please try again.";
      setFormError(message);
      toast.error(message);
      setSubmissionType(null);
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div>
        <label className="label" htmlFor="register-name">
          <span className="label-text">Name</span>
        </label>
        <input
          autoComplete="name"
          className="input input-bordered w-full"
          id="register-name"
          onChange={(event) => setName(event.target.value)}
          required
          type="text"
          value={name}
        />
      </div>
      <div>
        <label className="label" htmlFor="register-email">
          <span className="label-text">Email</span>
        </label>
        <input
          autoComplete="email"
          className="input input-bordered w-full"
          id="register-email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </div>
      <div>
        <label className="label" htmlFor="register-photo">
          <span className="label-text">Photo URL</span>
          <span className="label-text-alt">Optional</span>
        </label>
        <input
          className="input input-bordered w-full"
          id="register-photo"
          onChange={(event) => setPhotoURL(event.target.value)}
          placeholder="https://example.com/photo.jpg"
          type="url"
          value={photoURL}
        />
      </div>
      <div>
        <label className="label" htmlFor="register-password">
          <span className="label-text">Password</span>
        </label>
        <input
          autoComplete="new-password"
          className="input input-bordered w-full"
          id="register-password"
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
          aria-describedby="register-password-rules"
        />
        <ul
          aria-live="polite"
          className="mt-3 space-y-1 text-sm"
          id="register-password-rules"
        >
          {passwordRules.map(({ label, test }) => {
            const isValid = test(password);

            return (
              <li
                className={isValid ? "text-success" : "text-base-content/60"}
                key={label}
              >
                <span aria-hidden="true">{isValid ? "✓" : "○"}</span>{" "}
                {label}
              </li>
            );
          })}
        </ul>
      </div>

      {formError && (
        <p className="alert alert-error py-3 text-sm" role="alert">
          {formError}
        </p>
      )}

      <button
        className="btn btn-primary w-full"
        disabled={submissionType !== null}
        type="submit"
      >
        {submissionType === "email" ? "Creating account…" : "Register"}
      </button>

      <div className="divider text-xs text-base-content/50">OR</div>

      <GoogleSignInButton
        disabled={submissionType !== null}
        isLoading={submissionType === "google"}
        onClick={handleGoogleSignIn}
      />

      <p className="text-center text-sm text-base-content/70">
        Already have an account?{" "}
        <Link className="font-semibold text-primary hover:underline" href="/login">
          Login
        </Link>
      </p>
    </form>
  );
}
