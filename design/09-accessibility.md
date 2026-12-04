# 09 · Accessibility

Target: **WCAG 2.2 AA**. These ratios were measured with the WCAG relative-luminance formula, compositing opacity colours over their real backgrounds.

## Measured contrast

### Solid pairs

| Foreground | Background | Ratio | Normal text | Large text |
|---|---|---|---|---|
| forest | soft | **13.37** | ✅ AAA | ✅ |
| forest | white | 14.72 | ✅ AAA | ✅ |
| forest | cream | 13.39 | ✅ AAA | ✅ |
| soft | forest | 13.37 | ✅ AAA | ✅ |
| soft | ink | 16.20 | ✅ AAA | ✅ |
| soft | emerald | 10.78 | ✅ AAA | ✅ |
| ink | orange (button text) | **6.21** | ✅ AA | ✅ |
| orange | forest | 5.13 | ✅ AA | ✅ |
| orange | ink | 6.21 | ✅ AA | ✅ |
| orange-soft | forest | 6.28 | ✅ AA | ✅ |
| orange-deep | soft | **4.70** | ✅ AA | ✅ |
| orange-deep | white | 5.18 | ✅ AA | ✅ |
| orange-deep | cream | 4.71 | ✅ AA | ✅ |
| muted | white | 4.80 | ✅ AA | ✅ |
| muted | soft | **4.36** | ❌ | ✅ |
| muted | cream | **4.36** | ❌ | ✅ |
| **orange** | soft | **2.61** | ❌ | ❌ |
| **orange** | white | 2.87 | ❌ | ❌ |

### Opacity ramps

| Text | On soft | On white | Verdict |
|---|---|---|---|
| forest/70 | 5.44 | 5.71 | ✅ body text |
| forest/65 | 4.66 | 4.85 | ✅ (minimum for body) |
| forest/60 | 4.01 | 4.17 | ❌ small text |
| forest/45 | 2.68 | 2.73 | ❌ |
| forest/35 | 2.08 | 2.11 | ❌ decorative only |

| Text | On forest | On ink | Verdict |
|---|---|---|---|
| soft/85 → soft/55 | 9.96 → 4.99 | 11.91 → 5.60 | ✅ all pass |

**Rules that follow:**
- On light backgrounds, body text must be **≥ forest/65**, and orange text must use **orange-deep**.
- On dark backgrounds, any soft opacity **≥ /55** is safe.
- Never use plain `orange` for text on light. It's fine as a fill behind ink text (6.2:1) and as non-text decoration.

## Known issues (found while documenting)

| # | Issue | Where | Fix |
|---|---|---|---|
| A1 | `muted` (#78716C) at 4.36:1 on soft/cream, used for small text (hero lead is fine as large text, but 13px stat labels and section intros at 16px are below AA) | Hero stat labels, `SectionHeader` intro on soft/cream bands, portal subtitles | Darken `--color-muted` to **#6B6560** (measured 5.22:1 on soft, 5.23 on cream, 5.74 on white). It's visually almost identical |
| A2 | Breadcrumb at `forest/45`, 11px | `PageHero` | Use `forest/65` |
| A3 | Footnotes/hints at `forest/50` and `forest/45` (ComparisonTable footnote, form hints, portal `hint` lines) | Various | Raise to `forest/65` |
| A4 | Admin description text `forest/60` on white (4.17) | `PageHeader` | `forest/65` |
| A5 | Decorative index numbers ("01") at `forest/30` | Problem cards | OK while decorative; keep `aria-hidden` or raise if they carry meaning |
| A6 | Portal mobile drawer: the close ✕ overlaps the "VALUE GRADE" wordmark at 390px | `PortalShell` mobile nav (🖼 `states/12-portal-mobile-nav.png`) | Reserve space for the close button, or use `LogoMark` only in the drawer header |

## Keyboard & focus

- **Global focus ring:** 2px orange outline, 3px offset, 6px radius on `:focus-visible`. Orange on soft is 2.6:1, which meets the **3:1 non-text** requirement only against dark surfaces. On light surfaces the ring sits beside forest-coloured controls, so the change of state is still perceivable, but consider a 2px forest inner ring for AA-strict audits.
- **Header:** dropdown triggers are `<button aria-expanded aria-controls>`. **Escape** closes menus. Route changes close everything. The mobile menu locks body scroll.
- **FAQ:** native `<details>/<summary>` gives keyboard access and announcements for free.
- **Contact chips:** real radio inputs, so arrow keys work. The focus ring is drawn on the visual chip (`peer-focus-visible`).
- **Solution tabs:** `role="tablist"`/`tab`/`tabpanel` with `aria-labelledby`.
- **Carousel:** prev/next buttons have `aria-label`. Dots are `role="tab"` with `aria-selected`.
- **Portal:** `aria-current="page"` on the active nav item. A collapsed rail keeps labels as `sr-only` + `title`. ⌘K palette with Escape to close. Popovers close on outside click and Escape.
- **Dialogs** (cookie consent, help widget, lightbox): focus moves in, Escape closes.

## Screen readers

- Highlighted H1s render the plain sentence in an `sr-only` span and hide the visually split version (`aria-hidden`), so "trust" isn't read as a separate fragment.
- Decorative product fragments (`StatusPanel`, hero console textures, grids, glows) are `aria-hidden`.
- Icons beside labels are `aria-hidden`. Icon-only buttons have `aria-label`.
- Delta pills include "increase / decrease / no change" in `sr-only`. Badge counts include " pending".
- Gauges are `role="img"` with an `aria-label` that includes the percentage.
- Form errors: `aria-invalid` + `aria-describedby`, with a form-level `role="alert" aria-live="assertive"`. Newsletter results use `role="status" aria-live="polite"`.
- `lang="en-GB"`. Landmarks: `header`, `nav[aria-label=Main|Mobile|Breadcrumb]`, `main#main`, `footer`.

## Colour is never the only signal

Status pills carry words. Deltas carry arrows and signs. Chart series differ by line style (solid vs dashed) as well as colour. Active nav adds a bar and a fill, not just a colour.

## Touch & zoom

- Minimum target 36px (small buttons). Primary targets are 44–52px.
- No `maximum-scale` lock. Layouts reflow to 320px with no horizontal scroll (verified at 390px).
- The help widget and cookie consent turn into bottom sheets on small or short screens.

## Motion
See [08-motion.md § Reduced motion](08-motion.md#reduced-motion).

## Checklist for new UI
- [ ] Text contrast ≥ 4.5:1 (≥ 3:1 for 24px+ or 19px+ bold)
- [ ] Orange text on light uses `orange-deep`
- [ ] Every interactive element is reachable and visible on `:focus-visible`
- [ ] Icon-only controls have `aria-label`
- [ ] Decorative visuals are `aria-hidden`
- [ ] State is conveyed by text or shape as well as colour
- [ ] Works with `prefers-reduced-motion`
- [ ] Usable at 320px wide and 200% zoom
