"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * CSS-driven infinite ticker (major animation #2 of 2 — subtle, constant speed).
 * Paused when off-screen (IntersectionObserver), when the user toggles pause,
 * and fully static for prefers-reduced-motion (CSS).
 */
export default function MarqueeMotion({ children, pauseLabel, playLabel }: { children: ReactNode; pauseLabel: string; playLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = visible && !paused;

  return (
    <div ref={ref} className={`marquee_section__viewport ${running ? "is_running" : ""}`}>
      <div className="marquee_section__track">{children}</div>
      <button type="button" className="marquee_section__toggle" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
        <span className="visually_hidden">{paused ? playLabel : pauseLabel}</span>
        <span aria-hidden="true" className={paused ? "icon_play" : "icon_pause"} />
      </button>
    </div>
  );
}
