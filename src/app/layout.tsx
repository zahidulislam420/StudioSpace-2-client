import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { AuthTokenSync } from "@/components/layout/AuthTokenSync";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { WishlistProvider } from "@/components/providers/WishlistProvider";
import "./globals.css";

const headingFont = Space_Grotesk({
  variable: "--font-studio-heading",
  subsets: ["latin"],
});

const bodyFont = DM_Sans({
  variable: "--font-studio-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StudioSpace",
  description:
    "Discover and book independent creative studios for your next project.",
};

const themeInitializationScript = `(() => {
  const storageKey = "studiospace-theme";
  let theme = null;

  try {
    theme = localStorage.getItem(storageKey);
  } catch (error) {
    console.error("Unable to read the StudioSpace theme preference.", error);
  }

  if (theme !== "studio-light" && theme !== "studio-dark") {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "studio-dark"
      : "studio-light";
  }

  document.documentElement.dataset.theme = theme;
})();`;

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="studio-dark"
      suppressHydrationWarning
      className={`${headingFont.variable} ${bodyFont.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <WishlistProvider>
          <AuthTokenSync />
          <Navbar />
          <main className="flex min-h-screen flex-1 flex-col">{children}</main>
          <Footer />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "var(--color-base-200)",
                border: "1px solid var(--color-base-300)",
                color: "var(--color-base-content)",
              },
              success: {
                iconTheme: {
                  primary: "var(--color-primary)",
                  secondary: "var(--color-primary-content)",
                },
              },
            }}
          />
        </WishlistProvider>
        <Script id="studio-theme-init" strategy="beforeInteractive">
          {themeInitializationScript}
        </Script>
      </body>
    </html>
  );
}
