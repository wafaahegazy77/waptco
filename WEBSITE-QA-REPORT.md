# WAPTCO Website — QA Report

**Date:** 2026-11-12
**Build:** Next.js 16.4.6, production `next start` (webpack build)
**Browser:** Google Chrome (headless, via Playwright 1.63), Linux
**Scope:** Home, About, Solutions, Industries & Applications, Partners & Technologies, Resources, Contact, in Arabic and English (14 localised pages) plus `/api/enquiry`

The browser and API results below are historical results from this date. The public API integration was updated afterwards; its live response and enquiry destination have not been re-verified against the deployed service.

Legend: ✅ executed and passed · ⚠️ executed, passed with notes · **NOT TESTED** = not executed

---

## 1. Build and code quality (all executed)

| Check | Result |
|---|---|
| `npm ci` from a fresh copy (no node_modules, no .next) | ✅ 403 packages installed |
| `npx tsc --noEmit` (strict) | ✅ 0 errors (fresh copy and working copy) |
| `npm run lint` | ✅ 0 errors, 0 warnings |
| `npm run build` | ✅ 18 static pages generated: 7 routes × 2 locales SSG, plus `/_not-found` and `/icon.png`. `/api/enquiry` is dynamic. No Sass deprecation output |
| Routes | ✅ `/` → 307 `/ar/`; all 14 localised pages return 200; unknown route → 404 |

QA scripts used (kept outside the project): full-page screenshots with overflow and console checks, axe-core 4 injection, Playwright interaction suites, and throttled LCP/CLS measurement.

---

## 2. Responsive and visual (executed)

There were **56 full-page captures**: 7 pages × EN/AR × 1440, 820, 390 and 320 px. Each capture was checked for:
- horizontal overflow (`scrollWidth`, plus a scan for off-canvas elements after scrolling the whole page)
- console errors and failed requests
- exactly one H1 per page
- images without `alt`

**Result: 56/56 pass.**

Issues found and fixed during QA:
- **Resources AR, 320 px:** the search input's intrinsic width forced 49 px of overflow. Fixed with flex `min-width: 0`.
- **Solutions, 320 px:** the framework matrix overflowed by 6 px. Fixed with `table-layout: fixed` and shrinkable columns.
- **Partners, desktop:** detail-panel thumbnails overlapped the "View profile" button. Fixed with grid `minmax(0, …)`.
- **Contrast:** teal small text (`#2aa3b2` on white) failed AA. Replaced with an AA-safe token, `--c-teal-text: #0b7681`.

Visual comparison with the PDFs: every page was reviewed against its PDF at desktop width, plus EN 390 and AR 390. Section order, copy, hierarchy, colours and imagery match. The known deviations are listed in `PAGE-STATUS-MATRIX.md`. Typical differences are:
- live text instead of text-as-image slices
- CSS gradients instead of overlay PNGs
- small spacing differences from the fluid scale

Framework note: on some pages Chrome logs a *warning* (not an error) that a prefetched route's CSS "was preloaded but not used within a few seconds". This comes from Next.js `<Link>` viewport prefetching. It is expected and harmless, so it was left in place.

---

## 3. Navigation and integration (executed)

| Test | Result |
|---|---|
| Navbar (AR): Home → About → Solutions → Industries → Contact | ✅ correct `/ar/<route>/`, `aria-current` on the active item, **page starts at scroll 0** after each navigation |
| Language switch on an inner page | ✅ `/en/solutions/` → `/ar/solutions/` (route kept) |
| Footer links (EN) | ✅ all locale-prefixed: `/en/`, `/en/about/`, `/en/solutions/`, `/en/solutions/#support`, `/en/contact/`, `/en/solutions/#technologies`, `#chemicals`, `/en/industries/`, enquiry → `/en/contact/` |
| Same-page anchors (Solutions hero → `#chemicals`) | ✅ target lands 96 px below the top (navbar offset) |
| Deep link `/en/solutions/#support` | ✅ target at 96 px |
| Cross-page contextual links | ✅ View Technologies → `/partners/`; MSDS → `/resources/#library`; Schedule Technical Review → `/contact/?type=support`; Request Product Documentation → `/contact/?type=chemicals`; Submit a Technical Enquiry → `/contact/?type=technologies` |
| Mobile menu on an inner page (390) | ✅ opens and navigates; menu closes and scroll lock is released |

