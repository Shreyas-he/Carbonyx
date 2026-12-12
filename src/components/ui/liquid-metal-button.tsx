"use client";

import {
  getShaderColorFromString,
  liquidMetalFragmentShader,
  ShaderMount,
} from "@paper-design/shaders";
import { Sparkles } from "lucide-react";
import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { cn } from "@/lib/utils";

export interface LiquidMetalButtonProps {
  label?: string;
  onClick?: () => void;
  viewMode?: "text" | "icon";
  themeVariant?: "theme" | "black";
  icon?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  width?: number;
}

export function LiquidMetalButton({
  label = "Get Started",
  onClick,
  viewMode = "text",
  themeVariant = "theme",
  icon,
  className,
  disabled = false,
  type = "button",
  width: explicitWidth,
}: LiquidMetalButtonProps) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const isBlack = themeVariant === "black";

  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);
  const shaderRef = useRef<HTMLDivElement>(null);
  const shaderMount = useRef<ShaderMount | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rippleId = useRef(0);
  const isHoveredRef = useRef(false);

  const dimensions = useMemo(() => {
    if (viewMode === "icon") {
      return {
        width: 44,
        height: 44,
        innerWidth: 40,
        innerHeight: 40,
        shaderWidth: 44,
        shaderHeight: 44,
      };
    }
    const computedWidth =
      explicitWidth ?? Math.max(142, Math.min(260, label.length * 8 + 48));
    return {
      width: computedWidth,
      height: 44,
      innerWidth: computedWidth - 4,
      innerHeight: 40,
      shaderWidth: computedWidth,
      shaderHeight: 44,
    };
  }, [viewMode, explicitWidth, label.length]);

  useEffect(() => {
    const styleId = "shader-canvas-style-exploded";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = `
        .shader-container-exploded canvas {
          width: 100% !important;
          height: 100% !important;
          display: block !important;
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          border-radius: 100px !important;
        }
        @keyframes liquid-ripple-animation {
          0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 0.6;
          }
          100% {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }

    if (shaderRef.current) {
      shaderMount.current?.dispose();
      try {
        shaderMount.current = new ShaderMount(
          shaderRef.current,
          liquidMetalFragmentShader,
          isBlack
            ? {
                u_repetition: 4,
                u_softness: 0.5,
                u_shiftRed: 0.3,
                u_shiftBlue: 0.3,
                u_distortion: 0,
                u_contour: 0,
                u_angle: 45,
                u_scale: 8,
                u_shape: 1,
                u_offsetX: 0.1,
                u_offsetY: -0.1,
                u_isImage: false,
              }
            : {
                u_colorBack: getShaderColorFromString(isLight ? "#D8D2C4" : "#1C1C1C"),
                u_colorTint: getShaderColorFromString(isLight ? "#5E7A6B" : "#8FB8A2"),
                u_repetition: 4,
                u_softness: 0.55,
                u_shiftRed: 0.15,
                u_shiftBlue: 0.15,
                u_distortion: 0,
                u_contour: 0,
                u_angle: 45,
                u_scale: 8,
                u_shape: 1,
                u_offsetX: 0.1,
                u_offsetY: -0.1,
                u_isImage: false,
              },
          undefined,
          0.6
        );
      } catch (error) {
        console.error("Failed to initialize LiquidMetal shader:", error);
      }
    }

    return () => {
      shaderMount.current?.dispose();
      shaderMount.current = null;
    };
  }, [isLight, isBlack]);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    setIsHovered(true);
    shaderMount.current?.setSpeed(1);
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    setIsHovered(false);
    setIsPressed(false);
    shaderMount.current?.setSpeed(0.6);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (shaderMount.current) {
      shaderMount.current.setSpeed(2.4);
      setTimeout(() => {
        shaderMount.current?.setSpeed(isHoveredRef.current ? 1 : 0.6);
      }, 300);
    }

    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const ripple = { x, y, id: rippleId.current++ };
      setRipples((prev) => [...prev, ripple]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
      }, 600);
    }

    onClick?.();
  };

  const innerSurface = isBlack
    ? "linear-gradient(180deg, #202020 0%, #000000 100%)"
    : isLight
      ? "linear-gradient(180deg, #F4EFE4 0%, #E6E4D7 100%)"
      : "linear-gradient(180deg, #2A2A2A 0%, #1C1C1C 100%)";

  const labelColor = isBlack ? "#C8C8C8" : isLight ? "#1E1E1E" : "#E8E3DA";

  const outerShadow = isBlack
    ? isPressed
      ? "0px 0px 0px 1px rgba(0, 0, 0, 0.5), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)"
      : isHovered
        ? "0px 0px 0px 1px rgba(0, 0, 0, 0.4), 0px 12px 6px 0px rgba(0, 0, 0, 0.05), 0px 8px 5px 0px rgba(0, 0, 0, 0.1), 0px 4px 4px 0px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.2)"
        : "0px 0px 0px 1px rgba(0, 0, 0, 0.3), 0px 36px 14px 0px rgba(0, 0, 0, 0.02), 0px 20px 12px 0px rgba(0, 0, 0, 0.08), 0px 9px 9px 0px rgba(0, 0, 0, 0.12), 0px 2px 5px 0px rgba(0, 0, 0, 0.15)"
    : isPressed
    ? isLight
      ? "0px 0px 0px 1px rgba(46, 46, 46, 0.35), 0px 1px 2px rgba(30, 30, 30, 0.2)"
      : "0px 0px 0px 1px rgba(209, 207, 192, 0.3), 0px 1px 2px rgba(0, 0, 0, 0.4)"
    : isHovered
      ? isLight
        ? "0px 0px 0px 1px rgba(46, 46, 46, 0.28), 0px 8px 18px -4px rgba(30, 30, 30, 0.16)"
        : "0px 0px 0px 1px rgba(209, 207, 192, 0.25), 0px 8px 18px -4px rgba(0, 0, 0, 0.45)"
      : isLight
        ? "0px 0px 0px 1px rgba(46, 46, 46, 0.2), 0px 4px 10px -2px rgba(30, 30, 30, 0.1)"
        : "0px 0px 0px 1px rgba(209, 207, 192, 0.18), 0px 4px 10px -2px rgba(0, 0, 0, 0.35)";

  return (
    <div
      className={cn(
        "relative inline-block select-none",
        disabled && "opacity-50 pointer-events-none",
        className
      )}
    >
      <div style={{ perspective: "1000px", perspectiveOrigin: "50% 50%" }}>
        <div
          style={{
            position: "relative",
            width: `${dimensions.width}px`,
            height: `${dimensions.height}px`,
            transformStyle: "preserve-3d",
            transition:
              "all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.35s ease, height 0.35s ease",
          }}
        >
          {/* Foreground Label / Icon */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              paddingInline: viewMode === "icon" ? 0 : "14px",
              transformStyle: "preserve-3d",
              transform: "translateZ(20px)",
              zIndex: 30,
              pointerEvents: "none",
              color: labelColor,
            }}
          >
            {viewMode === "icon" ? (
              icon ?? <Sparkles size={16} />
            ) : (
              <>
                {icon}
                <span
                  style={{
                    fontSize: "13px",
                    color: labelColor,
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                  }}
                >
                  {label}
                </span>
              </>
            )}
          </div>

          {/* Inner Zen Linen Pill */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transformStyle: "preserve-3d",
              transform: `translateZ(10px) ${isPressed ? "translateY(1px) scale(0.985)" : "translateY(0) scale(1)"}`,
              transition: "transform 0.2s ease",
              zIndex: 20,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                width: `${dimensions.innerWidth}px`,
                height: `${dimensions.innerHeight}px`,
                margin: "2px",
                borderRadius: "100px",
                background: innerSurface,
                boxShadow: isPressed
                  ? "inset 0px 2px 4px rgba(0, 0, 0, 0.18)"
                  : "inset 0px 1px 0px rgba(255, 255, 255, 0.35)",
                transition: "box-shadow 0.15s ease, background 0.25s ease",
              }}
            />
          </div>

          {/* Liquid Metal Shader Rim */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transformStyle: "preserve-3d",
              transform: `translateZ(0px) ${isPressed ? "translateY(1px) scale(0.985)" : "translateY(0) scale(1)"}`,
              transition: "transform 0.2s ease",
              zIndex: 10,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                height: `${dimensions.height}px`,
                width: `${dimensions.width}px`,
                borderRadius: "100px",
                boxShadow: outerShadow,
                transition: "box-shadow 0.2s ease",
                background: "transparent",
              }}
            >
              <div
                ref={shaderRef}
                className="shader-container-exploded"
                style={{
                  borderRadius: "100px",
                  overflow: "hidden",
                  position: "relative",
                  width: `${dimensions.shaderWidth}px`,
                  maxWidth: `${dimensions.shaderWidth}px`,
                  height: `${dimensions.shaderHeight}px`,
                }}
              />
            </div>
          </div>

          {/* Interactive Hit Target */}
          <button
            ref={buttonRef}
            type={type}
            disabled={disabled}
            onClick={handleClick}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseDown={() => setIsPressed(true)}
            onMouseUp={() => setIsPressed(false)}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              background: "transparent",
              border: "none",
              cursor: disabled ? "not-allowed" : "pointer",
              outline: "none",
              zIndex: 40,
              transformStyle: "preserve-3d",
              transform: "translateZ(25px)",
              overflow: "hidden",
              borderRadius: "100px",
            }}
            aria-label={label}
          >
            {ripples.map((ripple) => (
              <span
                key={ripple.id}
                style={{
                  position: "absolute",
                  left: `${ripple.x}px`,
                  top: `${ripple.y}px`,
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background: isLight
                    ? "radial-gradient(circle, rgba(45, 106, 79, 0.35) 0%, rgba(45, 106, 79, 0) 70%)"
                    : "radial-gradient(circle, rgba(209, 207, 192, 0.4) 0%, rgba(209, 207, 192, 0) 70%)",
                  pointerEvents: "none",
                  animation: "liquid-ripple-animation 0.6s ease-out",
                }}
              />
            ))}
          </button>
        </div>
      </div>
    </div>
  );
}
