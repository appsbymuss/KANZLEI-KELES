import { Logo as BrandLogo } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";

interface LogoProps {
  variant?: "light" | "dark";
  className?: string;
  ariaLabel?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

/**
 * Logo component for use in Header, Footer, and other UI locations.
 * Uses the shared brand Logo component with CSS variable color control.
 *
 * - `dark` (default): Uses cream (#F2EBE3) + gold (#AE9772) via CSS variables.
 *   For light / cream backgrounds.
 * - `light`: Uses cream (#F2EBE3) + gold (#AE9772) via CSS variables.
 *   For dark / navy sections (header, footer) where the dark mark would not be
 *   readable against #0F2037.
 *
 * Both variants now use the same inline SVG with CSS variable colors for consistency.
 * The original SVG files in /public remain untouched for favicon, OG and structured data.
 */
export function Logo({
  variant = "dark",
  className,
  ariaLabel = "Kanzlei Keles",
  size = "md",
}: LogoProps) {
  // Both variants use the same colors now (cream + gold) since the inline SVG
  // is designed for dark backgrounds. The old "dark" variant used the dark SVG
  // which had navy paths - not visible on navy.
  const style: React.CSSProperties & Record<string, string> = {
    "--logo-k": "#F2EBE3",
    "--logo-accent": "#AE9772",
  };

  return (
    <BrandLogo
      size={size}
      className={cn("shrink-0", className)}
      ariaLabel={ariaLabel}
      variant={variant}
      style={style}
    />
  );
}
