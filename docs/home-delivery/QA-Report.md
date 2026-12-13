# WAPTCO — Home page · QA Report

**Date:** 2026-11-12 · **Build:** Next.js 16.4.6 (webpack), production server (`next start`)
**Browser used for testing:** Google Chrome (headless, via Playwright 1.63) on Linux
**Reference:** `Home_17.pdf` (single 1512 × 7005 desktop artboard)

Legend: ✅ passed · ⚠️ passed with notes · ❌ failed · **NOT TESTED**

---

## 1. Build and code quality

| Check | Command | Result |
|---|---|---|
| Clean install | `npm ci` (fresh copy, no node_modules) | ✅ 403 packages, exit 0 |
| Type check | `npx tsc --noEmit` | ✅ exit 0, no errors |
| Lint | `npm run lint` | ✅ exit 0, 0 errors, 0 warnings |
| Production build | `npm run build` (`next build --webpack`) | ✅ compiled; `/ar` and `/en` statically prerendered (SSG); no Sass deprecation output |
| Routes | `/` → 307 → `/ar/`; `/ar/` 200; `/en/` 200 | ✅ |

## 2. Browser checks (actual Next.js app)

Full-page screenshots captured for **EN and AR at 1440, 820, 768, 390 and 320 px** (10 captures, in `qa-screenshots/`).

| Check | Result |
|---|---|
| Horizontal overflow (scrollWidth vs clientWidth plus off-canvas element scan), all 10 combinations | ✅ none |
| Console errors and warnings, all 10 combinations | ✅ none (earlier favicon 404 fixed; unused Arabic-font preload warning on EN fixed) |
| Failed network requests (≥400) | ✅ none |
| Broken images, images missing `alt` | ✅ 0 / 0 |
| One `<h1>` per page, logical heading order | ✅ |
| Language switch EN → AR (navbar link) | ✅ goes to `/ar/` with `dir="rtl" lang="ar"` |

### Interactions

| Feature | Test | Result |
|---|---|---|
| Mobile menu (390) | open / `aria-expanded` / Escape closes and returns focus to the toggle / link click closes and scrolls to section (offset 96px) | ✅ |
| Mobile menu toggle size | 46 × 46 px | ✅ |
| Capabilities slider (390) | 2 pagination dots; clicking dot 2 activates slide 2 | ✅ |
| Capabilities slider (1440) | both cards fit → pagination hidden by `watchOverflow` | ✅ (as designed; see §4 on the third card) |
| Industries tabs | default = Potable (as in the PDF); ArrowRight, Home keys move selection; panel updates | ✅ |
| Compliance accordion | A open by default; clicking B opens B and closes A | ✅ |
| Keyboard | Tab order: skip link → logo → nav links…; visible focus outline (`solid`, cyan) | ✅ |
| Touch targets < 32 px at 390 | none found after the fix (footer links raised to 32 px) | ✅ |
| Hover dependence | No hover-only content; hover effects are scoped to `(hover:hover) and (pointer:fine)` | ✅ |
| Swipe gesture on a real touch device | **NOT TESTED** (emulated touch only) | — |

### Reduced motion (`prefers-reduced-motion: reduce`)

| Check | Result |
|---|---|
| Hero items visible immediately (opacity 1) | ✅ |
| Marquee animation `none`, pause button hidden | ✅ |
| Lenis not initialised | ✅ |
| Default motion: marquee running, Lenis active (desktop) | ✅ |

### Accessibility (axe-core 4, WCAG 2.0/2.1 A + AA rules)

| Page | Result |
|---|---|
| EN 1440, EN 390, AR 1440, AR 390 | ✅ **0 violations** (the earlier `aria-prohibited-attr` on placeholder social icons was fixed) |

Automated checks don't replace a manual screen-reader pass. **Screen reader testing (VoiceOver/NVDA): NOT TESTED.**
Contrast note: two PDF greys failed AA for body-size text and were darkened: `#7f82ae` → `#62668f` and `#9da3b2` → `#6b7186`. White text on photographic cards relies on scrims; axe can't fully evaluate text over images, so treat those as **manually reviewed only**.

### Performance (local lab measurements, not field data)

