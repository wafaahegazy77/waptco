# WAPTCO — Page Status Matrix

**Legend**

- **Impl:** ✅ implemented as in the PDF · ⚠️ implemented, but part of the content is pending or inferred
- **Assets:** ✅ supplied asset used · 🔁 reused from another page's supplied assets · 🧩 extracted from the approved PDF (original requested) · ✏️ generic UI icon drawn in code · — none needed
- **Mobile:** ✅ reviewed in screenshots at 390 and 320 (EN and AR); all mobile layouts are *inferred*, because every PDF is desktop-only
- **i18n:** EN = exact PDF copy · AR = proposed translation, pending review
- **Tests:** S = screenshots at 1440/820/390/320 in EN+AR with no overflow and no console errors · A = axe WCAG A/AA, 0 violations (1440 and 390, EN+AR) · I = interaction test executed · L = lab LCP/CLS measured

---

## 1. Pages

| Page | Route | Impl | Mobile | EN | AR | Tests | Mobile LCP (lab)* |
|---|---|---|---|---|---|---|---|
| Home | `/[locale]/` | ⚠️ (content gaps carried over from the first delivery) | ✅ | ✅ | proposed | S A I L | 2.28–2.32 s |
| About | `/[locale]/about/` | ✅ | ✅ | ✅ | proposed | S A I L | 0.82 s |
| Solutions | `/[locale]/solutions/` | ✅ | ✅ | ✅ | proposed | S A I L | 1.10–1.13 s |
| Industries & Applications | `/[locale]/industries/` | ⚠️ (link rows without destinations) | ✅ | ✅ | proposed | S A I L | 1.39–1.47 s |
| Partners & Technologies | `/[locale]/partners/` | ⚠️ (directory entries 02–04 incomplete by design) | ✅ | ✅ | proposed | S A I L | 0.94–1.04 s |
| Resources | `/[locale]/resources/` | ⚠️ (no sample files supplied) | ✅ | ✅ | proposed | S A I L | 2.04–2.07 s |
| Contact | `/[locale]/contact/` | ⚠️ (demo submission; privacy text is a placeholder per the PDF) | ✅ | ✅ | proposed | S A I L | 0.74–0.75 s |

\*390 px, about 1.6 Mbps / 150 ms RTT, 4× CPU throttling, local production server, 2 runs each. CLS was 0 on every page. These are lab numbers, not field data.

---

## 2. Sections

### About (`/about`)
| # | Section | Impl | Assets | Motion | Notes |
|---|---|---|---|---|---|
| 1 | Hero: breadcrumb, tag, H1, facts strip over full-width image | ✅ | ✅ `Rectangle 1` (team) | IntroMotion (desktop) | facts card overlaps the image on desktop; stacks on mobile |
| 2 | Company overview: three-tone paragraph, 3 pillars | ✅ | — | Reveal | |
| 3 | Vision & Mission: white and glass cards on a water background | ✅ | ✅ `Group 36` | Reveal | icons ✏️ |
| 4 | Why WAPTCO: W-mark image, 3 icon cards | ⚠️ | ✅ `Group 16` | Reveal | **copy issue in the PDF**: card 3 body repeats card 1, and card 2 body describes chemical supply. Implemented exactly as supplied |
| 5 | Group relationship: org chart, TAMIMI ENERGY watermark | ✅ | 🔁 logo | Reveal | watermark is CSS outline text |
| 6 | Contact split (shared with Home) | ✅ | 🧩 earth image | — | |

