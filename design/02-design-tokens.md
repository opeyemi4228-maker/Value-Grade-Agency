# 02 · Design Tokens

Defined in [app/globals.css](../app/globals.css) under `@theme` (Tailwind v4). Machine-readable copy: [tokens/tokens.json](tokens/tokens.json).

---

## 1. Colour

### Brand

| Token | Hex | Tailwind | Role |
|---|---|---|---|
| `forest` | `#002F1F` | `bg-forest` `text-forest` | Primary. Default text on light, dark bands, dark buttons, active nav |
| `ink` | `#011C13` | `bg-ink` `text-ink` | Deepest. Footer, "ink" bands, **text on orange** |
| `emerald` | `#01402B` | `bg-emerald` | Raised surface on dark: icon chips, gradient stops, hover on dark buttons |
| `orange` | `#FF6A00` | `bg-orange` `text-orange` | **The only accent.** CTAs, highlight block, dots, progress, focus ring, selection |
| `orange-soft` | `#FF8A3D` | `text-orange-soft` | Links on dark backgrounds, gradient partner |
| `orange-deep` | `#C2410C` | `text-orange-deep` | Orange **text on light** (passes AA, 4.7–5.2:1) |

### Neutrals

| Token | Hex | Role |
|---|---|---|
| `soft` | `#F4F4F2` | Page background (`body`), text on dark |
| `cream` | `#F7F4EC` | Alternate light band (solution, audiences, FAQ) |
| `white` | `#FFFFFF` | Cards on soft/cream, header bar, form fields |
| `line` | `#E4E2DA` | Hairline borders (admin) |
| `muted` | `#78716C` | Secondary text (stone-500 from usegrade.com) |

### Opacity ramps (how text hierarchy is built)

The palette stays small because hierarchy comes from **opacity on one hue**, not extra greys.

| On light (forest /x) | Use | On dark (soft /x) | Use |
|---|---|---|---|
| `forest` 100% | Headings, primary text | `soft` 100% | Headings |
| `forest/85` | Row labels | `soft/85` | List items |
| `forest/70` | Card body copy | `soft/70` | Lead paragraphs on dark |
| `forest/65` | Page-hero intro | `soft/65` | Section intros, card body on dark |
| `forest/45` | Breadcrumb, footnotes ⚠ | `soft/60` | Footer meta |
| `forest/30` | Decorative numbers ("01") | `soft/30` | Ghost borders |
| `forest/[0.06]` | Card rings, active nav bg | `soft/10` | Card borders on dark |

⚠ Values under `/65` on light fail AA for body text. See [09-accessibility.md](09-accessibility.md).

### Status colours (product UI)

| Status | Background | Foreground | Used for |
|---|---|---|---|
| Success / up / converted / verified | `#E6F4EC` (`emerald-50`) | `#0B6B45` (`emerald-700`) | DeltaPill up, Paid, Verified |
| Danger / down | `#FDECEA` | `#B42318` | DeltaPill down, failed |
| Warning / pending / new | `orange/10` | `orange-deep` | Pending approval, New enquiry |
| Info / contacted | `#EAF2FC` | `#1C5CAB` | Admin enquiry state |
| Qualified | `#F0EDFB` | `#4A3AA7` | Admin enquiry state |
| Neutral / archived | `forest/[0.05]` | `forest/55` | Archived, draft |

### Chart palette (admin)

`current #0F7A52` · `previous #9AA8A1` · `grid #E9EBE6` · `axis #7C8A83` · `track #DFE3DE` · `target #FF6A00`. The top bar uses a `#16935F → forest` gradient. Portal charts use `forest` with an orange marker on the latest point.

### Usage proportions

Aim for about **60% neutrals (soft/cream/white) · 30% greens · ≤10% orange** per screen. Orange should feel like punctuation.

---

## 2. Typography

