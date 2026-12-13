"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * Single global smooth-scroll controller (wheel only).
 * Skipped for prefers-reduced-motion and coarse pointers — touch devices keep native scrolling.
 *
 * Route-change scrolling is owned here: internal links are rendered with `scroll={false}`
 * (see SmartLink / NavbarClient / Breadcrumb) so Next.js and Lenis never fight over the position.
 * Back/forward navigation keeps the browser's own scroll restoration.
 * If GSAP ScrollTrigger is introduced later, connect it here: lenis.on("scroll", ScrollTrigger.update)
 */
export default function LenisProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const first = useRef(true);
  const popped = useRef(false);

  useEffect(() => {
    const onPop = () => (popped.current = true);
    window.addEventListener("popstate", onPop);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduce || coarse) return () => window.removeEventListener("popstate", onPop);

    const lenis = new Lenis({ autoRaf: true, duration: 1.1, smoothWheel: true, stopInertiaOnNavigate: true, anchors: true });
    window.__lenis = lenis;
    return () => {
      window.removeEventListener("popstate", onPop);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (popped.current) {
      popped.current = false;
      return;
    }
    const lenis = window.__lenis;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (lenis) {
      lenis.stop();
      lenis.start();
      if (target) lenis.scrollTo(target, { immediate: true, force: true }); // html scroll-padding-top supplies the navbar offset
      else lenis.scrollTo(0, { immediate: true, force: true });
    } else if (target) {
      target.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return <>{children}</>;
}
