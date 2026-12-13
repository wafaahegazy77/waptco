# WAPTCO — Home page · Integration README

**Project:** WAPTCO (Water & Process Technologies Company) corporate website
**Page:** Home · **Route:** `/[locale]/` → `/ar/` (default), `/en/`
**Stage:** First page (this delivery initialises the project foundation)
**Source of truth:** `Home_17.pdf` (Figma export, 1512 × 7005) + `home.zip` assets, following *Build Guide V2*.

---

## 1. Run the project

```bash
npm ci            # or: npm install
cp .env.example .env.local   # optional — leave API_BASE_URL empty to use mock data
npm run dev       # http://localhost:3000  → redirects to /ar/
npm run lint
npx tsc --noEmit
npm run build     # next build --webpack
npm run start
```

Node 20+ (tested on Node 22.23).

### Installed versions (resolved from the guide's ranges)

| Package | Guide | Installed |
|---|---|---|
| next | ^16.2.11 | 16.4.6 |
| react / react-dom | 19.2.4 | 19.2.4 |
| next-intl | ^4.12.0 | 4.15.0 |
| sass | ^1.99.0 | 1.108.2 |
| bootstrap | ^5.3.8 | 5.3.9 |
| gsap | ^3.15.0 | 3.15.1 |
| lenis | ^1.3.23 | 1.3.27 |
| motion | ^12.43.0 | 12.43.0 |
| swiper | ^14.3.0 | 14.4.0 |
| axios | ^1.20.0 | 1.21.1 |
| three | only if required | **not installed** (no 3D in the approved design) |

Added (not in the guide): `babel-plugin-react-compiler` (required by `reactCompiler: true`) and `server-only` (keeps the data loader off the client).

---

## 2. Files added (first page — everything is new)

```
next.config.ts            reactCompiler, trailingSlash, images.unoptimized, next-intl plugin, sass loadPaths
tsconfig.json             strict, @/* → ./src/*
eslint.config.mjs         next core-web-vitals + typescript
.env.example              server-only API placeholders (no secrets)

src/proxy.ts              next-intl middleware (Next 16 "proxy")
src/i18n/routing.ts       locales [ar, en], default ar, Link/usePathname exports
src/i18n/request.ts
src/lang/ar.json          ⚠ proposed Arabic translation — needs client review
src/lang/en.json          exact PDF copy

src/app/layout.tsx                    pass-through root
src/app/[locale]/layout.tsx           <html lang dir>, fonts, providers, Navbar, Footer, metadata
src/app/[locale]/page.tsx             Home composition
src/app/[locale]/not-found.tsx
src/app/fonts.ts                      next/font/local (Inter + IBM Plex Sans Arabic)
src/app/icon.png                      favicon cropped from the supplied logo mark
src/app/styles/scss/style.scss        Bootstrap (grid/reboot/utilities only) + tokens + base
src/app/styles/scss/_helper.scss      breakpoints, mixins, display-heading, eyebrow

src/components/BootstrapClient.tsx    present per guide, NOT mounted (no Bootstrap JS used yet)
src/components/LenisProvider.tsx      single global smooth-scroll (wheel only)
src/components/MotionProvider.tsx     LazyMotion + reducedMotion="user"
src/components/animations/Reveal.tsx  subtle fade-up

src/components/layout/Navbar/   Navbar.tsx (server) · NavbarClient.tsx · navbarData.ts · _Navbar.scss
src/components/layout/Footer/   Footer.tsx · footerData.ts · _Footer.scss
src/components/ui/              Button · SectionTag · SmartLink · Icons

src/components/home/Hero/          Hero.tsx · HeroMotion.tsx · heroData.ts · _Hero.scss
src/components/home/Marquee/       Marquee.tsx · MarqueeMotion.tsx · _Marquee.scss
src/components/home/About/         About.tsx · aboutData.ts · _About.scss
src/components/home/Capabilities/  Capabilities.tsx · CapabilitiesSlider.tsx · _Capabilities.scss
src/components/home/WhyWaptco/     WhyWaptco.tsx · _WhyWaptco.scss
src/components/home/Industries/    Industries.tsx · IndustriesTabs.tsx · _Industries.scss
src/components/home/Compliance/    Compliance.tsx · ComplianceAccordion.tsx · complianceData.ts · _Compliance.scss
src/components/home/Ecosystem/     Ecosystem.tsx · _Ecosystem.scss
src/components/home/Contact/       Contact.tsx · contactData.ts · _Contact.scss

src/lib/api.ts             axios client (server-only env), endpoints map, safeHref()
src/lib/api/home.ts        getHomeData(locale) → API if configured, else mock
src/lib/richTags.tsx       <b> / <br> for mixed-weight headings in translations
src/mock-api/home.en.json  repeated content (cards, steps, stats, tabs, accordion…)
src/mock-api/home.ar.json
src/types/home.ts          typed content contracts
src/types/modules.d.ts

public/fonts/              Inter-Variable.woff2, IBMPlexSansArabic-{300..700}.woff2
public/images/home/<section>/*.webp
public/images/shared/logo|social/*.webp
```

