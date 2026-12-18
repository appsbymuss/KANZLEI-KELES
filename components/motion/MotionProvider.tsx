"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ScrollProgress } from "@/components/motion/MotionElements";
import { motionTokens } from "@/lib/motion";

const Cursor = dynamic(
  () => import("@/components/motion/Cursor").then((module) => module.Cursor),
  { ssr: false },
);

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig
        reducedMotion="user"
        transition={{
          duration: motionTokens.duration.standard,
          ease: motionTokens.easing,
        }}
      >
        <SmoothScroll />
        <ScrollProgress />
        <Cursor />
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
