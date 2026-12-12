"use client";

import React from "react";
import Waves from "@/components/ui/Waves";
import { useTheme } from "@/components/layout/ThemeProvider";

/**
 * Full-viewport ambient WebGL2 wave background styled to the Zen Linen theme (Light & Dark).
 */
export function VerdantiqBackground() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      <Waves
        lineColor={isLight ? "#A79E8D" : "#3A3731"}
        accentColor={isLight ? "#2E2E2E" : "#D1CFC0"}
        backgroundColor={isLight ? "#E9E4D8" : "#141414"}
        lightMode={isLight}
        spacing={16}
        lineWidth={1}
        amplitude={24}
        scale={1.15}
        twist={1}
        speed={0.6}
        mouseRadius={175}
        mouseStrength={0.85}
        fade={0.35}
        opacity={isLight ? 0.36 : 0.42}
      />
    </div>
  );
}
