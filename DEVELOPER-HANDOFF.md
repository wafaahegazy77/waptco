# WAPTCO Website — Developer Handoff

A Next.js 16 App Router website for **WAPTCO (Water & Process Technologies Company)**. It has 7 bilingual pages (Arabic default, English) and was built page by page from approved Figma PDFs, following *Build Guide V2* (the Estidam stack conventions).

> Status: all 7 approved pages are implemented and verified. Content gaps from the PDFs are listed in `PAGE-STATUS-MATRIX.md` §3 and `WEBSITE-QA-REPORT.md` §8. None of them were filled with invented content.

---

## 1. Install and run

```bash
npm ci                         # Node 20+ (tested on Node 22.23)
cp .env.example .env.local     # optional; the public API origin has a built-in default
npm run dev                    # http://localhost:3000  →  307 → /ar/
npm run lint                   # eslint (0 errors, 0 warnings at handoff)
npx tsc --noEmit               # strict TypeScript (0 errors at handoff)
npm run build                  # next build --webpack
npm run start                  # production server
```

### Stack (resolved versions)

| Package | Guide range | Installed |
|---|---|---|
| next | ^16.2.11 | 16.4.6 (App Router, React Compiler, webpack build) |
| react / react-dom | 19.2.4 | 19.2.4 |
| typescript | ^5 (strict) | 5.9.3 |
| next-intl | ^4.12.0 | 4.15.0 |
| sass | ^1.99.0 | 1.108.2 |
| bootstrap | ^5.3.8 | 5.3.9 (grid, reboot and utilities only, compiled from SCSS) |
| gsap | ^3.15.0 | **removed** in the performance pass — hero intros are CSS keyframes now (−50 KB JS per page) |
| lenis | ^1.3.23 | 1.3.27 |
| motion | ^12.43.0 | 12.43.0 (`LazyMotion` + `m`) |
| swiper | ^14.3.0 | **removed** in the performance pass — Home capabilities slider is native CSS scroll-snap (−100 KB JS per page, it was prefetched everywhere via the logo link) |
| axios | ^1.20.0 | 1.21.1 (server-side only) |
| three | only if needed | not installed (no 3D in any approved page) |

Extra packages: `babel-plugin-react-compiler` (required by `reactCompiler: true`) and `server-only`.

---

## 2. Environment variables (`.env.example`)

| Variable | Scope | Purpose | Empty value means |
|---|---|---|---|
| `WAPTCO_PUBLIC_API_BASE_URL` | server only | Origin for public page content, settings, global chrome, SEO, resources and enquiry submission | Uses `https://waptco-api.gamal.inspire-sa.com` |
| `NEXT_PUBLIC_SITE_URL` | public, not a secret | Production origin, e.g. `https://www.<domain>` (**not supplied yet**). Drives canonical / hreflang / Open Graph URLs, sitemap and JSON-LD | **Site is `noindex` and robots.txt disallows everything** (safe for staging). Must be the real `https://` origin at launch |

No secret is read in a client component. Never prefix secrets with `NEXT_PUBLIC_`. `.env.local` is git-ignored and is not in the ZIP.

---

## 2b. SEO (added in the final review)

| What | Where | Notes |
|---|---|---|
| Per-page metadata | `src/lib/seo.ts` → `pageMetadata()` used by all 7 `page.tsx` | title, description, **canonical**, hreflang `ar` / `en` / **`x-default` → Arabic**, Open Graph (`og:locale` ar_SA / en_US + alternate), Twitter `summary_large_image`, robots |
| Share image | `public/images/shared/og/waptco-og.jpg` (1200×630) | built from the supplied hero image + logo |
| Structured data | `src/components/seo/OrganizationJsonLd.tsx` (in `<head>`) | `Organization` (name, legal name, Arabic name, logo, parent Tamimi Energy, Jubail Industrial Area, Sun–Thu 08:00–18:00) + `WebSite`. Phone / email / street address omitted until confirmed — add them there |
| robots.txt | `src/app/robots.ts` | allow all except `/api/`, points to the sitemap — **only when `NEXT_PUBLIC_SITE_URL` is an https origin**, otherwise `Disallow: /` |
| sitemap.xml | `src/app/sitemap.ts` | 14 URLs (7 pages × 2 languages) with hreflang alternates |
| Icons | `src/app/favicon.ico`, `icon.png` (96px), `apple-icon.png` (180px) | |
| Meta copy | `src/lang/*.json` → `Meta`, `*Page.meta` | Home description (EN/AR), About description (EN) and Solutions title (EN/AR) were **shortened** to fit search snippets (≤160 / ≤61 chars) using the approved wording — client to confirm |

