"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { authClient } from "@/lib/auth-client";
import { issueAuthToken } from "@/lib/auth-token";

interface LoginFormProps {
  redirectTo: string;
}

function getSafeRedirectPath(redirectTo: string): string {
  try {
    const target = new URL(redirectTo, window.location.origin);

    if (target.origin !== window.location.origin) {
      return "/";
    }

    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return "/";
  }
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submissionType, setSubmissionType] = useState<
    "email" | "google" | null
  >(null);
  const [formError, setFormError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setSubmissionType("email");

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        const message = result.error.message || "Unable to sign in.";
        setFormError(message);
        toast.error(message);
        return;
      }

      await issueAuthToken();
      toast.success("Welcome back.");
      router.push(getSafeRedirectPath(redirectTo));
    } catch (error) {
      console.error("Login failed.", error);
      const message =
        error instanceof Error
          ? error.message
          : "Login failed. Please check your details and try again.";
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
        <label className="label" htmlFor="login-email">
          <span className="label-text">Email</span>
        </label>
        <input
          autoComplete="email"
          className="input input-bordered w-full"
          id="login-email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </div>
      <div>
        <label className="label" htmlFor="login-password">
          <span className="label-text">Password</span>
        </label>
        <input
          autoComplete="current-password"
          className="input input-bordered w-full"
          id="login-password"
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
      </div>

      <div className="text-right">
        <button
          className="text-sm font-medium text-primary hover:underline"
          disabled={submissionType !== null}
          onClick={() =>
            toast(
              "Use the sign-in method you registered with. For more help, contact the StudioSpace administrator.",
            )
          }
          type="button"
        >
          Forgot Password?
        </button>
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
        {submissionType === "email" ? "Signing in…" : "Login"}
      </button>

      <div className="divider text-xs text-base-content/50">OR</div>

      <GoogleSignInButton
        disabled={submissionType !== null}
        isLoading={submissionType === "google"}
        onClick={handleGoogleSignIn}
      />

      <p className="text-center text-sm text-base-content/70">
        New to StudioSpace?{" "}
        <Link className="font-semibold text-primary hover:underline" href="/register">
          Register
        </Link>
      </p>
    </form>
  );
}