**Bug found and fixed:** after client navigation, Lenis kept the previous page's scroll position. Pages could open mid-page, for example scrollY 1083 on About. Route-change scrolling is now handled by `LenisProvider`: internal links use `scroll={false}`, and back/forward keeps the browser's own restoration. Re-tested: 0 on every route.

---

## 4. Interactions (executed)

| Feature | Result |
|---|---|
| Home "About" logo-drawing animation (added later) | ✅ armed on load, draws when ≥35% visible; final frame matches the supplied photo (mean pixel diff ≈6/255, anti-aliasing); reduced motion → static complete outline, no SVG; layers not requested until the image is within 600 px |
| Home industries video (added later) | ✅ not requested until the panel nears the viewport; desktop/mobile variants; plays, pauses off-screen; tabs still work; reduced motion → poster only |
| Home hero video (added later) | ✅ request starts only after `load` (≈0.4–0.6 s unthrottled, ≈3.3 s on throttled mobile); LCP element stays the hero IMG (desktop 0.28 s; throttled mobile 2.32 s, unchanged vs before); CLS ≈0; mobile loads `hero-mobile.mp4`; pause/play button works; pauses off-screen and resumes; **not loaded at all** with reduced motion; Save-Data / slow-connection skip **NOT TESTED** (needs real network hints) |
| Solutions mega menu (added later) | ✅ hover opens/closes (EN+AR); chevron button Enter → open, Tab moves into panel, Esc closes and returns focus; card → `/en/solutions/#chemicals` lands at 96 px and menu closes; outside click closes; mobile sub-list opens and card → `/ar/solutions/#support`; axe 0 violations after change |
| Partner directory | ✅ click and ArrowUp/ArrowDown keyboard selection; pending copy shown for entries 02–04 |
| Resource library | ✅ category card filters and scrolls to the library (2 of 8); search "brochure" → 1 of 8; no match → empty message; "All" chip resets |
| Resource preview dialog | ✅ opens a native modal `<dialog>` with focus inside; Escape closes it; 8 download buttons stay disabled (no files supplied) |
| Enquiry form | Historical: `?type=support` pre-selects Technical Support; client validation and type selection work. Current forwarding behaviour has not been browser-verified against the public API |
| `/api/enquiry` | Historical demo-mode response; current code forwards validated payloads to `/api/v1/public/enquiries`. Live success and error response shapes are unverified |
| Home features | ✅ unchanged (see §7) |
| Touch targets | ✅ no interactive element under 24 px on inner pages at 390. The only hits are visually hidden radio inputs and the search input inside its 46 px label |
| Swipe on a real touch device | **NOT TESTED** (emulated touch only) |

---

## 5. Motion and reduced motion (executed)

