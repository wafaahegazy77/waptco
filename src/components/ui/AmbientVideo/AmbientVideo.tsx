"use client";

import "./_AmbientVideo.scss";
import { useContext, useEffect, useRef, useState } from "react";
import { PlaybackContext } from "./playbackContext";

type Source = { src: string; type: string };
type Props = {
  desktop: Source;
  mobile: Source;
  labels: { pause: string; play: string };
  /** "idle": attach after window load + idle (above-the-fold).  "near": also wait until within ~400px of the viewport. */
  trigger?: "idle" | "near";
  className?: string;
  buttonClassName?: string;
  /** Shown by the <video> until its first frame decodes (the parent should also render the same still as an <img>). */
  poster?: { desktop: string; mobile: string };
  /** Slide index when rendered inside a PlaybackContext (Home hero slider). */
  slot?: number;
};

type NetInfo = { saveData?: boolean; effectiveType?: string };

/**
 * Progressive-enhancement ambient (muted, looping, decorative) video — used by the Home hero and Home industries panel.
 * - The static poster <img> rendered by the parent stays the LCP/fallback; nothing video-related is in the initial HTML.
 * - The video is attached only after window `load` + idle time, and never for prefers-reduced-motion,
 *   Save-Data or 2G/3G connections. Mobile (<768px) gets a lighter 640×480 crop.
 * - It fades in over the image once it is actually playing, pauses when the hero is off-screen or the tab
 *   is hidden, and has a visible pause/play control (WCAG 2.2.2).
 */
export default function AmbientVideo({ desktop, mobile, labels, trigger = "idle", className = "", buttonClassName = "", poster, slot }: Props) {
  const playback = useContext(PlaybackContext);
  const inSlot = playback !== null && slot !== undefined;
  const slotActive = !inSlot || playback?.active === slot;
  const wantPlay = !inSlot || (slotActive && !playback?.paused);
  // a slotted video is only fetched once its slide is (about to be) shown
  const [reached, setReached] = useState(!inSlot);
  if (!reached && inSlot && (playback?.active === slot || playback?.preload === slot)) setReached(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<Source | null>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const userPaused = useRef(false);
  const anchorRef = useRef<HTMLSpanElement>(null);

  // 1) Decide whether to load at all, and wait until the page is idle
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const conn = (navigator as Navigator & { connection?: NetInfo }).connection;
    if (conn?.saveData || (conn?.effectiveType && /(^|-)2g|3g/.test(conn.effectiveType))) return;

    let idleId = 0;
    let timer = 0;
    let io: IntersectionObserver | undefined;
    const whenNear = (fn: () => void) => {
      if (trigger !== "near" || !anchorRef.current) return fn();
      io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            io?.disconnect();
            fn();
          }
        },
        { rootMargin: "400px 0px" },
      );
      io.observe(anchorRef.current);
    };
    const start = () => {
      const pick = () => setSrc(window.matchMedia("(max-width: 767.98px)").matches ? mobile : desktop);
      whenNear(() => {
        if (typeof window.requestIdleCallback === "function") idleId = window.requestIdleCallback(pick, { timeout: 2500 });
        else timer = setTimeout(pick, 1200) as unknown as number;
      });
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      io?.disconnect();
      if (idleId) window.cancelIdleCallback(idleId);
      clearTimeout(timer);
    };
  }, [desktop, mobile, trigger]);

  // 2) Play only while on screen and the tab is visible
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !src || !reached) return;
    if (!wantPlay) {
      v.pause();
      return;
    }
    const tryPlay = () => {
      if (!userPaused.current && !document.hidden) void v.play().catch(() => undefined);
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? tryPlay() : v.pause()), { threshold: 0.15 });
    io.observe(v);
    const onVis = () => (document.hidden ? v.pause() : tryPlay());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [src, reached, wantPlay]);

  if (!src || !reached) return <span ref={anchorRef} className="ambient_video__anchor" aria-hidden="true" />;

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      void v.play().catch(() => undefined);
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  return (
    <>
      <video
        ref={videoRef}
        className={`ambient_video ${className} ${visible ? "is_visible" : ""}`}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        disablePictureInPicture
        poster={poster ? (src === mobile ? poster.mobile : poster.desktop) : undefined}
        onPlaying={() => {
          setVisible(true);
          setPaused(false);
        }}
        onPause={() => setPaused(true)}
      >
        <source src={src.src} type={src.type} />
      </video>
      {visible && !inSlot && (
        <button type="button" className={`ambient_video__btn ${buttonClassName}`} onClick={toggle} aria-pressed={paused} aria-label={paused ? labels.play : labels.pause}>
          {paused ? (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
              <path d="M3 1.8v8.4L10 6z" fill="currentColor" />
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
              <path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" />
            </svg>
          )}
        </button>
      )}
    </>
  );
}
