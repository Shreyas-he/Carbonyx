import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  subtitle?: string;
}

/**
 * Editorial slab-serif wordmark for Carbonnyx matching the bold flared-serif display style.
 */
export function BrandLogo({ className, size = "md", subtitle }: BrandLogoProps) {
  const sizeClass =
    size === "sm"
      ? "text-[18px]"
      : size === "lg"
        ? "text-[24px]"
        : "text-[21px]";

  return (
    <span className={cn("inline-flex flex-col leading-none select-none", className)}>
      <span
        style={{
          fontFamily:
            '"Rockwell", "Roboto Slab", "Arvo", "Clarendon", "Book Antiqua", Georgia, serif',
          fontWeight: 700,
          letterSpacing: "-0.025em",
        }}
        className={cn("text-foreground tracking-tight", sizeClass)}
      >
        Carbonnyx
      </span>
      {subtitle && (
        <span className="text-[9.5px] font-sans font-medium uppercase tracking-[0.16em] text-muted-foreground mt-1">
          {subtitle}
        </span>
      )}
    </span>
  );
}
