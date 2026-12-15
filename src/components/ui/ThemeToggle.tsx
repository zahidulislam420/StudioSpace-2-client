"use client";

import { useEffect, useState } from "react";
import { FiMoon, FiSun } from "react-icons/fi";

type StudioTheme = "studio-light" | "studio-dark";

const THEME_STORAGE_KEY = "studiospace-theme";

function isStudioTheme(theme: string | undefined): theme is StudioTheme {
  return theme === "studio-light" || theme === "studio-dark";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<StudioTheme>("studio-dark");

  useEffect(() => {
    const activeTheme = document.documentElement.dataset.theme;

    if (isStudioTheme(activeTheme)) {
      setTheme(activeTheme);
    }
  }, []);

  function toggleTheme() {
    const nextTheme: StudioTheme =
      theme === "studio-dark" ? "studio-light" : "studio-dark";

    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);
  }

  const nextTheme = theme === "studio-dark" ? "studio-light" : "studio-dark";
  const nextThemeLabel = nextTheme.replace("studio-", "");

  return (
    <button
      aria-label={`Switch to ${nextThemeLabel} theme`}
      aria-pressed={theme === "studio-dark"}
      className="btn btn-circle btn-ghost"
      onClick={toggleTheme}
      title={`Switch to ${nextThemeLabel} theme`}
      type="button"
    >
      {theme === "studio-dark" ? (
        <FiSun aria-hidden="true" size={20} />
      ) : (
        <FiMoon aria-hidden="true" size={20} />
      )}
    </button>
  );
}
