# 03 · Components

Each entry follows the same template: **Purpose → Anatomy → Variants → States → Rules → Code.**

- [Foundations](#foundations): Button · Eyebrow · Headline highlight · StatusPill · Section · SectionHeader
- [Navigation](#navigation): Announcement bar · Header · Mega menu · Mobile menu · Footer · MobileCTA · Breadcrumb
- [Heroes](#heroes): Home Hero · HeroConsole · PageHero · StatusPanel
- [Content blocks](#content-blocks): Problem card · IconCards · SolutionSteps · ServiceCards · AudienceCarousel · CycleTimeline · ComparisonTable · ComplianceGrid · CheckList · FAQ · FinalCTA
- [Forms & feedback](#forms--feedback): Text input · Choice chips · EmailCapture · Newsletter · Inline errors · CookieConsent · HelpNudge · Loading & error states

---

## Foundations

### Button
**Purpose:** every call to action. Renders `<Link>` for internal routes, `<a target="_blank" rel="noopener noreferrer">` for external ones.

**Anatomy:** `[ label  (→) ]`. The optional arrow is a pair of arrows that slide past each other on hover (one exits right, one enters from the left).

| Variant | Rest | Hover | Use on |
|---|---|---|---|
| `primary` | orange bg, ink text | ink bg, soft text | Light backgrounds, main CTA |
| `primaryOnDark` | orange bg, ink text | soft bg | Dark backgrounds |
| `dark` | forest bg, soft text | orange bg, ink text | Light, secondary-strong |
| `ghostDark` | 1px forest/25 border, forest text | forest fill, soft text | Light, secondary |
| `ghostLight` | 1px soft/30 border, soft text | soft fill, forest text | Dark, secondary |

| Size | Height | Radius | Padding | Text |
|---|---|---|---|---|
| `sm` | 36px | 8px | 14px | 14px |
| `md` | 44px | 12px | 20px | 15px |
| `lg` | 48px | 12px | 20px | 16px |

**States:** hover (300ms colour swap and arrow slide) · focus-visible (2px orange outline, 3px offset) · active (no shrink on marketing; header toggle scales to .95).

**Rules**
- Show at most **one primary button per view**. Pair it with a ghost button, never with two primaries.
- Standard pair: **Book a Strategy Call** (primary, arrow) + **Request a Proposal** (ghost).
- Use the arrow only on forward-moving actions.
- Stack on mobile (`flex-col`), sit in a row from `sm:`.

**Code:** [components/Button.jsx](../components/Button.jsx)

---

### Eyebrow
**Purpose:** a small label above every heading that names the section.

**Anatomy:** `● LABEL`, a 6px orange dot plus 13px bold uppercase text with wide tracking.

| Tone | Text colour |
|---|---|
| `light` | `orange-deep` (AA on light) |
| `dark` | `orange` |

**Rules:** keep it to 1–3 words ("The problem", "Services", "FAQ"). Never omit the dot. Centre it to match its heading.
**Code:** [components/Eyebrow.jsx](../components/Eyebrow.jsx)

---

### Headline highlight
See [02-design-tokens § Highlight devices](02-design-tokens.md#highlight-devices). Highlight **one word or a short phrase** per heading, and choose the word that carries the promise ("trust", "proof", "measurable").

---

### StatusPill
**Purpose:** the "stamp" of the Graded & Verified metaphor.

**Anatomy:** `( ● VERIFIED )`, a pill with a 1px inset ring, 10px uppercase text and an optional current-colour dot.

| Tone | Surface | Meaning |
|---|---|---|
| `greenLight` | emerald-50 / emerald-700 | Done: Verified, Paid, Approved |
| `orangeLight` | orange/10 / #C2410C | In progress: Pending, In review |
| `dark` | forest/8 / forest | Neutral: Scheduled, Draft |
| `green` · `orange` · `muted` | Translucent | The same meanings on dark backgrounds |

**Rules:** keep labels to one or two words in UPPERCASE. Colour is never the only signal: the word always carries the meaning.
**Code:** [components/StatusPill.jsx](../components/StatusPill.jsx)

---

### Section
**Purpose:** the full-width band that sets tone, padding and texture.

| `tone` | Background | Text |
|---|---|---|
| `light` (default) | transparent → soft | forest |
| `white` | white | forest |
| `cream` | cream | forest |
| `dark` | forest | soft |
| `ink` | ink | soft (use after a dark hero) |

| `texture` | Effect |
|---|---|
| `grid` | Faded 64px grid |
| `corner` | Orange grid fading from the top-left (dark only) |
| `halftone` | Orange dots fading from the right |

Padding is 64px, or 96px from md. The inner wrapper applies `gutter`.
**Code:** [components/Section.jsx](../components/Section.jsx)

### SectionHeader
Eyebrow → H2 (with `mark-line`) → optional intro. Props: `align` (`left`/`center`), `tone`, `size` (`lg`/`md`). It is wrapped in `Reveal`. On the homepage, every section is **centred**. Inner pages mix left-aligned headers with split layouts.
**Code:** [components/SectionHeader.jsx](../components/SectionHeader.jsx)

---

## Navigation

### Announcement bar
A thin strip above the header: an `ink → forest → ink` gradient, a pulsing orange dot, a **bold lead**, middle text (hidden below md), an `orange-soft` CTA and an arrow. It **collapses** (grid-rows 1fr → 0fr, 300ms) once the page scrolls past 12px or the mobile menu opens. Set `announcement = null` in `lib/site.js` to hide it.

### Header
```
┌───────────────────────────────────────────────────────────────────────────┐
│ [VGA│VALUE GRADE]   Solutions ▾  How It Works  Compliance  Company ▾   [Book a Strategy Call] [Get Started] │
└───────────────────────────────────────────────────────────────────────────┘
```
- **Fixed**, z-50. The bar is 80px tall (88px from lg) with a 3-column grid on desktop: logo | centred nav | actions.
- **At rest:** white with a forest/8% bottom hairline. **Scrolled (>12px):** white/90, `backdrop-blur-xl` and a soft shadow.
- **Nav items:** 36px tall, 14px medium text, radius 6px. Hover adds an 8% current-colour fill. Active (`aria-current="page"`) uses a `forest/6%` fill.
- **Actions:** "Book a Strategy Call" (white outline, shown from xl) and "Get Started" (forest fill, shown from sm). Both use **RollText**: on hover the letters roll up one by one with a 14ms stagger.
- **Menu toggle** (below lg): a 44px solid square holding two bars, a full white bar and a short orange bar. The orange bar extends on hover, and the pair morphs into an ✕ when open.

### Mega menu (Solutions, Company)
- Opens on **mouse hover**, or on click/tap. Closes after a 160ms grace period on pointer-leave, on Escape, on a route change, or on a backdrop click.
- The panel animates its height (500ms, `ease-nav`). Cards slide in from x+64 with a 60ms stagger.
- **Layout:** 4 cards × 19rem (Solutions), or 2 cards × 15rem (Company).
- **NavCard:** a number ("01") and icon at the top. Title (24px display), blurb and a square orange arrow button sit at the bottom. On hover the card fills with one of 4 rotating tones (forest gradient, orange gradient, ink gradient, emerald) plus corner halftone dots, and the text recolours to stay legible.
- **Backdrop:** a full-screen `ink/40` overlay under the header.

### Mobile menu
- Drops down to fill the viewport (`100dvh − 5rem`) in 450ms, and locks body scroll.
- Top-level items are 18px semibold rows with hairline dividers. Groups expand into a **2-column grid of compact square NavCards**.
- "Get Started" and "Book a Strategy Call" are pinned to the bottom at 48px tall.

### Footer
- `ink` background. A **dot grid spotlight follows the pointer** through a CSS radial mask.
- Content: newsletter ("Campaign insight. Verified results. Zero noise."), 3 link columns (Solutions · Company · Trust), contact (email, phone/WhatsApp **only if real**, Lagos address), social icons (**only if real**), a live **Lagos clock** with a pulsing dot, and a "Cookie settings" button.
- **Giant ghost wordmark:** "VALUE GRADE" at 7% opacity, auto-fitted to the full footer width with a ResizeObserver.

### MobileCTA
A floating pill pinned to the bottom (inset 16px, 52px tall, orange, orange glow shadow) reading **"📅 Book a Strategy Call"**. It appears after 640px of scroll and hides near the page bottom, at lg and up, and on `/contact`.

### Breadcrumb
In `PageHero`: `HOME › CRUMB`, 11px bold uppercase with 0.16em tracking. The current page carries `aria-current="page"`. The component also emits `BreadcrumbList` JSON-LD.

---

## Heroes

### Home Hero
Two columns (`1fr / 1.02fr` from lg), copy on the left and a product stage on the right.

Left column, top to bottom:
1. **Trust badges:** white pills with an icon and label ("KYC-checked creators", "Audit-ready records", "Lagos, Nigeria")
2. **H1** with the rotated orange "trust" block
3. **Lead** paragraph in muted text, max 600px
4. **Platform list** of orange dots: Instagram · TikTok · YouTube · X · Facebook · LinkedIn
5. **EmailCapture** + an underlined "Or request a proposal →" link
6. **Proof stats:** a `<dl>` above a hairline, with **words instead of numbers** ("Every / One / No") until VGA approves figures

Entrance: each block rises 18px and fades in with a 0 → 0.26s stagger. The stage rises 28px at 0.15s.

### HeroConsole (product stage)
A deep-green stage with concentric gauge arcs (echoing the logo) and floating cards: **fictional creators** with country flags (NG/GH/KE), local currency payouts (₦, GH₵, KSh) and methods (bank transfer, mobile money), plus verification and ROI chips. Counts animate up and a "Payout approved ✓" toast cycles. Caption: *Illustrative data*.

### PageHero (inner pages)
The same split as the homepage (`1.1fr / 0.9fr`): breadcrumb → eyebrow → **H1 with `mark-block`** → intro → CTA pair. The right column is an **`aside` stage**, an emerald → forest → ink gradient with radius 32px, an orange grid rising from the bottom and an orange glow, holding a `StatusPanel`.

### StatusPanel
A decorative "product fragment": a white panel (radius 24px), title + orange meta chip, rows of `label … StatusPill` on soft rows, and a mono footer line. Rotated 2° on desktop, it straightens on hover. Marked `aria-hidden`, because it is illustration.

---

## Content blocks

### Problem card
A white card (radius 20px, padding 24/32). It has a forest icon chip with an orange icon, a faint "01/02/03" index, an H3 and a forest/70 body. Three cards: **Opacity · Friction · Risk.**

### IconCards
A grid of 3 or 4 columns (2 from sm). The light variant is a white card that lifts 4px with a long soft shadow on hover. The dark variant is `ink/50` with a soft/10 border that turns orange/40 on hover. The icon chip rotates −6° on hover. Reveals stagger by column (70ms).

### SolutionSteps (homepage)
A proper ARIA `tablist` of four tabs (**Find · Agree · Execute · Measure**) above one `tabpanel`: a white rounded-panel split into copy (0.82fr) and a mini product mock (1.18fr) with task rows such as "Story set 2 of 3 · Due Nov 12".

### ServiceCards (homepage)
Six service "product cards". Each has a **tiny bespoke UI illustration** (Campaigns, Performance sparkline, Payouts, KYC, Analytics, Enterprise) in place of a generic icon.

### AudienceCarousel
Large cards linking to the four audience pages. Controls: round 40px prev/next buttons (outline, fill forest on hover) on either side of dot tabs (`role="tab"`, `aria-selected`).

### CycleTimeline
The 8-step **Value Grade Cycle** on a dark band. On desktop, one orange **rail** runs across four phase markers (fading orange → soft/10), with two step cards under each marker. Markers are 40px forest circles with orange numerals and an orange ring. Step cards are `ink/40` with blur and a soft/10 border; on hover they lift 2px, the border turns orange/40 and the icon chip fills orange. `compact` shows one short line per step (homepage); full mode shows the longer description (`/how-it-works`).

### ComparisonTable
Columns: Typical marketplace | In-house spreadsheets | **VGA**. Rows: pricing clarity, creator verification, approvals, reporting, payout records. The VGA column is emphasised. Footnote: *"Reflects typical market models; individual providers may differ."*

### ComplianceGrid / ComplianceFeatures
Eight controls: KYC · Compliance Support · Creator Verification · Payment Records · Brand Safety · Tax Documentation · Campaign Reporting · Audit-Friendly Records. The `#kyc` and `#records` anchors are deep-linked from the footer.

### CheckList
A tick list in light and dark tones. It's used for the "You lead / We deliver" split and the enterprise lists.

### FAQ
A native `<details>` accordion, which works without JS and is crawlable. Each item is a card with an 18px semibold question and a 40px round toggle (+). When open, the toggle **rotates 45° into ×** and turns orange. Answers are capped at `max-w-3xl`. The component emits `FAQPage` JSON-LD. Keep each page to 6–8 Q&As, and write each answer so it can be quoted on its own.

### FinalCTA
A forest band with a corner orange grid, halftone rising from the bottom, and centred content: eyebrow "Let's talk" → **H2 with `mark-block`** → body ("…No scripted pitch.") → primaryOnDark + ghostLight. Every public page ends with it, and the title is customised per page.

---

## Forms & feedback

### Text input
```
Label
┌──────────────────────────────┐
│ Placeholder                  │   48–52px, radius 12, 2px border
└──────────────────────────────┘
⚠ Inline error message            orange-deep, linked by aria-describedby
```
- White background, 2px border, 15px medium text. The placeholder is forest/35 at regular weight.
- **Rest:** `forest/10` border → **hover** `forest/25` → **focus** solid forest (no glow).
- **Error:** `orange-deep` border, with `aria-invalid="true"` and the message id in `aria-describedby`.
- **Textarea:** min-height 144px, vertical resize.
- Fill `autocomplete` attributes (name, email, organization, tel).

### Choice chips (radio/checkbox cards)
Real radio inputs (visually hidden) inside a `<fieldset>` with a `<legend>`, so arrow keys and screen readers behave natively. Each chip is a 2px-bordered rounded-xl tile, semibold 14px. **Selected = solid forest fill with soft text.** Keyboard focus = 2px orange ring with offset. Used for enquiry type and budget ranges in the contact form.

### EmailCapture (hero)
A single white rounded-2xl container (soft layered shadow) holding the email field and button. On focus-within, the border darkens and a 4px forest/6% ring appears. It's a plain `GET` form to `/contact`, so it works without JS and prefills the email.

### Newsletter (footer)
Email + subscribe on dark. Success and error messages are announced politely.

### Form-level alert
`role="alert"` + `aria-live="assertive"`, styled as an orange/10 box with orange-deep text that hides when empty.

### CookieConsent
A bottom-left card (480px wide; full-width sheet on mobile) with radius 24px, a forest → emerald → orange top strip, and toggles (white knob, orange dot when on). Analytics stay off until consent. The footer "Cookie settings" button reopens it.

### HelpNudge (help widget)
Responsive by **available room**, not device. On the `pop` variant (≥640×600) it is a floating panel. Otherwise it becomes a **bottom sheet** with a drag handle; the `short` variant (≤520px tall) tightens padding. The header is a forest bar with an orange grid and the logo mark in a white circle ringed in orange.

### Loading & error states
| State | Design |
|---|---|
| First visit | `SiteSplash`: full-screen loading mark, once per session, fades in 500ms |
| Route loading | `LoadingScreen`: the loading mark + an orange bar sliding in a track ("Loading Value Grade Agency") |
| Dashboard loading | `LoadingInline` in the content area only; the sidebar stays put ("Fetching your latest figures") |
| 404 / error | `ErrorPanel`: "ERROR" eyebrow, H1, reassuring body, **Try again** (orange) + **Go to home** (outline), plus the error digest as a support reference. No stack traces |
| Empty states | Plain sentence + one next action ("No campaigns yet. Create your first brief.") |