- One main animation per inner page: `IntroMotion` (GSAP stagger of the hero), **desktop only**. On mobile it is disabled so text paints immediately. That change took mobile LCP for text-led heroes from about 2.6–2.9 s to about 0.7–1.0 s.
- Secondary content uses `Reveal` (a Motion fade-up). The directory panel uses a short cross-fade.
- With `prefers-reduced-motion: reduce`, every `[data-intro-item]` and `[data-intro-media]` is at opacity 1 on all 6 inner pages ✅, and Lenis is not started ✅.
- No pinning, scrubbing or parallax on any page.
- **Motion upgrade (added on request):** `MotionDirector` scroll choreography (section tags, titles, media curtains, staggers), new Compliance accordion, Ecosystem choreography + drawn watermark, globe reveal, Process Framework matrix, Home stat count-up. Checked with frame captures at 0.05–4.2 s for each of these sections ✅.
- Reduced motion: `html.mo` is not set, titles at opacity 1, watermark fully drawn, globe unclipped ✅. JavaScript disabled: content fully visible (framework card opacity 1) ✅.
- Accordion: only one item open at a time, `aria-expanded` follows ✅.
- **Home hero slider (added on request):** autoplay switch at 8 s, pause/play (also pauses videos), back arrow, ← → keys, one `<h1>`, inactive slide `inert` ✅ (EN/AR 1440, EN 390). Glass-wave video requested only ~5.3 s after load (3 s before its slide) ✅. Reduced motion: no autoplay, no `.mp4` requested ✅. Home mobile LCP after the slider: 2.22–2.37 s (5 runs), LCP element still the hero image, CLS 0 ✅. Swipe gesture: **NOT TESTED** on a real touch device.
- **Hero typewriter:** types on load and on every slide change (EN/AR 1440, AR 390); original text restored at the end (0 leftover spans, `<h1>` text intact) ✅. First version shifted lines (caret inside the text flow, CLS up to 0.064) — fixed by moving the caret out of the flow: CLS 0 in 5 runs, LCP 2.27–2.36 s ✅. Reduced motion / no-JS: title visible immediately, no typing ✅. Arabic letters stay joined while typing in Chrome; **Safari NOT TESTED**.
- One React hydration error (#418) appeared once on Solutions (EN, 1440) in the first run right after a server restart. It did **not** reproduce in 33 further loads; cause not identified. **Watch for it.**

---

## 6. Accessibility (axe-core executed)

The axe run covered WCAG 2.0/2.1 A and AA rules on 28 runs: 7 pages × EN/AR × 1440 and 390.

**Result: 0 violations** after the teal-contrast fix.

Also verified:
- one H1 per page
- skip link
- visible `:focus-visible` rings
- breadcrumbs with `aria-current`
- ARIA tabs (Home industries, partner directory)
- labelled form fields with hints and errors linked through `aria-describedby`
- native `<dialog>`

Still **NOT TESTED**:
- screen readers (VoiceOver, NVDA, TalkBack)
- 200% zoom
- Windows High Contrast

---

## 7. Regression: Home page (executed)

- Home heights are identical to the approved baseline at 1440 and 390, in EN and AR.
- The pixel diff is limited to the navbar (new active-state pill, shared feature) and the moving marquee.
- Home links now point to the real routes (About, Contact, Solutions anchors).
- Home interactions (menu, tabs, accordion, slider, marquee pause) are covered by the original suite and still pass.

---

## 8. Performance (lab only, executed) — final review

Profile: mobile 390px, ~1.6 Mbps / 150 ms RTT, 4× CPU slowdown, production build (`next start`), median of 3 runs. See the table appended at the end of this section.

Changes made in the final review:
- **Removed GSAP** (hero intros → CSS keyframes that start at first paint) and **Swiper** (capabilities slider → native CSS scroll-snap): JS per page ~265 KB → ~210 KB (compressed).
- **Solutions hero** no longer preloads the 2400px desktop image on phones (plain `<img fetchpriority="high">` inside `<picture>`).
- **Arabic fonts subset** to Arabic + punctuation/digits (Latin already falls back to Inter): 222 KB → 171 KB for the 5 weights; Arabic Home screenshot unchanged (mean pixel diff 0.46/255).
- **Cache-Control** for `/images`, `/videos`, `/fonts`: 30 days + stale-while-revalidate (was `max-age=0`).
- **Icons**: icon.png 19 KB → 2 KB, plus favicon.ico (5 KB) and apple-icon.
- Already in place: background videos load only after `load` + idle (skipped for reduced motion / Save-Data / 2G–3G), the 2nd hero video ~3 s before its slide, below-fold images lazy, CLS 0 from the hero typewriter (caret moved with transform).

Not done / NOT TESTED:
- No CDN, HTTP/2 push or real-device (field) data — lab numbers only.
- `images.unoptimized: true` (no on-the-fly resizing): images are pre-sized WebP. If the host supports Next image optimisation, it can be switched on later.
- Next.js still prefetches linked routes' code in idle time (default behaviour).

Results after the final review (all 14 pages LCP < 2.5 s, CLS < 0.1; Home TBT 437 → 138 ms, EN JS ~265 → ~215 KB):

| Page | LCP | FCP | TBT | CLS | Transfer (initial) |
|---|---|---|---|---|---|
| en/home | 2.23 s (IMG) | 0.94 s | 138 ms | 0 | 1096 KB |
| en/about | 0.85 s (H1) | 0.85 s | 136 ms | 0 | 427 KB |
| en/solutions | 0.94 s (IMG) | 0.85 s | 109 ms | 0 | 468 KB |
| en/industries | 1.24 s (IMG) | 0.84 s | 136 ms | 0 | 669 KB |
| en/partners | 0.80 s (H1) | 0.80 s | 109 ms | 0 | 537 KB |
| en/resources | 1.98 s (IMG) | 0.76 s | 160 ms | 0 | 532 KB |
| en/contact | 0.74 s (P) | 0.74 s | 199 ms | 0 | 351 KB |
| ar/home | 2.44 s (IMG) | 1.03 s | 77 ms | 0.014 | 1274 KB |
| ar/about | 1.96 s (IMG) | 0.94 s | 74 ms | 0.002 | 604 KB |
| ar/solutions | 1.11 s (text) | 1.09 s | 101 ms | 0.002 | 646 KB |
| ar/industries | 1.15 s (IMG) | 1.10 s | 138 ms | 0.011 | 846 KB |
| ar/partners | 1.01 s (P) | 1.01 s | 87 ms | 0.013 | 714 KB |
| ar/resources | 2.08 s (IMG) | 0.88 s | 295 ms | 0.013 | 709 KB |
| ar/contact | 0.92 s (H1) | 0.92 s | 251 ms | 0.001 | 528 KB |

Transfer on Home includes the 444 KB mobile hero video, which starts only after `load` + idle. Arabic pages add ~171 KB of Arabic fonts; their small CLS (≤0.014) is the font swap.

SEO checks (executed): every page has a unique title and description, canonical, hreflang ar/en/x-default, Open Graph + Twitter tags, one `<h1>`, alt on every image; JSON-LD parses (Organization + WebSite); `/robots.txt`, `/sitemap.xml` (14 URLs), `/favicon.ico` return 200. With a placeholder https `NEXT_PUBLIC_SITE_URL` the build emits `index, follow`, absolute canonicals/OG URLs and an `Allow` robots.txt; without it, `noindex` + `Disallow: /` ✅. Real domain, Search Console submission and rich-results validation: **NOT TESTED** (no domain yet).


### Update — Partners / Resources / footer changes (on request)
- 42/42 screenshot checks OK (7 pages × EN/AR × 1440/390/320), axe 0 violations (28 pages), interaction suite passes (directory now lists the 4 Tamimi Energy group companies), no page errors.
- Resources hero rebuilt in HTML: EN mobile LCP 1.98 s → 0.84 s, page weight 532 → 367 KB. Partners EN 0.90 s / AR 1.10 s.
- Preview: directory switching, footer links and credit verified.

## 9. Translation status

| Locale | Status |
|---|---|
| English | exact PDF copy on all pages |
| Arabic | full coverage on all 7 pages, but a **proposed translation**. Flagged with `_review` in `src/lang/ar.json` and each `*.ar.json`; needs client approval |

Fonts: Inter, plus IBM Plex Sans Arabic as a temporary face; brand fonts were not supplied.

---

## 10. Unresolved issues (need client or designer input)

See `PAGE-STATUS-MATRIX.md` §3 for the full list. In order of impact:
1. **Enquiry delivery:** confirm the public API forwards submissions to the intended destination; also confirm privacy wording and official contact details.
2. **Sample resource files** (4) and future documents.
3. **Unconfirmed performance and compliance claims:** Industries "Up to 40%", WHO, 24/7, Potable Certified; Home 99.7%.
4. **Partner profiles 02–04** and the "View profile" destination.
5. **Industries sub-application row destinations** (9).
6. **Menus:** whether Partners and Resources should appear in the Navbar or Footer.
7. **About copy:** duplicated copy in the "Why WAPTCO" cards.
8. **Brand fonts and original image files** (earth image, white logo).
9. **Arabic translation approval.**
10. **Home gaps from the first delivery:** third capability card, Industrial/Process tab copy, accordion B–D.

No critical build, routing, mobile, accessibility or visual blocker remains.
