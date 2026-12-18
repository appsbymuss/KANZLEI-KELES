import Image from "next/image";
import { cn } from "@/lib/cn";

interface LogoProps {
  variant?: "light" | "dark";
  className?: string;
  ariaLabel?: string;
  size?: "sm" | "md" | "lg" | "xl";
  style?: React.CSSProperties;
}

/**
 * Logo rendered from the provided source file (public/logo.svg), used exactly
 * as provided — no redraw, recolor, stretch, or "improvement".
 *
 * - `dark` (default): public/logo.svg — dark mark (#1E2834) + gold accent (#A18555).
 *   For light / cream backgrounds.
 * - `light`: public/logo-light.svg — mark in cream (#F2EBE3), gold accent kept.
 *   For dark / navy sections (header, footer) where the dark mark would not be
 *   readable against #0F2037 (contrast ≈ 1:1).
 *
 * The SVG is resolution independent, so it stays sharp on retina screens.
 * width/height attributes reserve layout space and avoid cumulative layout shift.
 */
export function Logo({
  variant = "dark",
  className,
  ariaLabel = "Kanzlei Keles",
  size = "md",
  style,
}: LogoProps) {
  const sizeClasses = {
    sm: "h-8 w-auto max-w-32",
    md: "h-10 w-auto max-w-40 sm:h-12 sm:max-w-none",
    lg: "h-14 w-auto max-w-56 sm:h-16 sm:max-w-none",
    xl: "h-20 w-auto max-w-72 sm:h-24 sm:max-w-none",
  };

  return (
    <Image
      src={variant === "light" ? "/logo-light.svg" : "/logo.svg"}
      alt={ariaLabel}
      width={344}
      height={207}
      className={cn(sizeClasses[size], "shrink-0", className)}
      style={style}
    />
  );
}
