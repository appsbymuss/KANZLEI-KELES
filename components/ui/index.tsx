import Link from "next/link";
import type { ComponentProps, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
export { AppIcon } from "@/components/ui/AppIcon";
export { CornerMotif } from "@/components/ui/CornerMotif";
export { GrainOverlay } from "@/components/ui/GrainOverlay";
export { AnimatedLogo } from "@/components/ui/AnimatedLogo";
export { ServicesSlider } from "@/components/sections/ServicesSlider/ServicesSlider";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control border px-5 py-3 text-center text-sm font-semibold leading-5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-700 active:translate-y-px disabled:pointer-events-none disabled:opacity-60";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "border-champagne-600 bg-champagne-600 text-white hover:border-champagne-700 hover:bg-champagne-700",
  secondary:
    "border-champagne-600 bg-transparent text-champagne-700 hover:border-champagne-700 hover:bg-champagne-100",
  ghost:
    "border-transparent bg-transparent text-navy-900 hover:border-line hover:bg-neutral-100",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 py-2 text-sm",
  md: "min-h-11 px-5 py-3 text-sm",
  lg: "min-h-12 px-6 py-3 text-base",
};

export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(buttonBase, buttonVariants[variant], buttonSizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button className={buttonClass({ variant, size, className })} {...props} />
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonClass({ variant, size, className })} {...props} />
  );
}

export function Container({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "max-w-content mx-auto w-full px-5 sm:px-8 lg:px-12",
        className,
      )}
      {...props}
    />
  );
}

export function Section({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cn("py-16 sm:py-20 lg:py-24", className)}
      {...(props as HTMLAttributes<HTMLElement>)}
    />
  );
}

export function Heading({
  level = "h2",
  tone = "default",
  className,
  ...props
}: ComponentProps<"h2"> & {
  level?: "h1" | "h2" | "h3";
  tone?: "default" | "inverse";
}) {
  const Tag = level;
  const sizes = {
    h1: "font-serif text-display font-light leading-tight tracking-tight",
    h2: "font-serif text-title font-normal leading-tight tracking-tight",
    h3: "font-serif text-2xl font-normal leading-tight",
  };
  const colors = tone === "inverse" ? "text-champagne-100" : "text-navy-900";
  return <Tag className={cn(sizes[level], colors, className)} {...props} />;
}

export function Text({
  tone = "body",
  className,
  ...props
}: ComponentProps<"p"> & { tone?: "body" | "lead" | "caption" | "inverse" }) {
  const sizes = {
    body: "text-base leading-7 text-ink-muted",
    lead: "text-lead text-ink-muted",
    caption: "font-secondary text-sm leading-6 text-neutral-700",
    inverse: "text-base leading-7 text-neutral-100",
  };
  return <p className={cn(sizes[tone], className)} {...props} />;
}

export function Card({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <article
      className={cn(
        "rounded-card border-line bg-surface shadow-card border p-6",
        className,
      )}
      {...props}
    />
  );
}

export function Badge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "font-secondary border-champagne-200 bg-champagne-50 text-navy-800 inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-8 max-w-3xl space-y-3 sm:mb-10", className)}>
      {eyebrow && (
        <p className="font-secondary tracking-eyebrow text-champagne-800 text-xs font-semibold uppercase">
          {eyebrow}
        </p>
      )}
      <Heading>{title}</Heading>
      {description && <Text tone="lead">{description}</Text>}
      <span aria-hidden="true" className="bg-champagne-500 block h-0.5 w-14" />
    </header>
  );
}

export function Prose({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "text-ink-muted max-w-3xl space-y-4 text-base leading-7",
        className,
      )}
      {...props}
    />
  );
}

export function IconWrapper({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "rounded-control bg-champagne-100 text-champagne-800 inline-grid size-10 shrink-0 place-items-center",
        className,
      )}
    >
      {children}
    </span>
  );
}