Conventions: PascalCase component folders, snake_case selectors (BEM-like `block__el--mod`), section-local `_Section.scss` imported by its component, Server Components for content, `"use client"` only for interaction/motion (`NavbarClient`, `HeroMotion`, `MarqueeMotion`, `CapabilitiesSlider`, `IndustriesTabs`, `ComplianceAccordion`, `Reveal`).

---

## 3. Section map (PDF → code)

| # | PDF section | Component | Client part |
|---|---|---|---|
| 0 | Floating navbar | `layout/Navbar` | `NavbarClient` (mobile menu, language switch, scroll state) |
| 1 | Hero | `home/Hero` | `HeroMotion` (GSAP intro) |
| 2 | Focus-area ticker | `home/Marquee` | `MarqueeMotion` (pause / off-screen pause) |
| 3 | About WAPTCO + approach i–iii | `home/About` | `Reveal` |
| 4 | Three Connected Capabilities | `home/Capabilities` | `CapabilitiesSlider` (Swiper) |
| 5 | Dark “The Right Technology…” + stats + 01–03 | `home/WhyWaptco` | `Reveal` |
| 6 | Industries & Applications (image + tabs) | `home/Industries` | `IndustriesTabs` (ARIA tabs) |
| 7 | Compliance-oriented approach (A–D) | `home/Compliance` | `ComplianceAccordion` |
| 8 | Tamimi Energy ecosystem | `home/Ecosystem` | `Reveal` |
| 9 | Contact split | `home/Contact` | — (static) |
| 10 | Footer | `layout/Footer` | — (static) |

---

## 4. Translation keys

Namespaces in `src/lang/{ar,en}.json`:
`Meta`, `Common`, `Navbar`, `Hero`, `Marquee`, `About`, `Capabilities`, `Why`, `Industries`, `Compliance`, `Ecosystem`, `Contact`, `Footer` (`Footer.links.*`).

Headings use rich text: `<b>…</b>` = bold weight, plain = light weight, `<br></br>` = forced line break — rendered with `t.rich(key, richTags)`.

Repeated items (marquee words, approach steps, capability cards, stats, value cards, industry tabs, accordion items, ecosystem cards) live in `src/mock-api/home.{ar,en}.json` and are typed by `HomeData` in `src/types/home.ts`.

---

## 5. Mock API / CMS placeholders

`getHomeData(locale)` calls `GET {API_BASE_URL}/pages/home?locale=xx` **only if** `API_BASE_URL` is set (server-only env). Any failure falls back to mock JSON. The expected response shape is exactly `HomeData`.

Content placeholders — **not invented, intentionally empty**:

| Field | Value | Reason |
|---|---|---|
| `industries[industrial].body`, `industries[process].body` | `null` | No copy in PDF → shows “Content pending client approval.” |
| `compliance[B,C,D].body` | `null` | No copy in PDF → same pending message |
| `capabilities[*].href` | `null` | Card ↗ destination not defined → rendered non-interactive |
| `stats[uptime/support].needsConfirmation` | `true` | 99.7% / 24/7 must be confirmed by client before launch |
| `footerData.socialLinks[*].href` | `null` | Social URLs not supplied → icons non-interactive |
| `contactData.contactLinks.enquiry/contact` | `null` | Enquiry form / contact page not designed yet |
| Footer “Technical Support” links | `null` | No target section/page |
| Privacy / Terms | plain text | Marked “(pending)” in the PDF |

Navigation (`navbarData.ts`) points at in-page anchors until inner pages exist. Each item has a `futureRoute` — swap `href` to it when that page ships. `SmartLink` automatically uses the locale-aware `Link` for `/routes`, a plain `<a>` for `#anchors`, and validates CMS URLs via `safeHref()`.

---

## 6. Animation specification

Policy: two notable motions (hero intro + ticker); everything else is a restrained fade or static. No pinning, no scrub, no parallax, no ScrollTrigger on this page.

