"use client";

import { useEffect, useRef, useState } from "react";

const NUM = /^(\D*?)(\d+(?:\.\d+)?)(\D*)$/;

/**
 * Counts a single numeric value up from 0 when it scrolls into view ("99.7%").
 * Values that aren't one plain number ("24/7", "KSA") render as-is.
 * The real value is always in the accessible text; the counting copy is aria-hidden.
 */
export default function CountUp({ value, duration = 1600 }: { value: string; duration?: number }) {
  const match = NUM.exec(value);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!match || !el) return;
    if (!document.documentElement.classList.contains("mo")) return;
    const [, pre, num, post] = match;
    const target = parseFloat(num);
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - t0) / duration);
          const eased = 1 - Math.pow(1 - p, 4);
          setShown(`${pre}${(target * eased).toFixed(decimals)}${post}`);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        setShown(`${pre}${(0).toFixed(decimals)}${post}`);
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  if (!match) return <>{value}</>;
  return (
    <span className="count_up">
      <span className="visually_hidden">{value}</span>
      <span ref={ref} aria-hidden="true" className="count_up__live">
        {shown}
      </span>
    </span>
  );
}
