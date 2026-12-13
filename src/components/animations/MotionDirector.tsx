"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * One IntersectionObserver for the whole site's scroll choreography (CSS-driven, see _motion.scss).
 *
 * Targets:
 *  - explicit  [data-reveal="…"]                  (sections opt in: up, media, stagger, globe, eco, matrix …)
 *  - automatic section tags + section titles       (every inner section; heroes excluded)
 * Each target gets `.is_in` once it enters the viewport (threshold 0: hidden start-states keep a
 * sliver of clip area, because Chrome treats a fully clipped target as not intersecting). Hidden start-states only apply under
 * `html.mo`, which the inline head script sets when motion is allowed — so no-JS and
 * prefers-reduced-motion users always see the final state, and a failsafe drops `mo` if this
 * component never mounts.
 */
export const MOTION_SELECTOR = [
  "main [data-reveal]",
  "main .section_tag:not(.intro_motion *):not([class*='hero'] *)",
  "main h2[class*='title']:not(.intro_motion *):not([class*='hero'] *):not(.lib_title)",
  "main h2[class*='title']:not(.intro_motion *):not([class*='hero'] *):not(.lib_title) + p",
].join(",");

export default function MotionDirector() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    (window as unknown as { __mo?: boolean }).__mo = true;
    if (!root.classList.contains("mo")) return; // reduced motion / failsafe already fired

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is_in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0 },
    );

    const scan = () => {
      document.querySelectorAll<HTMLElement>(MOTION_SELECTOR).forEach((el) => {
        if (el.classList.contains("is_in")) return;
        // index children for staggered groups
        if (el.dataset.reveal === "stagger") {
          Array.from(el.children).forEach((c, i) => (c as HTMLElement).style.setProperty("--i", String(i)));
        }
        io.observe(el);
      });
    };
    scan();

    // content mounted later (tabs, filters, Suspense) must not stay in its hidden start-state
    let raf = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(scan);
    });
    const main = document.getElementById("main");
    if (main) mo.observe(main, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  return null;
}

/** Runs before first paint: enables hidden start-states only when motion is allowed, with a failsafe. */
export const motionBootScript = `(function(d){try{if(window.matchMedia&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('mo');setTimeout(function(){if(!window.__mo)d.classList.remove('mo')},3500)}}catch(e){}})(document.documentElement)`;