| Scenario | LCP | CLS |
|---|---|---|
| Desktop 1440, no throttling (localhost) | ~0.2 s | 0.0001 |
| Mobile 390, ~1.6 Mbps / 150 ms RTT + 4× CPU, EN (3 runs) | 2.19–2.37 s (hero image) | 0 |
| Same, AR (3 runs) | 2.30–2.34 s | 0.012 (Arabic font swap) |

The targets (LCP ≤ 2.5 s, CLS ≤ 0.1) are met **in these local lab runs only**. **INP: NOT TESTED** (it needs real-user interaction data). **Lighthouse and field (CrUX/RUM) data: NOT TESTED.** Optimisation applied: an 800×600 pre-cropped mobile hero image (75 KB) with `fetchpriority="high"`, and Arabic fonts no longer preloaded on English pages.

## 3. Regression

First page, so there are no earlier pages to regress. The shared Navbar, Footer, language switching, global SCSS and the mock-API path were smoke-tested on both locales (above).

---

## 4. Visual comparison with the PDF (1440 vs 1512 artboard)

Section order, copy, colours, typography (Inter), imagery and hierarchy match the PDF. Known differences:

| # | Area | Difference | Type |
|---|---|---|---|
| 1 | Overall | Page is ~5% taller at 1440 than the artboard (7364 px vs 7005 px at 1512), mainly a little extra air in About and Compliance from the fluid spacing scale | Minor, tunable |
| 2 | Hero | The white fade (Rectangle 2) is reproduced as a CSS gradient from the sampled alpha profile rather than a 4536 px PNG | Implementation choice |
| 3 | Navbar | Added a language switch (`عربي` / `EN`); not in the PDF | Inferred, needed for bilingual site |
| 4 | Capabilities | Heading says “Three”, but the PDF shows only two cards (Tech, Chemical) and three dots. No third card was invented | **Missing content** |
| 5 | Capabilities | The copy sentence “Each card now has scrim for text readability.” was treated as a designer annotation and not rendered | **Needs confirmation** |
| 6 | Why WAPTCO | Tag repeats “Our Core Areas” (as in the PDF) | Likely PDF typo; flagged |
| 7 | Ecosystem | Tag repeats “Compliance-Oriented Approach” (as in the PDF) | Likely PDF typo; flagged |
| 8 | Ecosystem | “TAMIMI ENERGY” watermark is live outlined text (CSS stroke) instead of the PNG slice; same position/feel | Implementation choice |
| 9 | Industries | Only “Potable-Water Treatment” has copy; the other two tabs show “Content pending client approval.” | **Missing content** |
| 10 | Compliance | Accordion B, C, D have no copy; they show the same pending message | **Missing content** |
| 11 | Contact | Earth image and white footer logo aren't in `home.zip`; extracted from the PDF | **Missing assets** |
| 12 | Typography | Two muted greys darkened for AA (see §2) | Accessibility |
| 13 | Footer | “Technical Support” links and social icons have no destinations → non-interactive | Missing URLs |

## 5. Mobile and RTL findings (all inferred; the PDF has no mobile or Arabic designs)

- Mobile layouts were recomposed (content-first hero, stacked grids, slider, scrolling tab row, stacked ecosystem). Details are in Integration-README §7.
- RTL: logical properties throughout. Arrows are mirrored (`.flip_rtl`), hero image and fade are mirrored on ≥768 px, tab arrow keys are direction-aware, and the slider bleed mirrors. The marquee keeps an LTR track and RTL text.
- Arabic copy is a **proposed translation** (flagged with `_review` in `ar.json` and `home.ar.json`) and needs client sign-off.
- Arabic font is a temporary IBM Plex Sans Arabic.

## 6. Outstanding items (need client or designer input)

1. Third capability card (title, copy, image), or change the heading to “Two”.
2. Copy for the Industrial and Process tabs, and for accordion items B, C and D.
3. Confirm the 99.7% uptime and 24/7 support claims.
4. Original files for the earth image and the white logo; brand font files.
5. Destinations: capability card arrows, Request an Enquiry / Contact WAPTCO (form or page), Request Product Documentation, social profiles, Privacy and Terms.
6. Confirm the two duplicated section tags and the designer-note sentence.
7. Approve the Arabic translation.

**No critical build, routing, content-integrity, mobile or visual blocker remains**. The items above are content gaps documented, not invented.
