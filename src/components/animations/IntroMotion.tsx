"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Inner-page hero entrance (the one "major" motion per inner page).
 * - [data-intro-item]: fade/slide up with stagger.  [data-intro-media]: slight scale/fade settle.
 * - Pure CSS keyframes (see style.scss); this component only indexes the items for the stagger
 *   and starts the animation. (Replaced GSAP: ~50 KB less JS on every page.)
 * - Desktop only (≥992px) and motion-allowed only; mobile/tablet stay static so text paints
 *   immediately (protects LCP). Fail-safe CSS reveals content if JS never runs.
 */
export default function IntroMotion({ children, className = "" }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.querySelectorAll<HTMLElement>("[data-intro-item]").forEach((n, i) => n.style.setProperty("--ii", String(i)));
    el.querySelectorAll<HTMLElement>("[data-intro-media]").forEach((n, i) => n.style.setProperty("--im", String(i)));
    el.classList.add("is_play", "is_ready");
  }, []);

  return (
    <div ref={root} className={`intro_motion ${className}`}>
      {children}
    </div>
  );
}
