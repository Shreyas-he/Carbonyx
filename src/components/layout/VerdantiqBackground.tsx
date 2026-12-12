"use client";

import React from "react";
import Waves from "@/components/ui/Waves";

/**
 * Full-viewport ambient WebGL2 wave background styled to Verdantiq's forest-green palette.
 * Uses pointer-events-none so foreground UI remains clickable while window-level pointer/ripple events stay active.
 */
export function VerdantiqBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      <Waves
        lineColor="#1C4D3A"
        accentColor="#20C982"
        backgroundColor="#071A14"
        spacing={16}
        lineWidth={1}
        amplitude={26}
        scale={1.15}
        twist={1}
        speed={0.65}
        mouseRadius={175}
        mouseStrength={0.9}
        fade={0.35}
        opacity={0.45}
      />
    </div>
  );
}
