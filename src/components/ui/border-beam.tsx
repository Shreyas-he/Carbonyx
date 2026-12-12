"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface BorderBeamProps {
  className?: string;
  size?: number;
  duration?: number;
  delay?: number;
  borderWidth?: number;
  colorFrom?: string;
  colorVia?: string;
  colorTo?: string;
  strength?: number;
  active?: boolean;
}

/**
 * Animated perimeter light beam inspired by 21st.dev @hyperiux/components/border-beam,
 * tuned to Verdantiq's Zen Linen light & dark theme tokens.
 */
export function BorderBeam({
  className,
  size = 140,
  duration = 7.5,
  delay = 0,
  borderWidth = 1.5,
  colorFrom = "var(--beam-from)",
  colorVia = "var(--beam-via)",
  colorTo = "var(--beam-to)",
  strength = 0.85,
  active = true,
}: BorderBeamProps) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      style={
        {
          "--beam-duration": `${duration}s`,
          "--beam-delay": `-${delay}s`,
          borderWidth: `${borderWidth}px`,
          borderStyle: "solid",
          borderColor: "transparent",
          WebkitMask:
            "linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          mask: "linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)",
          maskComposite: "exclude",
        } as React.CSSProperties
      }
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit]",
        className
      )}
    >
      <div
        className="animate-border-beam absolute aspect-square rounded-full"
        style={
          {
            width: `${size}px`,
            offsetPath: "rect(0 auto auto 0 round var(--radius))",
            offsetAnchor: "50% 50%",
            opacity: strength,
            background: `linear-gradient(135deg, ${colorFrom}, ${colorVia}, ${colorTo}, transparent 75%)`,
          } as React.CSSProperties
        }
      />
    </div>
  );
}
