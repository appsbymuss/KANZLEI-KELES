import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export type AppIconProps = {
  icon: LucideIcon;
  size?: number;
  color?: string;
  strokeWidth?: number;
  className?: string;
  ariaLabel?: string;
};

export function AppIcon({
  icon: Icon,
  size = 20,
  color = "currentColor",
  strokeWidth = 1.75,
  className,
  ariaLabel,
}: AppIconProps) {
  return (
    <Icon
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      className={cn("shrink-0", className)}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      role={ariaLabel ? "img" : undefined}
    />
  );
}