### Solutions (`/solutions`)
| # | Section | Impl | Assets | Motion | Notes |
|---|---|---|---|---|---|
| 1 | Hero panel: H1, lead, 3 anchor cards | ✅ | ✅ `Section - HERO` (+ mobile crop) | IntroMotion | anchors scroll to `#technologies / #chemicals / #support` |
| 2 | Process framework matrix | ✅ | — | Reveal | accessible `<table>`; ✓ and ○ have text alternatives |
| 3 | 01 Water Treatment Technologies | ✅ | ✅ infinity-loop wave | Reveal | "View Technologies" → `/partners` (*inferred link*) |
| 4 | 02 Industrial Chemicals (dark) | ✅ | ✅ `Group 37` | Reveal | "Browse Catalogue" → `#catalogue`, "MSDS Library" → `/resources#library` (*inferred*). The "Dosing Skid • 400L" chip is decorative |
| 5 | 03 Technical Support | ✅ | ✅ `Group 38` | Reveal | "Schedule Technical Review" → `/contact?type=support` (*inferred*) |
| 6 | Catalogue table and status pills | ✅ | 🔁 Home drums image | Reveal | the table becomes cards on mobile |
| 7 | Contact split, compact ("Submit a Technical Enquiry") | ✅ | 🧩 earth image | — | primary → `/contact?type=technologies` |

### Industries & Applications (`/industries`)
| # | Section | Impl | Assets | Motion | Notes |
|---|---|---|---|---|---|
| 1 | Hero: H1, CTA, 3 staggered image cards | ✅ | 🔁 drums / ✅ earth `Group 41` / ✅ wave `Group 42` (720 px crops) | IntroMotion | cards link to the section anchors |
| 2 | "Requirements vary by": 4 factors | ✅ | — | Reveal | |
| 3 | 01 Industrial / 02 Potable / 03 Process blocks | ⚠️ | ✅ `Group 40/41/42` | Reveal | the 9 sub-application rows have **no destination**, so they are non-interactive. "Up to 40% chemical savings", "WHO", "24/7" and "Potable Certified" are shown as supplied and **need client confirmation** |
| 4 | Discovery: 4 question cards | ✅ | — | Reveal | "Explore" → `/contact` (*inferred*) |
| 5 | Explore capabilities list (2024 / Live / 360°) | ✅ | — | Reveal | arrows → `/solutions` (*inferred*) |
| 6 | CTA banner "Discuss Your Application" | ✅ | ✅ `Section` (shared, + mobile crop) | — | → `/contact` |

### Partners & Technologies (`/partners`)
| # | Section | Impl | Assets | Motion | Notes |
|---|---|---|---|---|---|
| 1 | Hero: H1, lead, partner network diagram | ✅ | 🔁 logo, ✏️ technology glyphs | IntroMotion (nodes) | example nodes only; no real logos |
| 2 | Technology relationships split card | ✅ | ✅ `Water treatment plant` | Reveal | button → `#directory` |
| 3 | Example partner directory (master/detail) | ⚠️ | ✏️ glyphs, 🔁 2 thumbnails | Motion crossfade | ARIA vertical tabs. Only entry 01 has full copy in the PDF; 02–04 show "pending" or "to be confirmed". "View profile" is non-interactive |
| 4 | Illustrative technology categories (4) | ✅ | ✏️ glyphs | Reveal | |
| 5 | What an approved profile will show (A–F timeline) | ✅ | ✅ `Background` (drums) | Reveal | |
| 6 | CTA banner | ✅ | ✅ shared | — | |

### Resources (`/resources`)
| # | Section | Impl | Assets | Motion | Notes |
|---|---|---|---|---|---|
| 1 | Hero: H1, 2 CTAs, 3 sample-document mockups | ✅ | ✅ 3 × `Background+HorizontalBorder+Shadow` (460 px) | IntroMotion | "Request Product Documentation" → `/contact?type=chemicals` |
| 2 | Library categories (5) with entry counts | ✅ | — | — | clicking a category filters the library and scrolls to it |
| 3 | Sample resource library: search, filter chips, 8 entries | ⚠️ | ✏️ file glyph | — | Preview opens an accessible `<dialog>`. Download stays **disabled** until a file `url` is supplied, including the 4 "Sample file available" entries |
| 4 | CTA banner | ✅ | ✅ shared | — | |

