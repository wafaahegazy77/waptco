import localFont from "next/font/local";

/**
 * Inter matches the typeface used in the approved Figma PDF.
 * NOTE: brand font files were not supplied — Inter (OFL) is bundled locally from @fontsource.
 * IBM Plex Sans Arabic is a TEMPORARY Arabic face pending client approval.
 */
export const inter = localFont({
  src: [{ path: "../../public/fonts/Inter-Variable.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-latin",
  display: "swap",
  preload: true,
});

export const plexArabic = localFont({
  src: [
    { path: "../../public/fonts/IBMPlexSansArabic-300.woff2", weight: "300", style: "normal" },
    { path: "../../public/fonts/IBMPlexSansArabic-400.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/IBMPlexSansArabic-500.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/IBMPlexSansArabic-600.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/IBMPlexSansArabic-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-arabic",
  display: "swap",
  preload: false, // loaded on demand (Arabic pages) — avoids preloading 5 files on English pages
});
