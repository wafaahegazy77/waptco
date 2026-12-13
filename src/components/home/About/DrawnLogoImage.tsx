"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { aboutStrokePaths } from "./aboutStrokePaths";

type Props = { clean: string; strokes: string; alt: string; width: number; height: number; sizes: string };

/**
 * Team photo whose WAPTCO logo outline "draws itself" (drop → first W stroke → second W stroke).
 *
 * - Base layer: the outline-free "clean" photo. Outline layer: the original outline pixels only
 *   (about-team-strokes.webp, transparent elsewhere). Clean + outline = the supplied photo, pixel for pixel.
 * - Server / no-JS / reduced motion: the outline layer is a plain stacked <img> (complete, static).
 * - With motion: the outline is drawn through an SVG mask of thick paths whose stroke-dashoffset
 *   animates 1 → 0 (same file, so no extra download).
 * - Performance: both layers are only requested when the image is within ~600px of the viewport,
 *   so nothing competes with the page's LCP. Drawing starts once the outline layer has loaded
 *   and the image is ≥35% visible.
 */
export default function DrawnLogoImage({ clean, strokes, alt, width, height, sizes }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const maskId = useId().replace(/:/g, "");
  const [animated, setAnimated] = useState(false); // motion allowed → clean base + mask
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAnimated(true);
    const nearIO = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        nearIO.disconnect();
        setNear(true);
        const img = new window.Image();
        img.onload = () => setLoaded(true);
        img.onerror = () => setAnimated(false); // fall back to the static outline layer
        img.src = strokes;
      },
      { rootMargin: "600px 0px" },
    );
    const visIO = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        visIO.disconnect();
        setVisible(true);
      },
      { threshold: 0.35 },
    );
    nearIO.observe(el);
    visIO.observe(el);
    return () => {
      nearIO.disconnect();
      visIO.disconnect();
    };
  }, [strokes]);

  const drawing = animated && loaded && visible;

  return (
    <div ref={ref} className={`drawn_logo ${animated ? "is_armed" : ""} ${drawing ? "is_drawing" : ""}`}>
      <Image src={clean} alt={alt} width={width} height={height} sizes={sizes} loading="lazy" />
      {!animated && <Image className="drawn_logo__static" src={strokes} alt="" width={width} height={height} sizes={sizes} loading="lazy" />}
      {animated && (
        <svg className="drawn_logo__svg" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
              {aboutStrokePaths.map((p, i) => (
                <path key={p.id} className="drawn_logo__path" style={{ ["--i" as string]: i }} d={p.d} pathLength={1} />
              ))}
            </mask>
          </defs>
          {near && <image href={strokes} width={width} height={height} mask={`url(#${maskId})`} preserveAspectRatio="xMidYMid slice" />}
        </svg>
      )}
    </div>
  );
}