**One family: Montserrat** (Google Fonts, loaded via `next/font`, `display: swap`), used for headings, body, figures and labels. Numbers use `tabular-nums` in place of a mono face; `--font-mono` intentionally points to Montserrat.

### Global settings

- `body`: `letter-spacing: -0.01em`, `antialiased`, `text-rendering: optimizeLegibility`
- `h1–h4`: `text-wrap: balance` · `p`: `text-wrap: pretty`
- `.display` utility: Montserrat 600, `-0.03em`, line-height 1.2

### Type scale

| Role | Size (base → md → lg/xl) | Line height | Weight | Tracking | Component |
|---|---|---|---|---|---|
| **Home H1** | 30 → 36 → 48px | 36 → 44 → 56px | 700 | -0.03em | `Hero` |
| **Page H1** | 38.4 → 54.4 → 64px | 1.08 | 600 | -0.03em | `PageHero` |
| **CTA H2** | 30 → 36 → 48px | 36 → 44 → 56px | 700 | -0.03em | `FinalCTA` |
| **Section H2 (lg)** | 24 → 30 → 36px | 32 → 40 → 44px | 600 | -0.03em | `SectionHeader` |
| **Section H2 (md)** | 20 → 24 → 30px | 28 → 32 → 36px | 600 | -0.03em | `SectionHeader size="md"` |
| **Card H3** | 18 → 20px | 28px | 600 | -0.02em | `IconCards`, problem cards |
| **Nav card title** | 24px | 1.2 | 600 | -0.03em | Mega menu |
| **Lead** | 18 → 20px | 28 → 32px | 500 | -0.02em | Hero, CTA body |
| **Intro** | 16 → 18px | 1.625 | 500 | -0.02em | Section intro |
| **Body** | 15–16px | 1.625 | 500 | -0.01em | Cards, FAQ answers |
| **UI / button** | 14–16px | 1 | 500 | -0.01em | Buttons, nav |
| **Eyebrow** | 13px | 20px | 700 | 0.05em, UPPERCASE | `Eyebrow` |
| **Breadcrumb** | 11px | — | 700 | 0.16em, UPPERCASE | `PageHero` |
| **Pill** | 10px | — | 500 | 0.05em, UPPERCASE | `StatusPill` |
| **Portal H1** | 24 → 28px | 32 → 36px | 700 | -0.03em | `PageTitle` |
| **Admin H1** | 26.4px | — | 800 | -0.03em | `PageHeader` |
| **Stat value** | 25.6px | tight | 600 | -0.03em, tabular | `Stat` |

> Body copy is **medium (500)** by default, not regular. This gives Montserrat the sturdier, editorial feel of the reference sites. Use 400 only for placeholders and long legal text.

### Highlight devices

| Utility | Look | Allowed on |
|---|---|---|
| `mark-block` | Solid orange block, ink text, 0.2em radius | **Page H1 + final CTA only** (one per location) |
| Home hero variant | `mark-block` + `-rotate-1` + `rounded-lg` | Homepage H1 word "trust" |
| `mark-line` | Orange underline at 94%, 0.12em thick | Section H2s |
| `text-glow` | Orange gradient text + glow | Reserved for dark showcase moments; use sparingly |

Authoring: wrap the word in brackets in content, e.g. `"A clear campaign [cycle]"`. `highlight()` in [components/Headline.jsx](../components/Headline.jsx) renders it. For H1s the plain text also goes in an `sr-only` span so screen readers don't hear the visual split.

---

## 3. Spacing & sizing

Tailwind's 4px base scale. Key rhythm values:

| Token | Value | Use |
|---|---|---|
| `gutter` | `max(clamp(1.25rem, 4vw, 3.5rem), (100% − 86rem)/2)` | Side padding everywhere; content caps at **86rem (1376px)** |
| Section padding | `py-16` → `md:py-24` (64 → 96px) | `Section` |
| Problem section | `pt-8 pb-24 sm:pb-32` | Tighter top after industry strip |
| Hero top | `pt-40` → `sm:pt-44/48` (160 → 176/192px) | Clears fixed header + announcement |
| Final CTA | `py-20` → `md:py-28` | |
| Header → content | `mt-12 lg:mt-16` | Section header → grid |
| Card padding | `p-6 sm:p-8` (marketing) · `p-5` (portal) | |
| Card gap | `gap-4` (16px) · FAQ `gap-3` | |
| Eyebrow → H2 | `mb-4` | |
| H2 → intro | `mt-4` | |
| CTA group gap | `gap-3` | |

**Text measures:** section header `max-w-4xl` · intro `max-w-2xl` · hero lead `max-w-[600px]` · CTA `max-w-3xl` · card blurb `max-w-[30ch]` · FAQ answer `max-w-3xl` · forms `max-w-md` (auth).

**Hit targets:** buttons 36/44/48px tall · header actions 40px · menu toggle 44×44 · FAQ toggle 40px · mobile CTA 52px.

---

## 4. Radius

| Token | Value | Use |
|---|---|---|
| `rounded-lg` | 8px | Small buttons |
| `rounded-xl` | 12px | Buttons, inputs, nav items (portal) |
| `rounded-2xl` | 16px | Portal/admin cards, icon chips, list rows |
| `rounded-card` | **20px** | Marketing cards, FAQ items |
| `rounded-panel` | **24px** | Panels holding cards, cookie dialog |
| `rounded-[2rem]` | 32px | Hero product stage |
| `rounded-full` | — | Pills, dots, avatars, mobile CTA |

Rule: **a container is always rounder than what it contains** (stage 32 > panel 24 > card 20 > chip 16 > button 12).

---

## 5. Elevation

The site is mostly flat. Depth comes from **tone contrast** (white on soft) and rings, not shadows.

| Level | Treatment | Use |
|---|---|---|
| 0 | none | Sections |
| 1 | `ring-1 ring-forest/[0.06]` or white on soft | Cards (portal, marketing) |
| 2 | `0 8px 24px -16px rgb(0 47 31/.18)` + blur | Scrolled header |
| 3 | `0 30px 60px -30px rgb(0 47 31/.35)` | Card hover |
| 4 | `0 30px 80px -20px rgb(1 28 19/.45)` | Dialogs, cookie consent |
| 5 | `0 40px 100px -30px rgb(0 0 0/.7)` | Product fragments on dark stage |
| Glow | `bg-orange/15–25 blur-3xl` circle | Behind product panels, dark stat tiles |

---

## 6. Texture

| Utility | Recipe | Use |
|---|---|---|
| `grid-lines-dark` | forest 6% hairlines, 64px | Light heroes (masked to a corner ellipse) |
| `grid-lines` | soft 6% hairlines | Dark sections with `texture="grid"` |
| `grid-lines-orange` | orange 22% hairlines | Dark bands, CTA, auth panel (with `corner-mask`) |
| `halftone` | orange dots 11px | Final CTA bottom, accents |
| `halftone-light` | soft 16% dots 10px | Dark accents |
| Footer dot grid | soft 16% dots 24px, masked to the pointer | Footer spotlight |
| Masks | `fade-mask`, `corner-mask`, `fade-right`, `edge-mask` | Always fade textures out; never tile edge to edge |

---

## 7. Iconography

- **Library:** [lucide-react](https://lucide.dev). Stroke icons only, default 2px stroke (1.5 in mega menu cards).
- **Sizes:** 14px (badges) · 16px (buttons, pills) · 18px (portal nav) · 20px (cards) · 24px (nav cards).
- **Containers:** icons in cards sit in a **48px rounded-2xl chip**: forest bg + orange icon on light; emerald bg + orange icon on dark. Portal stat chips are 32px, `orange/10` bg + `orange-deep` icon.
- Always `aria-hidden="true"` when next to a text label.
- Social icons are inline SVG brand glyphs (LinkedIn, Instagram, X), shown only when a real profile URL exists.