**Launch checklist:** set `NEXT_PUBLIC_SITE_URL` → rebuild → check `/robots.txt` shows `Allow` and `/sitemap.xml` has the real domain → submit the sitemap in Google Search Console (and Bing).

## 3. Routes

| Route | Page | Data source | Notes |
|---|---|---|---|
| `/` | → 307 → `/ar/` | — | `src/proxy.ts` (next-intl middleware) |
| `/[locale]/` | Home | `getHomeData` / `getHomeHero` → public API; bundled Home JSON on request failure | ISR, 60 s |
| `/[locale]/about/` | About | `getAboutData` → public API; bundled About JSON on request failure | ISR, 60 s |
| `/[locale]/solutions/` | Solutions | `getSolutionsData` → public page, solutions and catalogue APIs | ISR, 60 s; anchors `#technologies #chemicals #support #catalogue` |
| `/[locale]/industries/` | Industries & Applications | `getIndustriesData` → public page and industries APIs | ISR, 60 s; anchors `#applications #industrial #potable #process` |
| `/[locale]/partners/` | Partners & Technologies | `getPartnersData` → public page and partners APIs | ISR, 60 s; anchor `#directory` |
| `/[locale]/resources/` | Resources | `getResourcesData` → public page and resources APIs | ISR, 60 s; anchor `#library` |
| `/[locale]/contact/` | Contact / enquiry form | `getContactPageData` → public contact and settings APIs, with translations on request failure | ISR, 60 s; `?type=technologies\|chemicals\|support\|general` pre-selects the enquiry type |
| `/api/enquiry` | POST route handler | — | Server-side validation; forwards to `/api/v1/public/enquiries` on the public API |
| anything else | 404 | — | `src/app/[locale]/not-found.tsx` |

`locale` is `ar` (default, RTL) or `en` (LTR), with `localePrefix: "always"` and `trailingSlash: true`. All internal routes are defined in **`src/lib/routes.ts`**. Use those constants instead of hard-coding paths.

**Partners and Resources are not top-level Navbar items.** The approved menu has five items. They are reachable from the Solutions mega menu ("Related") and from in-page links:
- Solutions → "View Technologies" → `/partners`
- Solutions → "MSDS Library" → `/resources#library`

Add them to `navbarData.ts` / `footerData.ts` if the client wants them in the menus.

---

## 4. Project structure

```
src/
  proxy.ts                         next-intl middleware (Next 16 "proxy")
  i18n/routing.ts, request.ts      locales, locale-aware Link/usePathname
  lang/ar.json, en.json            UI copy, one namespace per page/section (ar = proposed translation, flagged "_review")
  mock-api/<page>.{ar,en}.json     repeated/structured content per page (CMS-shaped)
  types/<page>.ts                  typed content contracts (HomeData, AboutData, SolutionsData, …)
  lib/
    api.ts                         axios client (server only), endpoints, safeHref()
    api/<page>.ts                  getXxxData(locale)
    routes.ts                      single source of internal routes
    richTags.tsx                   <b>/<br> support for mixed-weight headings in translations
  app/
    layout.tsx                     pass-through root
    [locale]/layout.tsx            <html lang dir>, fonts, providers, Navbar, Footer, metadata
    [locale]/<route>/page.tsx      page composition + generateMetadata
    api/enquiry/route.ts           enquiry endpoint
    fonts.ts                       next/font/local — Inter + IBM Plex Sans Arabic (temporary)
    styles/scss/style.scss         Bootstrap subset, design tokens, base, shared utilities
    styles/scss/_helper.scss       breakpoints, mixins (display-heading, eyebrow, section-pad…)
  components/
    layout/Navbar, layout/Footer   shared chrome (+ navbarData.ts, footerData.ts)
    ui/                            Button, SectionTag, SmartLink, Breadcrumb, PageIntro, Icons
    shared/ContactSplit            navy split CTA (Home, About, Solutions variant)
    shared/CtaBanner               "Discuss Your Application" banner (Industries, Partners, Resources)
    animations/Reveal, IntroMotion motion primitives
    LenisProvider, MotionProvider, BootstrapClient (not mounted — no Bootstrap JS used)
    home/ about/ solutions/ industries/ partners/ resources/ contact/   one folder per section
public/
  videos/home/                     hero-*.mp4, industries-*.mp4 (desktop 1280×720 + mobile crop)
  images/<page>/…, images/shared/{logo,social,cta}/   optimised WebP (≤2400 px)
  fonts/                           self-hosted woff2
docs/home-delivery/                Home-page delivery notes from the first iteration
```

