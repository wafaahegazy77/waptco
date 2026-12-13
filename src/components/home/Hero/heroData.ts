export const heroImage = {
  src: "/images/home/hero/hero-water.webp",
  /** Pre-cropped 4:3 (800×600) art-directed crop of the same supplied image for <768px. */
  srcMobile: "/images/home/hero/hero-water-mobile.webp",
  width: 2400,
  height: 1176,
};

export const heroLinks = {
  primary: "#capabilities", // in-page: Core capabilities section
  secondary: "/about",
};

/**
 * Background video (boomerang loop, 10s, no audio). Loaded lazily by <AmbientVideo> after page load.
 * Source: client-supplied clip, re-encoded H.264 (desktop 1280×720 ≈1.1 MB, mobile 640×480 crop ≈0.45 MB).
 */
export const heroVideo = {
  desktop: { src: "/videos/home/hero-desktop.mp4", type: "video/mp4" },
  mobile: { src: "/videos/home/hero-mobile.mp4", type: "video/mp4" },
};

/**
 * Slide 2 — "Glass Wave" background loop from GetLayers (4K master, 6.5 s seamless loop).
 * Re-encoded H.264, no audio: desktop 1600×900 centre crop (≈1.1 MB), mobile 800×600 (≈0.43 MB).
 * The clip was rotated to start on the frame that matches the supplied poster, so the poster → video
 * hand-off has no jump. Posters: supplied still, cropped to the same frames (webp).
 * (A VP9 WebM was tested and came out no smaller than the MP4, so only MP4 ships.)
 */
export const glassSlide = {
  video: {
    desktop: { src: "/videos/home/glass-wave-desktop.mp4", type: "video/mp4" },
    mobile: { src: "/videos/home/glass-wave-mobile.mp4", type: "video/mp4" },
  },
  poster: {
    src: "/images/home/hero/glass-wave-poster.webp",
    srcMobile: "/images/home/hero/glass-wave-poster-mobile.webp",
    width: 1600,
    height: 900,
  },
  links: { primary: "/contact", secondary: "/about" },
};
