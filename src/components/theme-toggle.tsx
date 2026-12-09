"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Icon } from "./icons";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const gelap = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={mounted ? (gelap ? "Ganti ke mode terang" : "Ganti ke mode gelap") : "Ganti tema"}
      onClick={() => setTheme(gelap ? "light" : "dark")}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-2xl border border-line bg-surface/80 px-3 text-sm font-medium text-ink shadow-sm transition-[transform,background-color,color] duration-300 ease-out hover:-translate-y-0.5 hover:bg-ink hover:text-paper active:translate-y-0"
    >
      <Icon name={gelap ? "matahari" : "bulan"} />
      <span className="sr-only sm:not-sr-only">{mounted ? (gelap ? "Mode terang" : "Mode gelap") : "Tema"}</span>
    </button>
  );
}
