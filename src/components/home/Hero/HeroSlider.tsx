"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { PlaybackContext } from "@/components/ui/AmbientVideo/playbackContext";
import { typeSlide } from "./typewriter";

type Labels = {
  region: string;
  /** "{n} of {total}" */
  slide: string;
  /** "Go to slide {n}" */
  goTo: string;
  prev: string;
  next: string;
  pause: string;
  play: string;
};

type Props = {
  slides: { key: string; className?: string; content: ReactNode }[];
  labels: Labels;
  /** ms per slide while autoplaying */
  interval?: number;
};

const LEAVE_MS = 1500;
const fill = (tpl: string, vars: Record<string, string | number>) => tpl.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));

/**
 * Home hero carousel (WAI-ARIA carousel pattern).
 * - Slide 1 is server-rendered active, so the LCP image/text paint exactly as before.
 * - Transition: the incoming slide's media is revealed by a slanted "wave" wipe from the reading end and
 *   settles from a slight zoom; outgoing text lifts away, incoming text rises in with a stagger.
 * - Autoplay (10s — leaves reading time after the typewriter) with progress bars; pauses on hover/focus; explicit pause/play control also pauses the
 *   background videos (WCAG 2.2.2). No autoplay for prefers-reduced-motion.
 * - Swipe on touch, arrow keys inside the controls; inactive slide is `inert` + aria-hidden.
 */
export default function HeroSlider({ slides, labels, interval = 10000 }: Props) {
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [userPaused, setUserPaused] = useState(false);
  const [hold, setHold] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [preload, setPreload] = useState<number | null>(null);
  // slide transitions are enabled only after the first change, so they never fight the load intro (HeroMotion)
  const [touched, setTouched] = useState(false);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstType = useRef(true);

  // typewriter: the active slide's title + lead type themselves in (on load and on every change);
  // switching away cancels and restores the original text instantly. Skipped when motion isn't allowed.
  useEffect(() => {
    const el = trackRef.current?.children[active] as HTMLElement | undefined;
    if (!el || !document.documentElement.classList.contains("mo")) return;
    const delay = firstType.current ? 350 : 650;
    firstType.current = false;
    return typeSlide(el, delay);
  }, [active]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const autoplay = !reduce && !userPaused;
  const running = autoplay && !hold;

  const go = useCallback(
    (to: number, d?: "next" | "prev") => {
      const next = ((to % n) + n) % n;
      if (next === active) return;
      setTouched(true);
      setDir(d ?? (next > active ? "next" : "prev"));
      setLeaving(active);
      setActive(next);
      clearTimeout(leaveTimer.current);
      leaveTimer.current = setTimeout(() => setLeaving(null), LEAVE_MS);
    },
    [active, n],
  );
  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  // warm up the next slide's video a few seconds before it is due (after page load)
  useEffect(() => {
    if (!autoplay) return;
    const upcoming = (active + 1) % n;
    const t = setTimeout(() => setPreload(upcoming), Math.max(0, interval - 3000));
    return () => clearTimeout(t);
  }, [active, autoplay, interval, n]);

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    const rtl = document.documentElement.dir === "rtl";
    const forward = rtl ? dx > 0 : dx < 0;
    go(active + (forward ? 1 : -1), forward ? "next" : "prev");
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const rtl = document.documentElement.dir === "rtl";
    if (e.key === "ArrowRight") go(active + (rtl ? -1 : 1), rtl ? "prev" : "next");
    else if (e.key === "ArrowLeft") go(active + (rtl ? 1 : -1), rtl ? "next" : "prev");
    else return;
    e.preventDefault();
  };

  return (
    <PlaybackContext.Provider value={{ active, preload, paused: userPaused }}>
      <div
        className={`hero_slider ${running ? "is_running" : ""} ${autoplay ? "is_autoplay" : ""} ${touched ? "is_touched" : ""}`}
        data-dir={dir}
        role="region"
        aria-roledescription="carousel"
        aria-label={labels.region}
        style={{ "--hero-interval": `${interval}ms` } as CSSProperties}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHold(false)}
        onFocus={(e) => e.target.matches(":focus-visible") && setHold(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
        }}
      >
        <div ref={trackRef} className="hero_slider__track" aria-live={running ? "off" : "polite"} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (swipe.current = null)}>
          {slides.map((s, i) => {
            const on = i === active;
            return (
              <div
                key={s.key}
                className={`hero_slide ${s.className ?? ""} ${on ? "is_active" : ""} ${i === leaving ? "is_leaving" : ""}`}
                role="group"
                aria-roledescription="slide"
                aria-label={fill(labels.slide, { n: i + 1, total: n })}
                aria-hidden={!on}
                inert={!on}
              >
                {s.content}
              </div>
            );
          })}
        </div>

        <div className="hero_slider__controls" onKeyDown={onKeyDown}>
          <button type="button" className="hero_slider__arrow" aria-label={labels.prev} onClick={() => go(active - 1, "prev")}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
              <path d="M8.5 3 4.5 7l4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="hero_slider__dots">
            {slides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                className={`hero_slider__dot ${i === active ? "is_active" : ""}`}
                aria-label={fill(labels.goTo, { n: i + 1 })}
                aria-current={i === active ? "true" : undefined}
                onClick={() => go(i)}
              >
                <span className="hero_slider__num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="hero_slider__bar" aria-hidden="true">
                  {i === active && <span key={`${active}-${autoplay}`} className="hero_slider__fill" onAnimationEnd={() => go(active + 1, "next")} />}
                </span>
              </button>
            ))}
          </div>
          <button type="button" className="hero_slider__arrow" aria-label={labels.next} onClick={() => go(active + 1, "next")}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
              <path d="m5.5 3 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="hero_slider__sep" aria-hidden="true" />
          <button type="button" className="hero_slider__toggle" aria-label={userPaused ? labels.play : labels.pause} onClick={() => setUserPaused((p) => !p)}>
            {userPaused ? (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                <path d="M3 1.8v8.4L10 6z" fill="currentColor" />
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                <path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </PlaybackContext.Provider>
  );
}
