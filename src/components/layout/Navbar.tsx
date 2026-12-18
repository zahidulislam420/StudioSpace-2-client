"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { FiAperture, FiMenu } from "react-icons/fi";
import { Brand } from "@/components/layout/Brand";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { authClient } from "@/lib/auth-client";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/studios", label: "Explore Studios" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About Us" },
] as const;

const accountLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/add-studio", label: "Add New Studio" },
  { href: "/my-listings", label: "My Studio Listings" },
  { href: "/my-bookings", label: "My Bookings" },
  { href: "/wishlist", label: "Saved Studios" },
] as const;

function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useCurrentUser();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleLogout() {
    setIsSigningOut(true);

    try {
      const [tokenResult, signOutResult] = await Promise.allSettled([
        fetch("/api/token", { method: "DELETE" }),
        authClient.signOut(),
      ]);

      if (signOutResult.status === "rejected") {
        throw signOutResult.reason;
      }

      if (signOutResult.value.error) {
        toast.error(signOutResult.value.error.message || "Unable to sign out.");
        return;
      }

      if (tokenResult.status === "rejected" || !tokenResult.value.ok) {
        console.error(
          "Unable to clear the server auth token.",
          tokenResult.status === "rejected"
            ? tokenResult.reason
            : tokenResult.value.status,
        );
        toast.error(
          "You have been signed out, but the server session could not be cleared.",
        );
      } else {
        toast.success("You have been signed out.");
      }
      router.push("/");
    } catch (error) {
      console.error("Sign out failed.", error);
      toast.error("Unable to sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-base-300/70 bg-base-100/85 backdrop-blur-xl">
      <div className="navbar mx-auto min-h-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="navbar-start gap-2">
          <details className="dropdown dropdown-start lg:hidden">
            <summary
              aria-label="Open navigation menu"
              className="btn btn-ghost btn-square list-none"
            >
              <FiMenu aria-hidden="true" size={22} />
            </summary>
            <ul
              className="menu dropdown-content z-10 mt-3 w-64 rounded-box border border-base-300 bg-base-100 p-3 shadow-xl"
            >
              <li className="mb-1 border-b border-base-300 pb-2">
                <Link className="font-display font-semibold" href="/">
                  <FiAperture aria-hidden="true" className="text-primary" />
                  StudioSpace
                </Link>
              </li>
              {publicLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    aria-current={isActivePath(pathname, href) ? "page" : undefined}
                    className={
                      isActivePath(pathname, href)
                        ? "active text-primary"
                        : undefined
                    }
                    href={href}
                    onClick={(event) => {
                      const menu = event.currentTarget.closest("details");
                      if (menu) menu.open = false;
                    }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
              {!loading && (
                <li className="mt-2 border-t border-base-300 pt-2">
                  {user ? (
                    <>
                      {accountLinks.map(({ href, label }) => (
                        <Link
                          href={href}
                          key={href}
                          onClick={(event) => {
                            const menu = event.currentTarget.closest("details");
                            if (menu) menu.open = false;
                          }}
                        >
                          {label}
                        </Link>
                      ))}
                      <button
                        className="w-full"
                        disabled={isSigningOut}
                        onClick={handleLogout}
                        type="button"
                      >
                        {isSigningOut ? "Signing out…" : "Logout"}
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={(event) => {
                          const menu = event.currentTarget.closest("details");
                          if (menu) menu.open = false;
                        }}
                      >
                        Login
                      </Link>
                      <Link
                        href="/register"
                        onClick={(event) => {
                          const menu = event.currentTarget.closest("details");
                          if (menu) menu.open = false;
                        }}
                      >
                        Register
                      </Link>
                    </>
                  )}
                </li>
              )}
            </ul>
          </details>
          <Brand />
        </div>

        <nav
          aria-label="Main navigation"
          className="navbar-center hidden lg:flex"
        >
          <ul className="flex items-center gap-1">
            {publicLinks.map(({ href, label }) => {
              const active = isActivePath(pathname, href);

              return (
                <li key={href}>
                  <Link
                    aria-current={active ? "page" : undefined}
                    className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:text-primary ${
                      active
                        ? "text-primary after:absolute after:inset-x-3 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-primary"
                        : "text-base-content/75"
                    }`}
                    href={href}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="navbar-end gap-1 sm:gap-2">
          <ThemeToggle />
          {!loading &&
            (user ? (
              <div className="dropdown dropdown-end hidden sm:block">
                <button
                  aria-label={`Open ${user.name}'s account menu`}
                  className="btn btn-ghost btn-circle avatar"
                  tabIndex={0}
                  type="button"
                >
                  <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-primary font-semibold text-primary-content">
                    {user.image ? (
                      // The user image is supplied dynamically by the account provider.
                      <span
                        aria-label={user.name}
                        className="h-full w-full bg-cover bg-center"
                        role="img"
                        style={{ backgroundImage: `url("${user.image}")` }}
                      />
                    ) : (
                      getInitials(user.name || user.email)
                    )}
                  </span>
                </button>
                <ul className="menu dropdown-content z-10 mt-3 w-60 rounded-box border border-base-300 bg-base-100 p-3 shadow-xl">
                  <li className="menu-title px-3 py-2 text-base-content">
                    {user.name}
                  </li>
                  {accountLinks.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href}>{label}</Link>
                    </li>
                  ))}
                  <li className="mt-1 border-t border-base-300 pt-1">
                    <button
                      className="w-full"
                      disabled={isSigningOut}
                      onClick={handleLogout}
                      type="button"
                    >
                      {isSigningOut ? "Signing out…" : "Logout"}
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link className="btn btn-ghost btn-sm" href="/login">
                  Login
                </Link>
                <Link className="btn btn-primary btn-sm" href="/register">
                  Register
                </Link>
              </div>
            ))}
        </div>
      </div>
    </header>
  );
}
