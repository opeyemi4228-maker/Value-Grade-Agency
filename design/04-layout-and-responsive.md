# 04 · Layout & Responsive

## The gutter

One utility, `gutter`, sets the side padding for the header, every section and the footer:

```css
padding-inline: max(clamp(1.25rem, 4vw, 3.5rem), calc((100% - 86rem) / 2));
```

- **Phones:** 20px. **Tablets/laptops:** 4vw. **Large screens:** 56px, and content never exceeds **86rem (1376px)**, centred.
- Because every band uses the same gutter, logo, headings, cards and footer columns share one left edge. Never add extra horizontal padding inside a section to "indent" content. Use `max-w-*` on the content instead.

## Breakpoints

| Name | Min width | What changes |
|---|---|---|
| base | 0 | Single column, stacked CTAs, hamburger, MobileCTA available |
| `sm` | 640px | CTAs sit in a row; "Get Started" appears in the header; 2-column card grids |
| `md` | 768px | Type steps up; section padding 64 → 96px |
| `lg` | **1024px** | Desktop nav and mega menu; split heroes (copy / product); 3–4 column grids; MobileCTA hidden; portal sidebar visible |
| `xl` | 1280px | "Book a Strategy Call" appears in the header; page H1 at 64px |
| `pop` | ≥640 **and** ≥600 tall | Help widget opens as a floating panel instead of a bottom sheet |
| `short` | ≤520 tall | Compact help widget (landscape phones) |

**Height-aware rules:** `pop` and `short` are deliberately based on available *room*, not device type, because phones in landscape are wide but very short. The auth brand panel hides its demo card below 700px tall.

## Page skeleton (public site)

```
┌──────────── Announcement bar (collapses on scroll) ────────────┐
├──────────── Header (fixed, 80/88px) ───────────────────────────┤
│                                                                │
│  Hero (light, grid texture)   pt 160–192px                     │
│  ┌──────── copy ────────┐ ┌────── product stage ──────┐        │
│  └──────────────────────┘ └───────────────────────────┘        │
├────────────────────────────────────────────────────────────────┤
│  Section · light                                               │
├────────────────────────────────────────────────────────────────┤
│  Section · cream                                               │
├────────────────────────────────────────────────────────────────┤
│  Section · dark (forest, orange corner grid)                   │
├────────────────────────────────────────────────────────────────┤
│  FAQ                                                           │
├────────────────────────────────────────────────────────────────┤
│  Final CTA (forest)                                            │
├────────────────────────────────────────────────────────────────┤
│  Footer (ink)                                                  │
└────────────────────────────────────────────────────────────────┘
        ◉ Help widget (bottom-right)    [Book a call] MobileCTA (<lg)
```

### Tone rhythm rules
- Alternate tones; don't stack two identical bands (except a hero followed by a band).
- A **dark band appears at most once in the middle** of a page, plus the closing CTA and footer.
- Cream is for "explanatory" content: solution walkthroughs, audiences, comparison tables, FAQs.

## Grids

| Pattern | Columns (base → sm → lg) | Gap |
|---|---|---|
| Problem / icon cards | 1 → 2 → 3 | 16px |
| Values / commitments | 1 → 2 → 4 | 16px |
| Compliance controls | 1 → 2 → 4 | 16px |
| Split hero | 1 → 1 → `1fr/1.02fr` (home), `1.1fr/0.9fr` (inner) | 48–64px |
| Mega menu | 4 × 19rem cards, or 2 × 15rem | 16px |
| Mobile mega menu | 2 square cards | 12px |
| Portal | Sidebar + fluid content; stat row 1 → 2 → 4; content 2/3 + 1/3 | 16–20px |
| Auth | `1fr / 0.9fr` (form / brand panel), panel hidden below lg | — |

## Responsive behaviour by component

| Component | Mobile | Desktop |
|---|---|---|
| Header | Logo + square menu toggle | 3-column: logo / centred nav / two actions |
| Navigation | Full-height drop-down; groups expand into 2-col card grid | Hover mega menu with backdrop |
| Hero | Copy first, product stage below | Side by side |
| Hero stats | 3 words in a row, tighter gap | Wider gap |
| CTA buttons | Full-width stack | Inline row |
| Comparison table | Stacked rows ("VGA: value") | Full table with VGA column highlighted |
| Cycle timeline | Vertical list with phase markers | Horizontal orange rail, 4 phases × 2 steps |
| Footer | Single column; giant wordmark still fits the width | Multi-column |
| Help widget | Bottom sheet with drag handle | Floating panel |
| Cookie consent | Full-width sheet (inset 12px) | 480px card, bottom-left |
| Portal sidebar | Off-canvas drawer (menu button) | Fixed, collapsible to icons |

## Fixed layers (z-index)

| z | Layer |
|---|---|
| 40 | MobileCTA, mega-menu backdrop |
| 50 | Header |
| 60 | Help widget overlay |
| 70 | Cookie consent |

The rule `[id] { scroll-margin-top: 7rem }` keeps anchored sections (e.g. `/compliance#kyc`) clear of the fixed header.

## Screenshots

Desktop (1440px) and mobile (390px) captures of every page are in [`screens/`](screens/) and browsable in [`style-guide.html`](style-guide.html#screens). The phone-height storyboards in `screens/website/mobile-storyboards/` show each page frame by frame.
