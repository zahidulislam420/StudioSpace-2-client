"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { toast } from "react-hot-toast";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import { Brand } from "@/components/layout/Brand";

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/studios", label: "Explore Studios" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About Us" },
] as const;

const categories = [
  { label: "Photo Studios", value: "photo-studios" },
  { label: "Sound Stages", value: "sound-stages" },
  { label: "Podcast Rooms", value: "podcast-rooms" },
  { label: "Music Suites", value: "music-suites" },
  { label: "Art Workshops", value: "art-workshops" },
] as const;

const socialLinks = [
  { href: "https://x.com", label: "X", Icon: FaXTwitter },
  { href: "https://facebook.com", label: "Facebook", Icon: FaFacebookF },
  { href: "https://instagram.com", label: "Instagram", Icon: FaInstagram },
  { href: "https://linkedin.com", label: "LinkedIn", Icon: FaLinkedinIn },
] as const;

export function Footer() {
  const [email, setEmail] = useState("");

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Enter a valid email address to subscribe.");
      return;
    }

    toast.success("Thanks for subscribing to StudioSpace updates.");
    setEmail("");
  }

  return (
    <footer className="border-t border-base-300 bg-base-200/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-8">
        <div className="space-y-4 md:col-span-2 lg:col-span-2">
          <Brand />
          <p className="max-w-sm text-sm leading-6 text-base-content/70">
            We make it easier for creative people to find and book inspiring
            independent workspaces.
          </p>
          <div className="flex items-center gap-2">
            {socialLinks.map(({ href, label, Icon }) => (
              <a
                aria-label={label}
                className="btn btn-circle btn-ghost btn-sm"
                href={href}
                key={label}
                rel="noreferrer"
                target="_blank"
              >
                <Icon aria-hidden="true" size={17} />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Quick links">
          <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider">
            Quick links
          </h2>
          <ul className="space-y-3 text-sm text-base-content/70">
            {footerLinks.map(({ href, label }) => (
              <li key={href}>
                <Link className="transition-colors hover:text-primary" href={href}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Popular studio categories">
          <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider">
            Popular spaces
          </h2>
          <ul className="space-y-3 text-sm text-base-content/70">
            {categories.map(({ label, value }) => (
              <li key={value}>
                <Link
                  className="transition-colors hover:text-primary"
                  href={`/studios?category=${value}`}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider">
            Studio notes
          </h2>
          <p className="mb-4 text-sm leading-6 text-base-content/70">
            Get occasional updates about new spaces and creative communities.
          </p>
          <form className="space-y-2" onSubmit={handleSubscribe}>
            <label className="sr-only" htmlFor="newsletter-email">
              Email address
            </label>
            <input
              autoComplete="email"
              className="input input-bordered w-full"
              id="newsletter-email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
            <button className="btn btn-primary w-full" type="submit">
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-base-300">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-sm text-base-content/60 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>
            © {new Date().getFullYear()} StudioSpace. All rights reserved.
          </p>
          <div className="flex gap-5">
            <Link className="hover:text-primary" href="/privacy">
              Privacy
            </Link>
            <Link className="hover:text-primary" href="/terms">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
