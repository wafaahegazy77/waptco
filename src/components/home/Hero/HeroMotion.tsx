"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Home hero load intro: text items fade/slide in with a short stagger, the media settles from a slight scale.
 * Pure CSS keyframes (see _Hero.scss) — they start at first paint, before hydration, so nothing waits for JS.
 * (Replaced GSAP: ~50 KB less JS on every page.) This wrapper only marks the hero as hydrated.
 * Reduced motion: no animation (content static & visible).
 */
export default function HeroMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    root.current?.classList.add("is_ready");
  }, []);
  return (
    <div ref={root} className="hero_motion">
      {children}
    </div>
  );
}
