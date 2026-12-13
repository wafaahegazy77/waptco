/**
 * Background video for the Industries & Applications panel (client-supplied drone clip, boomerang loop, no audio).
 * Loaded by <AmbientVideo trigger="near"> only when the panel approaches the viewport, after page load.
 * Desktop 1280×720 ≈1.0 MB · mobile 576×720 (4:5 crop) ≈0.4 MB. The poster frame is the panel's <picture>.
 */
export const industriesVideo = {
  desktop: { src: "/videos/home/industries-desktop.mp4", type: "video/mp4" },
  mobile: { src: "/videos/home/industries-mobile.mp4", type: "video/mp4" },
};
