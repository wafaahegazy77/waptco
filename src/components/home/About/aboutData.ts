export const aboutImage = {
  /** Original supplied photo (logo outline baked in) — kept as the reference / no-JS fallback asset. */
  src: "/images/home/about/about-team.webp",
  /** Same photo with the logo outline removed (base layer for the draw-on animation). */
  clean: "/images/home/about/about-team-clean.webp",
  /** Only the logo-outline pixels of the original photo, transparent elsewhere (revealed by the animation). */
  strokes: "/images/home/about/about-team-strokes.webp",
  width: 1600,
  height: 900,
};
export const discoverHref: string | null = "/about";
