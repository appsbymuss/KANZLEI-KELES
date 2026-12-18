"use client";

import {
  useMotionValue,
  useReducedMotion,
  useScroll,
  useMotionValueEvent,
  useSpring,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cloneElement, isValidElement, useState } from "react";
import { useRef } from "react";
import { cn } from "@/lib/cn";
import {
  motionTokens,
  revealVariants,
  staggerItemVariants,
  staggerVariants,
} from "@/lib/motion";
import { useDirection } from "@/lib/direction";
import type { Locale } from "@/config/site";

export function MotionHeader({
  children,
  className,
  homePath,
}: {
  children: ReactNode;
  className?: string;
  homePath?: string;
}) {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const pathname = usePathname();
  const isHome = Boolean(homePath && pathname?.replace(/\/$/, "") === homePath.replace(/\/$/, ""));
  const scaleY = useTransform(scrollY, [0, 96], [1, 0.985]);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(current > 40);
    if (reduceMotion) {
      setHidden(false);
      return;
    }
    if (current < 120 || current < previous - 8) setHidden(false);
    else if (current > previous + 12) setHidden(true);
  });

  const transparentAtTop = isHome && !scrolled;

  return (
    <m.header
      className={cn(
        "motion-header group/header sticky top-0 z-40 origin-top border-b border-transparent backdrop-blur transition-colors duration-500",
        className,
      )}
      data-home={isHome}
      data-scrolled={scrolled}
      initial={false}
      animate={{ y: hidden ? "-100%" : "0%" }}
      transition={{ duration: reduceMotion ? 0 : motionTokens.duration.micro, ease: motionTokens.easing }}
      style={{ scaleY: reduceMotion ? 1 : scaleY, transformOrigin: "top", backgroundColor: transparentAtTop ? "transparent" : isHome || scrolled ? "rgba(15,32,55,0.94)" : "rgba(250,247,244,0.96)" }}
    >
      {children}
    </m.header>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <m.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-px origin-left bg-champagne-500 rtl:origin-right"
      style={{ scaleX }}
    />
  );
}

export function Magnetic({ children, strength = 7 }: { children: ReactNode; strength?: number }) {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, motionTokens.spring);
  const y = useSpring(pointerY, motionTokens.spring);

  function reset() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <m.div
      className="inline-flex"
      style={{ x: reduceMotion ? 0 : x, y: reduceMotion ? 0 : y }}
      onPointerMove={(event) => {
        if (reduceMotion || event.pointerType !== "mouse") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * strength * 2);
        pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * strength * 2);
      }}
      onPointerLeave={reset}
      onBlur={reset}
    >
      {children}
    </m.div>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
  amount = 0.12,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  amount?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <m.div
      className={cn("motion-reveal", className)}
      variants={revealVariants}
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount }}
      transition={{
        delay,
        duration: motionTokens.duration.standard,
        ease: motionTokens.easing,
      }}
      style={{ opacity: 1 }}
    >
      {children}
    </m.div>
  );
}

export function Stagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <m.div
      className={className}
      variants={staggerVariants}
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
    >
      {children}
    </m.div>
  );
}

export function StaggerItem({
  children,
  className,
  active,
  slideIndex,
  slideCount,
  slideRole,
  circleDistance = 0,
}: {
  children: ReactNode;
  className?: string;
  active?: boolean;
  slideIndex?: number;
  slideCount?: number;
  slideRole?: string;
  circleDistance?: number;
}) {
  const reduceMotion = useReducedMotion();
  const isCircle = circleDistance >= 2;

  // Forward active to the inner ServiceCard (for text color / link visibility)
  const childWithActive = isValidElement(children)
    ? cloneElement(
        children as React.ReactElement<{ active?: boolean }>,
        { active },
      )
    : children;

  return (
    <m.div
      className={cn(
        // Base frame styling
        "border shadow-sm",
        active ? "border-champagne-500 shadow-card" : "border-line",
        "transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
        className,
      )}
      data-slider-slide={slideIndex !== undefined ? "" : undefined}
      role={slideIndex !== undefined ? "group" : undefined}
      aria-roledescription={slideIndex !== undefined ? slideRole : undefined}
      aria-label={slideIndex !== undefined ? `${slideIndex + 1} / ${slideCount ?? 0}` : undefined}
      initial={false}
      animate={
        slideIndex !== undefined && !reduceMotion
          ? {
              scale: active ? 1.04 : isCircle ? 0.5 : 0.92,
              opacity: active ? 1 : isCircle ? 0.3 : 0.7,
            }
          : { scale: 1, opacity: 1 }
      }
      transition={motionTokens.spring}
      style={{
        opacity: 1,
        transformOrigin: "center",
        // Circle clip for edge cards — turns them into circles
        clipPath: isCircle ? "circle(30% at 50% 50%)" : "none",
        // Rounded corners for adjacent cards, full circle for edge cards
        borderRadius: isCircle ? "9999px" : active ? "0.35rem" : "0.35rem",
        // Vertically center circle cards next to the active card
        alignSelf: isCircle ? "center" : "stretch",
      }}
    >
      {childWithActive}
    </m.div>
  );
}

export function ParallaxLayer({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <m.div
      className={className}
      aria-hidden="true"
      initial={false}
      animate={reduceMotion ? { y: 0, x: 0 } : { y: [0, -5, 0], x: [0, 2, 0] }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : {
              duration: 16,
              ease: "easeInOut",
              repeat: Infinity,
              repeatType: "mirror",
            }
      }
    />
  );
}

export function MaskText({
  lines,
  className,
}: {
  lines: ReactNode[];
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <span className={cn("inline-block", className)}>
      {lines.map((line, index) => (
        <m.span
          className="block"
          key={index}
          initial={reduceMotion ? false : { y: 18 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 1 }}
          transition={{ duration: motionTokens.duration.standard, delay: index * motionTokens.stagger.short, ease: motionTokens.easing }}
        >
          {line}
        </m.span>
      ))}
    </span>
  );
}

export function TiltCard({
  children,
  className,
  locale,
}: {
  children: ReactNode;
  className?: string;
  locale: Locale;
}) {
  const reduceMotion = useReducedMotion();
  const { sign } = useDirection(locale);
  const frame = useRef<HTMLDivElement>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 160, damping: 24, mass: 0.8 });
  const springY = useSpring(rotateY, { stiffness: 160, damping: 24, mass: 0.8 });

  function reset() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <m.div
      ref={frame}
      className={cn("will-change-transform", className)}
      style={{ rotateX: reduceMotion ? 0 : springX, rotateY: reduceMotion ? 0 : springY, transformPerspective: 1000 }}
      onPointerMove={(event) => {
        if (reduceMotion || event.pointerType !== "mouse") return;
        const rect = frame.current?.getBoundingClientRect();
        if (!rect) return;
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        rotateY.set(x * 3 * sign);
        rotateX.set(y * -3);
      }}
      onPointerLeave={reset}
      onBlur={reset}
    >
      {children}
    </m.div>
  );
}

export function MotionRule({
  vertical = false,
  className,
}: {
  vertical?: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const axis = vertical ? "scaleY" : "scaleX";
  return (
    <m.span
      aria-hidden="true"
      className={cn(
        vertical ? "motion-rule motion-rule-vertical" : "motion-rule",
        className,
      )}
      initial={reduceMotion ? false : { [axis]: 0 }}
      whileInView={{ [axis]: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: motionTokens.duration.slow,
        ease: motionTokens.easing,
      }}
    />
  );
}
