# Value Grade Agency — UI/UX Design System

The complete UI/UX specification for the Value Grade Agency (VGA) website, client portal and admin console. It documents the design **as built** in this repository, so every value here maps to real code.

> **Open first:** [`style-guide.html`](style-guide.html) — a visual, self-contained style guide (palette, type, components, page blueprints). Double-click to open in any browser; no build step.

---

## Contents

| # | Document | What it answers |
|---|---|---|
| 00 | [style-guide.html](style-guide.html) | What does it look like? (visual reference) |
| 01 | [Brand foundations](01-brand-foundations.md) | Who is VGA, what's the idea, how do we sound? |
| 02 | [Design tokens](02-design-tokens.md) | Colour, type, spacing, radius, elevation, texture |
| 03 | [Components](03-components.md) | Every UI component: anatomy, variants, states, rules |
| 04 | [Layout & responsive](04-layout-and-responsive.md) | Gutter, grid, breakpoints, section rhythm |
| 05 | [Information architecture & flows](05-information-architecture.md) | Sitemap, navigation, conversion paths, user journeys |
| 06 | [Page specifications](06-page-specs.md) | Section-by-section wireframes for every public page |
| 07 | [Portal, auth & admin](07-portal-and-admin.md) | The product UI: dashboard, onboarding, admin console |
| 08 | [Motion](08-motion.md) | Easing, durations, choreography, reduced motion |
| 09 | [Accessibility](09-accessibility.md) | Measured contrast, keyboard, ARIA, known issues |
| 10 | [Content & voice](10-content-and-voice.md) | Tone, headline formula, microcopy, data rules |
| — | [tokens/tokens.json](tokens/tokens.json) | Machine-readable tokens (W3C format) for Figma/Style Dictionary |
| — | [screens/](screens/) | **93 screenshots** of the real UI (see below) |

## The pictures — `screens/`

Captured from the production build (`next build && next start`), with the splash and cookie banner dismissed except where they are the subject. Desktop is 1440px, mobile 390px at 2× (retina).

| Folder | What's inside |
|---|---|
| `website/desktop/` | Full-page captures of all 10 public pages |
| `website/hero-fold/` | Above-the-fold views at retina, i.e. what a visitor sees first |
| `website/mobile/` | Full-page mobile captures |
| `website/mobile-storyboards/` | Each mobile page cut into phone-height frames on one sheet, the easiest way to review mobile |
| `states/` | Mega menus, scrolled header, FAQ open, form validation, mobile menu, sticky mobile CTA, splash, cookie consent, ⌘K palette, portal drawer |
| `auth/` | Login, onboarding and forgot password (desktop + mobile) |
| `portal-client/` | All 15 client dashboard screens + 4 mobile |
| `portal-creator/` | Creator overview, payouts, receipts, verification (desktop + mobile) |
| `admin/` | Admin login, dashboard, enquiries, creator applications, subscribers, accounts, wallets, settings |

Portal and admin figures are **demo data**.

---

## Design in one paragraph

VGA sells **control, not hype**: creator marketing that finance, legal and compliance will sign off on. The interface carries one metaphor — **Graded & Verified** — through a restrained palette (deep forest greens, warm off-whites, and a single orange accent), one typeface (Montserrat), status pills (`VERIFIED`, `APPROVED`, `PAID`), a ledger-like background grid, and "product fragment" cards that show the workflow instead of describing it. Pages alternate light, cream and dark bands for rhythm and close on one strong call to action.

## The five rules

1. **Orange is a signal, never a surface.** Use it for CTAs, the one highlighted word, dots, progress and the active state. Never as large fills or as text on light backgrounds (use `orange-deep`).
2. **One focal point at the top, one at the end.** Solid orange `mark-block` highlight is reserved for the page H1 and the final CTA. Section headings use the quieter `mark-line` underline.
3. **Show the proof.** Use product fragments, status pills and checklists in place of stock photos and adjectives. Every number needs a source or a VGA sign-off. Label demo data "Illustrative".
4. **Rhythm by tone.** Light → cream → light → dark → light → forest CTA. Never place two identical tones next to each other unless one is a hero.
5. **Calm motion that respects users.** Fade up once, lift on hover, and nothing that loops for attention except the status dot. `prefers-reduced-motion` turns everything off.

## Source-of-truth map

| Concern | Code |
|---|---|
| Tokens & utilities | [app/globals.css](../app/globals.css) |
| Typeface | [app/layout.js](../app/layout.js) (Montserrat via `next/font`) |
| Navigation & site config | [lib/site.js](../lib/site.js) |
| Copy & content data | [lib/content.js](../lib/content.js) |
| Marketing components | [components/](../components/) |
| Portal UI kit | [components/portal/ui.jsx](../components/portal/ui.jsx) |
| Admin UI kit | [components/admin/ui.jsx](../components/admin/ui.jsx) |
| Original research & direction | [docs/design-direction.md](../docs/design-direction.md) |

> **Note on `docs/design-direction.md`:** that document proposed Sora/Inter/JetBrains Mono and a dark hero. The shipped design moved to **Montserrat only** and a **light, product-led hero**. Where they differ, this folder is current.

## Maintaining this folder

- When you change a token in `globals.css`, update `02-design-tokens.md`, `tokens/tokens.json` and the swatches in `style-guide.html`.
- When you add a component, give it a section in `03-components.md` using the same template (Purpose → Anatomy → Variants → States → Do/Don't → Code).
- Re-run the contrast check in `09-accessibility.md` for any new colour pairing.
