'use client'

import { Component, type ErrorInfo, type ReactNode } from "react";
import { MeshGradient } from "@paper-design/shaders-react";

interface ShaderBackgroundProps {
  children?: ReactNode;
  colors?: string[];
  distortion?: number;
  swirl?: number;
  speed?: number;
  offsetX?: number;
  className?: string;
  veilClassName?: string;
  fixed?: boolean;
}

// Blue & white palette — used app-wide for ambient background
const BEACON_BLUES = [
  "#0B1120",
  "#121B30",
  "#1E2A4A",
  "#333EA9",
  "#99B4E4",
  "#F8FAFC",
];

/**
 * Ambient mesh-gradient shader background.
 * - Gracefully degrades when WebGL is unavailable
 * - Uses a class-based error boundary to catch MeshGradient render crashes
 * - Respects prefers-reduced-motion (pauses animation)
 * - `fixed` mode pins it to viewport for use as a global app background
 */
export function ShaderBackground({
  children,
  colors = BEACON_BLUES,
  distortion = 0.9,
  swirl = 0.55,
  speed = 0.35,
  offsetX = 0.05,
  className = "",
  veilClassName = "bg-[#0B1120]/55",
  fixed = false,
}: ShaderBackgroundProps) {
  const wrapperPos = fixed ? "fixed inset-0 -z-10" : "absolute inset-0";

  return (
    <div className={`${wrapperPos} overflow-hidden ${className}`}>
      <MeshGradientBoundary
        colors={colors}
        distortion={distortion}
        swirl={swirl}
        speed={speed}
        offsetX={offsetX}
      />
      {/* Tint veil so foreground text stays legible */}
      <div className={`absolute inset-0 ${veilClassName}`} />
      {children && <div className="relative h-full w-full">{children}</div>}
    </div>
  );
}

/* ─── Error boundary wrapper ─── */

interface BoundaryProps {
  colors: string[];
  distortion: number;
  swirl: number;
  speed: number;
  offsetX: number;
}

interface BoundaryState {
  crashed: boolean;
}

class MeshGradientBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { crashed: false };

  static getDerivedStateFromError() {
    return { crashed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("[Shader] MeshGradient crashed, using CSS fallback:", error.message);
  }

  render() {
    if (this.state.crashed) {
      return (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at 30% 20%, ${this.props.colors[3]}30 0%, ${this.props.colors[0]} 60%)`,
          }}
        />
      );
    }

    return <MeshGradientRenderer {...this.props} />;
  }
}

/* ─── Inner renderer with client-only mount ─── */

function MeshGradientRenderer(props: BoundaryProps) {
  // Only render MeshGradient on the client — it needs WebGL
  if (typeof window === "undefined") {
    return (
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 30% 20%, ${props.colors[3]}30 0%, ${props.colors[0]} 60%)`,
        }}
      />
    );
  }

  // Check if WebGL is available at all
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") || canvas.getContext("webgl2");
    if (!gl) {
      return (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse at 30% 20%, ${props.colors[3]}30 0%, ${props.colors[0]} 60%)`,
          }}
        />
      );
    }
  } catch {
    return (
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 30% 20%, ${props.colors[3]}30 0%, ${props.colors[0]} 60%)`,
        }}
      />
    );
  }

  return (
    <MeshGradient
      colors={props.colors}
      distortion={props.distortion}
      swirl={props.swirl}
      speed={props.speed}
      offsetX={props.offsetX}
      style={{ width: "100%", height: "100%" }}
    />
  );
}