### Conventions
- **Folders and components:** PascalCase. **CSS selectors:** snake_case (`block__element--modifier`).
- **Styles:** each section imports its own `_Section.scss`, which starts with `@use "helper" as *;`.
- **Server vs client:** Server Components render text and data. Client components (`"use client"`) are used only for interaction or motion:
  - Shared: `NavbarClient`, `Reveal`, `IntroMotion`
  - Home: `HeroMotion`, `MarqueeMotion`, `CapabilitiesSlider`, `IndustriesTabs`, `ComplianceAccordion`
  - Inner pages: `DirectoryBrowser`, `LibraryBrowser`, `EnquiryForm`, `EnquiryFormWithParams`
- **Copy:** text comes from next-intl keys (`AboutPage.hero.title` …). Headings mix weights with `<b>…</b>` and `<br></br>` through `t.rich(key, richTags)`.
- **Links:** use `SmartLink` for any destination that may come from the CMS. It resolves:
  - `/route` → locale-aware `Link`
  - `#hash` → `<a>`
  - external → `target="_blank"`
  - `null` → a non-interactive `<span>`

  `safeHref()` blocks `javascript:` and other unsafe schemes.

---

## 5. Component architecture (shared building blocks)

| Component | Used by | Notes |
|---|---|---|
| `PageIntro` | every inner hero | breadcrumb → tag → H1 → lead → actions; items carry `data-intro-item` |
| `IntroMotion` | every inner hero | GSAP stagger, **desktop only (≥992px)**; mobile and reduced motion are static; CSS fail-safe after 2.5s |
| `Breadcrumb` | via `PageIntro` | `aria-current="page"` on the last item; light and dark tones |
| `ContactSplit` | Home, About (full), Solutions (`--compact`, no info rows) | props: tag, title, body, primary/secondary CTA, optional info rows and badge |
| `CtaBanner` | Industries, Partners, Resources | art-directed `<picture>` (desktop and mobile crops) |
| `Button` | site-wide | variants `solid / outline / white / ghost_dark`; `withArrow`, `arrowIcon="up-right" \| "down"` |
| `SolutionBlock` | Solutions 01–03 | split image and content card; variants `light / dark / tint` |
| `NavbarClient` Solutions mega menu | all pages (≥992px) | link + chevron disclosure button (`aria-expanded`); opens on hover (fine pointers, 90ms/220ms intent delays) or click/Enter; Esc returns focus, outside click closes. 3 capability cards over an "integrated loop" ring + overview + related links (Partners, Resources). Mobile: expandable sub-list inside the burger panel. Data in `navbarData.ts` (`solutionsMenu`), copy in `Navbar.mega.*`, styles in `_SolutionsMega.scss` |
| `AmbientVideo` (`ui/AmbientVideo`) — Home hero + Home industries panel | Home | shared lazy background video. `trigger="idle"` (hero: after `load` + idle) or `"near"` (industries: when within 400 px of the viewport). Progressive enhancement: the static hero image stays the LCP; the video is attached only after `load` + idle, skipped for reduced motion / Save-Data / 2G–3G; 640×480 crop on <768px; fades in when playing; pauses off-screen and on hidden tab; visible pause/play button. Files in `public/videos/home/` (H.264, no audio, boomerang 10 s loop, ≈1.1 MB desktop / ≈0.45 MB mobile) |
| `DrawnLogoImage` (Home "About WAPTCO" photo) | Home | the WAPTCO logo outline printed on the team photo draws itself (drop → W → W) when the image comes into view. Layers: `about-team-clean.webp` (outline removed by inpainting) + `about-team-strokes.webp` (only the original outline pixels, transparent elsewhere) revealed through an SVG mask of paths from `aboutStrokePaths.ts` (`stroke-dashoffset` 1→0, ≈2.7 s). Final frame = supplied photo. No-JS / reduced motion: both layers stacked statically. Layers load only within 600 px of the viewport |
| `Reveal` | secondary content | Motion fade-up with a short blur-to-sharp settle (1 s, expo ease), once |
| `HeroSlider` (Home hero, **added on request**) | Home | WAI-ARIA carousel of 2 slides stacked in one grid cell (no CLS). Slide 1 = approved hero, server-rendered active (still the LCP + only `<h1>`); slide 2 = "Glass Wave" (GetLayers) background. Transition: slanted wave wipe of the incoming media from the reading end + zoom settle, outgoing text lifts, incoming text rises with stagger (enabled only after the first change so it never fights the GSAP load intro). Autoplay 8 s with progress bars (`animationend` advances), pauses on hover / keyboard focus; one pause/play control also pauses both videos (WCAG 2.2.2); arrows, dots, ← → keys, touch swipe; inactive slide `inert` + `aria-hidden`; `aria-live` polite only when not autoplaying. No autoplay / no video for reduced motion. Videos are `AmbientVideo` with `slot` inside `PlaybackContext` (a slotted video loads only when its slide is active or ~3 s before it is due, plays only while active). Assets: `public/videos/home/glass-wave-{desktop,mobile}.mp4` (1600×900 ≈1.1 MB / 800×600 ≈0.43 MB, H.264, no audio; rotated so frame 1 = supplied poster), posters `public/images/home/hero/glass-wave-poster(-mobile).webp`. Slide 2 copy reuses the approved Home "Why WAPTCO" strings (`Why.commitmentLabel/title/commitmentBody`) — **replace when dedicated copy arrives**. Labels in `Hero.slider.*`. **Typewriter (added on request, `typewriter.ts`):** each time a slide becomes active its `[data-type]` title (38 ms/char) and lead (11 ms/char) type themselves in with a blinking caret, with short pauses after punctuation. Text nodes are temporarily split into grapheme spans kept in their final layout (no line jumps), the caret is absolutely positioned and moved with `transform` (CLS 0), and the original text nodes are restored when typing ends or the slide changes (React DOM intact, Arabic shaping normal afterwards). Screen readers get a visually-hidden full copy while typing. Off for reduced motion / no-JS. Autoplay interval raised to 10 s to leave reading time |
| Partners — group companies (**changed on request**) | Partners | Hero diagram + directory now show three real **Tamimi Energy group companies** with their **original logos** (supplied by Inspire Studio, 12 Nov 2026): GET Water, GPDS (Gulf Power Distribution Systems Factory), Global Construction (G3C — a Tamimi Energy joint venture). The hero diagram adapts to 3 or 4 nodes (`partner_net--n3`). Names, sectors and descriptions are paraphrased from the official group site (tamimienergy.com, 12 Nov 2026) — source noted in `partners.*.json` → `_source`. No invented facts (no dates/origins); "View on tamimienergy.com" links out. Logos: `public/images/partners/logos/*.webp` (cropped, 400px wide, transparent). `CompanyMark` falls back to a typographic wordmark for any company without a `logo`. To add a company: add the logo file + an entry in `nodes` and `directory`. Data: `src/mock-api/partners.{en,ar}.json` |
| Approved-profile timeline (**changed on request**) | Partners | A–F letters replaced by a line icon per field (`profileIcons.tsx`); entrance: icon pops, connector draws down, card slides in, step by step; hover lifts the node |
| Resources hero document covers (**changed on request**) | Resources | Rebuilt in HTML/CSS (`.res_doc`): red band, large centred WAPTCO logo, translatable type + title, no "SAMPLE" watermark; old `doc-*.webp` images removed. Cards are dealt in from one stack, get a light sheen, then float gently; hover fans them out |
| Footer (**changed on request**) | all | Solutions column adds Partners & Technologies and Technical Resources; bottom bar: copyright "All rights reserved" + "Designed & developed by Inspire Studio" (physically left in both languages) linking to `creditLink` in `footerData.ts` (**https://inspire.com.sa — confirm**) |
| `MotionDirector` + `_motion.scss` (**added on request**) | site-wide | one IntersectionObserver adds `.is_in` to `main [data-reveal]` plus every inner section tag / section title (+ the paragraph after it); heroes excluded. Variants: `up`, `stagger` (children indexed `--i`), `media` (curtain + image settle), and section-specific `eco`, `draw`, `globe`, `matrix`. Hidden start-states exist only under `html.mo`, set by an inline head script when reduced motion is **not** requested; a failsafe removes `mo` after 3.5 s if React never mounts. Start-states keep a sliver of clip area (Chrome treats a fully clipped target as not intersecting). A MutationObserver re-scans content mounted later (tabs, filters) |
| `CountUp` | Home stats | counts a single numeric value (e.g. `99.7%`) from 0 when in view; non-numeric values (`24/7`, `KSA`) render as-is; real value in visually-hidden text, counting copy `aria-hidden` |
| Home Compliance accordion (**changed on request**) | Home | letters A–D removed; open/close = surface sweep from the reading start, accent rail, plus→minus inside a filling disc, staggered content. The bundled fallback repeats item 1's copy for items 2–4; a successful CMS response controls the displayed rows |
| Home Ecosystem (**changed on request**) | Home | logo card lands with two ripple rings, connectors draw outward, side cards slide out from behind the logo, a light pulse travels the connectors; "TAMIMI ENERGY" watermark is an SVG `<text>` (fixed `textLength`) drawn via `stroke-dashoffset` |
| `ContactSplit` globe (**changed on request**) | Home, About, Solutions | circular reveal from the planet, image settles from zoom + slight turn, one light sheen, then a slow 22 s drift; badge rises after |
| Solutions Process Framework (**changed on request**) | Solutions | card rises, rows slide in, ticks pop and draw, empty circles rotate in; row hover + column hover highlight (CSS `:has`); left column vertically centred |
| `LenisProvider` | layout | wheel smoothing on fine pointers only; **owns route-change scrolling** (internal links use `scroll={false}`), keeps back/forward restoration, and anchor offsets come from `html { scroll-padding-top }` |

---

## 6. API and CMS integration points

All requests use the server-only client in `src/lib/api.ts`. Page loaders call the public API directly:

| Page or data | Endpoint(s) |
|---|---|
| Home | `GET /api/v1/public/pages-home/home` |
| About | `GET /api/v1/public/pages-home/about` |
| Solutions | `GET /api/v1/public/pages-home/solutions`, `/api/v1/public/solutions`, `/api/v1/public/chemical-catalogue` |
| Industries | `GET /api/v1/public/pages-home/industries`, `/api/v1/public/industries` |
| Partners | `GET /api/v1/public/pages-home/partners`, `/api/v1/public/partners-technologies?lang=xx`, and partner detail requests when list entries lack details |
| Resources | `GET /api/v1/public/pages-home/resources`, `/api/v1/public/resources` |
| Contact and shared settings | `GET /api/v1/public/pages-home/contact`, `/api/v1/public/settings` |
| Header and footer | `GET /api/v1/public/global/header`, `/api/v1/public/global/footer` |
| Page metadata | `GET /api/v1/public/seo/{key}/{locale}` (Home and Resources) |
| Enquiry | `POST /api/v1/public/enquiries` via `/api/enquiry` |

The page loaders map the CMS fields they consume into the contracts in `src/types/`. Network failures use bundled page data or local translations where those fallbacks are defined. A successful but empty CMS field remains empty. The endpoints above reflect the current application code; live availability and the complete backend response schema still need to be checked against the deployed API.

### Remaining backend and content dependencies
1. **Enquiry delivery.** Confirm that the public enquiries endpoint forwards submissions to the intended CRM/email/ticketing destination. Also needed: spam protection (captcha or rate limiting) and the approved privacy wording.
2. **Resource files.** There are 8 library entries; 4 are marked "Sample file available", but no files were supplied. Set `url` per entry to enable Download.
3. **Partner profiles.** Details for partners 02–04 and a real "View profile" destination. Real partners need signed authorisation, per the page copy.
4. **Content gaps listed in the PDFs:**
   - Home: 3rd capability card, Industrial/Process tab copy, accordion B–D
   - Industries: link-row destinations
   - Social URLs
   - Privacy and Terms pages
   - Official email, phone and address
5. **Brand assets.** Brand font files. Original files for the earth image and the white footer logo, which were extracted from the Home PDF.
6. **Arabic copy.** All Arabic text is a proposed translation and needs approval.

---

## 7. Adding a page later
1. Add the route in `src/app/[locale]/<route>/page.tsx` with `generateMetadata` and `setRequestLocale`.
2. Add sections in `src/components/<page>/<Section>/` (`.tsx` + `_Section.scss`, plus a client part if needed).
3. Add the data contract `src/types/<page>.ts`, the mock files `src/mock-api/<page>.{ar,en}.json` and an explicit endpoint mapper in `src/lib/api/<page>.ts`.
4. Add translations under `<Page>Page.*` in both `src/lang/*.json`.
5. Register the route in `src/lib/routes.ts`, and in `navbarData.ts` / `footerData.ts` if it belongs in the menus.
6. Re-run the QA scripts listed in `WEBSITE-QA-REPORT.md` §1.