### Contact (`/contact`)
| # | Section | Impl | Assets | Motion | Notes |
|---|---|---|---|---|---|
| 1 | Hero: H1, lead, 3-step list | ✅ | — | IntroMotion | |
| 2 | Step 1: enquiry type (4 radio cards) | ✅ | ✏️ CSS W-mark bars | — | `?type=` pre-selects; General is the default, as in the PDF |
| 3 | Step 2: details (name, organisation, email, phone, country/city) | ✅ | — | — | client and server validation, `aria-invalid`, focus moves to the first error |
| 4 | Step 3: message and "Add technical details" | ⚠️ | — | — | the expander's fields are not specified in the PDF; **one optional textarea was inferred** |
| 5 | Privacy notice placeholder, Send Enquiry | ⚠️ | — | — | wording is a placeholder, as in the PDF. Submission is validated by `/api/enquiry` and forwarded to `/api/v1/public/enquiries` |
| 6 | Sidebar: enquiry summary and progress, next steps, contact details, urgent support | ✅ | — | — | sticky on desktop; placed after the form on mobile |

### Home (`/`) — first delivery, regression-checked
All 11 sections are unchanged visually. The pixel diff against the approved Home build shows changes only in:
- the navbar: active "Home" pill, a new shared feature
- the moving marquee: animation frame

Links that pointed at in-page anchors now point at the real routes (About, Contact, Solutions anchors). Content gaps from the first delivery remain; see `docs/home-delivery/QA-Report.md`.

---

## 3. Missing or ambiguous inputs (consolidated)

| Item | Page | Status |
|---|---|---|
| Brand font files | all | Inter and IBM Plex Sans Arabic used as placeholders |
| Original earth image and white logo | Home, About, Solutions | extracted from the Home PDF |
| Arabic copy | all | proposed translation (`_review` flags in JSON) |
| Partners and Resources in the Navbar or Footer | global | not top-level items; linked from the Solutions mega menu ("Related") and in-page |
| Home hero slider + "Glass Wave" slide | Home | **added on request** — slide 2 copy is borrowed from the approved "Why WAPTCO" section; dedicated copy needed. GetLayers clip: licence terms to be confirmed by the client |
| Compliance items 2–4 body | Home | **repeat item 1's copy on request** — real copy still needed |
| Footer social links | global | **LinkedIn + X only (on request)**; LinkedIn icon drawn to match the supplied set; profile URLs not supplied (non-interactive) |
| Site-wide motion upgrade (accordion, ecosystem, globe, process framework, section titles) | all | **added on request** |
| Home industries panel video (replaces panorama photo) | Home | **added on request** — client clip; first frame is the poster |
| Home About photo — logo outline draw-on animation | Home | **added on request**; the outline was separated from the photo by inpainting (minor smudges only visible mid-animation). Same photo on About hero / Solutions support stays static |
| Home hero background video | Home | **added on request** — client-supplied clip, re-encoded; lazy-loaded so it does not affect LCP |
| Solutions mega menu | global | **added on request** (design based on the client reference screenshot, creative interpretation — not in the PDFs) |
| Sample resource files (4) | Resources | not supplied; downloads disabled |
| Partners directory / diagram | Partners | **Tamimi Energy group companies (on request)** — GET Water, GPDS, Global Construction with original logos; descriptions from tamimienergy.com; group approval to feature them recommended |
| Inspire Studio credit link | global | https://inspire.com.sa — to confirm |
| Sub-application row destinations (9) | Industries | none; rendered non-interactive |
| Performance claims ("Up to 40%", WHO, 24/7, Potable Certified, 99.7%) | Industries, Home | shown as supplied; need confirmation |
| Why-WAPTCO card copy duplication | About | flagged; implemented as supplied |
| "Add technical details" fields | Contact | one optional textarea inferred |
| Enquiry delivery destination, privacy wording, official contact details | Contact | pending confirmation against the public API and approved content |
| Social URLs, Privacy and Terms pages | global | pending; shown as "(pending)" or non-interactive |
