import type { Variants } from "motion/react";

export const motionTokens = {
  duration: {
    micro: 0.2,
    quick: 0.3,
    standard: 0.7,
    slow: 1.0,
    cinematic: 1.4,
  },
  easing: [0.22, 1, 0.36, 1] as const,
  smooth: [0.65, 0, 0.35, 1] as const,
  soft: [0.16, 1, 0.3, 1] as const,
  spring: { type: "spring", stiffness: 180, damping: 24, mass: 0.9 } as const,
  springGentle: { type: "spring", stiffness: 140, damping: 28, mass: 1.0 } as const,
  springSnappy: { type: "spring", stiffness: 220, damping: 20, mass: 0.7 } as const,
  stagger: { short: 0.06, standard: 0.08, slow: 0.1 },
  distance: { reveal: 20, menu: 6 },
} as const;

export const revealVariants: Variants = {
  hidden: { y: motionTokens.distance.reveal, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: motionTokens.duration.standard,
      ease: motionTokens.easing,
    },
  },
};

export const staggerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: motionTokens.stagger.standard,
      delayChildren: 0.04,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: { y: motionTokens.distance.reveal, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: motionTokens.duration.standard,
      ease: motionTokens.easing,
    },
  },
};
