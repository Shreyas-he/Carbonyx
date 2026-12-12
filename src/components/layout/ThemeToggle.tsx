"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isLight ? "Switch to Zen Linen Dark" : "Switch to Zen Linen Light"}
      aria-label={isLight ? "Switch to Zen Linen Dark" : "Switch to Zen Linen Light"}
      className="inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-border bg-card/80 px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent transition-colors cursor-pointer"
    >
      {isLight ? (
        <>
          <Moon className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="hidden sm:inline">Dark</span>
        </>
      ) : (
        <>
          <Sun className="h-3.5 w-3.5 text-primary" />
          <span className="hidden sm:inline">Linen</span>
        </>
      )}
    </button>
  );
}
