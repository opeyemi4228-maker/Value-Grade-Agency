# 08 · Motion

**Principle:** motion confirms and guides; it never performs. Things fade up **once**, respond to the pointer, and settle. The only loops are the pulsing status dot, slow marquees, and the hero's illustrative toast.

Libraries: `motion/react` (Framer Motion) for component motion; CSS keyframes in `globals.css` for brand marks and textures.

## Easing

| Token | Curve | Feel | Use |
|---|---|---|---|
| `ease-out-expo` | `cubic-bezier(.22, 1, .36, 1)` | Fast start, long soft landing | Scroll reveal, hero entrance |
| `ease-nav` | `cubic-bezier(.625, .05, 0, 1)` | Hesitant then decisive | Mega menu, mobile menu, hamburger, nav-card fill |
| `ease-overshoot` | `cubic-bezier(.34, 1.56, .64, 1)` | Springy | Logo needle, triangle pop |
| `ease` (CSS) | default | Neutral | Colour/hover transitions |

## Durations

| Duration | Use |
|---|---|
| 120–160ms | Menu close grace period, scroll sampling |
| **300ms** | Hover colours, button fills, arrow slide, header background, announcement collapse, FAQ toggle |
| 450–500ms | Mega menu height, mobile menu, card lift, nav-card background zoom, splash fade |
| 550ms | Mega-menu card slide-in |
| **700ms** | Scroll reveal, hero copy |
| 900ms | Hero product stage, logo needle |
| 2s / 7s | Status-dot pulse / float |
| 26s / 40s | Marquee (fast / normal) |

## Choreography

### Scroll reveal (`Reveal`)
`opacity 0 → 1`, `y 24px → 0`, 700ms `ease-out-expo`. It triggers **once** when the element is 12% inside the viewport. Grids stagger by column (60–80ms × index), so a row reads left to right.

### Hero entrance
Badges (0s) → H1 (.05) → lead (.10) → platforms (.14) → email capture (.20) → stats (.26). The product stage enters at .15s from y+28. Counts tick up, and "Payout approved ✓" cycles.

### Header
- Background: white → white/90 + blur + shadow after 12px of scroll.
- Announcement bar collapses via `grid-template-rows: 1fr → 0fr`, with no layout jump.
- **RollText:** on hover, button labels roll up one letter at a time (14ms stagger).
- Hamburger: two bars → ✕. The short orange bar grows to full width on hover.

### Mega menu
Height `0 → auto` (500ms) → cards slide in from x+64, 60ms apart → on card hover, a gradient fill fades in and zooms to 110% while the arrow nudges ↗.

### Cards
- Light card: lifts 4px with a long soft shadow (500ms). The icon chip rotates −6°.
- Dark card: the border warms to orange/40.
- StatusPanel: rests rotated 2°, straightens on hover.

### Buttons
The arrow pair swaps (one slides out right, its twin slides in from the left). Fills swap in 300ms. There is no scale on marketing buttons; the menu toggle uses `active:scale-95`.

### FAQ
The + rotates 45° into × and fills orange. Content opens natively (`<details>`).

### Footer
The dot-grid spotlight follows the pointer via CSS custom properties, with no JS animation loop.

### Brand loading mark (≈1.2s)
| t | Event |
|---|---|
| 0 | **V** rises 6px + fades (550ms) |
| .12s | **G ring** draws (stroke-dashoffset, 700ms) |
| .30s | **A** rises |
| .45s | **Needle** sweeps from −80° with overshoot (900ms) |
| .55s | Gauge **ticks** light in 6 steps |
| .75s | **Triangle** scales in from its base |
| .80s | Wordmark fades in while tracking tightens .5em → .32em |
| .90s→ | Loading bar runs (1.4s loop). `--loop` keeps the needle "reading" (±14°) |

The splash shows **once per browser session** (sessionStorage), with an inline script that hides it before paint on repeat visits so there's no flash.

## Reduced motion

`prefers-reduced-motion: reduce` turns motion off on two layers:
1. **Global CSS:** all animations and transitions run at 0.001ms with one iteration, and smooth scroll is disabled.
2. **Components:** `useReducedMotion()` makes `Reveal` render content immediately and sets hero offsets to 0. Logo-mark parts render in their final state.

**Rule for new work:** every new animation must look correct in its *final* state with motion off, and must never be the only way information is conveyed.