| Selector | Purpose | Trigger | Timing | Desktop | Mobile | Reduced motion |
|---|---|---|---|---|---|---|
| `.hero_section [data-hero-item]` (GSAP) | Entrance hierarchy: eyebrow → H1 → lead/CTAs | Page load, once | 1.0s, stagger 0.12s, start 0.1s, `power3.out`, y 28px | as spec | y 16px | Skipped; content static. CSS fail-safe reveals after 2.5s if JS fails |
| `.hero_section [data-hero-media] img` (GSAP) | Image settles | Page load | scale 1.06→1, 1.8s | ✓ | ✓ | Skipped |
| `.marquee_section__track` (CSS) | Focus-area ticker | Continuous | 38s linear loop | Running when in view | Same; pause button visible on touch | Static (no animation), toggle hidden |
| `Reveal` (Motion) — about steps, image, why cards, eco cards | Gentle entrance | 20% in view, once | 0.7s, y 24px, stagger 0.08s | ✓ | ✓ | Final state immediately |
| `IndustriesTabs` panel copy (Motion) | Feedback on tab change | Tab select | 0.35s fade/slide 10px | ✓ | ✓ | Instant |
| `ComplianceAccordion` panel (CSS grid rows) | Expand/collapse | Click | 0.45s | ✓ | ✓ | Instant |
| Buttons / cards hover | Affordance | Hover (fine pointers only) | 0.3s | ✓ | none (no hover dependence) | Instant |
| Lenis | Smooth wheel scrolling, anchor offset −96px | Global | duration 1.1 | ✓ | **Off** on coarse pointers (native scroll) | Off |

Performance: GSAP core only is loaded (Hero chunk); Swiper only for the Capabilities chunk; Three.js not installed. Marquee pauses off-screen via IntersectionObserver.

---

## 7. Responsive decisions inferred (PDF is desktop-only)

- **Hero <768px:** content first, then a pre-cropped 4:3 crop (800×600) of the same supplied wave image, faded top/bottom into white. Tablet and up: full-bleed image with the PDF's white fade (Rectangle 2 reproduced as a CSS gradient). **RTL:** image and fade are mirrored so the wave sits opposite the text.
- **Navbar <992px:** logo + menu button; dropdown panel with links, CTA, language switch; scroll is locked while open; closes on Escape, link click, scrim click, or resize to desktop.
- **Capabilities:** slider shows 1.08 cards (<576), 1.4 (<768), 2 (≥768). The PDF's three dots imply three slides, but only two cards were supplied; with two cards on desktop, pagination hides automatically.
- **Why WAPTCO, About, Compliance:** two columns stack; the About left column is sticky on desktop only.
- **Industries:** panel becomes taller (min 460px) on mobile; tabs scroll horizontally inside the panel (no page overflow).
- **Ecosystem:** logo card first, then the two cards stacked; connector lines are desktop-only.
- **Contact:** content first, earth image band below with the badge.
- **Language switch:** not drawn in the PDF; added as a compact `عربي` / `EN` link next to the CTA, and as a full-width button in the mobile menu.

---

## 8. Assets

All imagery is from `home.zip` except two items that are **missing from the ZIP** and were extracted from the approved PDF itself:
- `public/images/home/contact/contact-earth.webp` (earth/water image in Contact)
- `public/images/shared/logo/waptco-logo-white.webp` (white footer logo)

Please supply the original files to replace them. Text-as-image slices from the ZIP (headings, buttons, cards) were **not** used — that content is real HTML text. Images were converted to WebP and resized (≤2400 px wide).

Fonts: no brand font files were supplied. **Inter** (matches the PDF, OFL) and **IBM Plex Sans Arabic** (temporary Arabic face, OFL) are self-hosted. Replace the files in `public/fonts/` and `src/app/fonts.ts` once the brand fonts are confirmed.

---

## 9. Next page checklist

1. Start from this `project-latest.zip` — do not re-scaffold.
2. Add `src/app/[locale]/<route>/page.tsx`, `src/components/<page>/…`, `src/mock-api/<page>.{ar,en}.json`, `src/lib/api/<page>.ts`.
3. Update `navbarData.ts` / `footerData.ts` `href` → `futureRoute` for the new page.
4. If ScrollTrigger is needed, register it in the page's motion component and hook it to Lenis (`lenis.on("scroll", ScrollTrigger.update)`) in `LenisProvider`.
5. Re-run the regression smoke test on `/ar/` and `/en/`.
