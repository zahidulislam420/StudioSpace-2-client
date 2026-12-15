import type { ReactNode } from "react";

interface AuthPageShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthPageShell({
  title,
  description,
  children,
}: AuthPageShellProps) {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-14 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-base-300 bg-base-200/55 p-6 shadow-xl sm:p-8">
        <header className="mb-7 text-center">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-base-content/70">
            {description}
          </p>
        </header>
        {children}
      </div>
    </section>
  );
}
