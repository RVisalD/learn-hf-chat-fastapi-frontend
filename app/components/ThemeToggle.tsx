"use client";

import { useEffect, useState } from "react";

const themes = {
  light: "light",
  dark: "dark",
} as const;

type Theme = (typeof themes)[keyof typeof themes];

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(themes.light);

  useEffect(() => {
    const nextTheme = (localStorage.getItem("theme") as Theme) ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? themes.dark : themes.light);
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === themes.dark);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === themes.dark ? themes.light : themes.dark;
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === themes.dark);
    localStorage.setItem("theme", nextTheme);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
    >
      {theme === themes.dark ? "Switch to Light" : "Switch to Dark"}
    </button>
  );
}
