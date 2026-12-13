"use client";

import type { ReactNode } from "react";
import { m } from "motion/react";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "article";
};

/** Fade-up entrance with a short blur-to-sharp settle. Reduced-motion users get the final state immediately (MotionConfig). */
export default function Reveal({ children, delay = 0, y = 24, className, as = "div" }: RevealProps) {
  const Comp = m[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: y * 1.5, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.2, margin: "0px 0px -8% 0px" }}
      transition={{ delay, duration: 1, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Comp>
  );
}
