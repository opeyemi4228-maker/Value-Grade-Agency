# 01 · Brand Foundations

## Who VGA is

**Value Grade Agency** runs structured creator, influencer, affiliate and performance-partner campaigns for brands and agencies in Nigeria and across Africa. The site's job is to show that every campaign is **agreed, verified, approved and recorded**.

**Positioning line:** *Performance marketing built on trust, transparency, and results.*
**Promise:** *Every payout traced to a verified deliverable.*
**Brand panel line (auth):** *Creator campaigns you can prove.*

## Audiences and what each needs to feel

| Audience | Their worry | What the UI must signal | Primary page |
|---|---|---|---|
| **Brands** (marketing leads) | "Am I paying for screenshots?" | Verified results, agreed deliverables | `/for-brands` |
| **Enterprises** (telcos, banks) | Procurement, compliance, audit | Control, records, process | `/for-brands#enterprise`, `/compliance` |
| **Agencies** | Losing the client, delivery risk | "You lead. We deliver." White-label partnership | `/for-agencies` |
| **Creators** | Late or missing payment, vague briefs | Fair agreements, payouts on record | `/for-creators` |
| **Finance/compliance reviewers** | Unauditable spend | KYC, approvals, receipts | `/compliance` |

## The core idea: "Graded & Verified"

The name already contains the metaphor. Every claim, creator and payout is something that gets **checked, stamped and recorded**. The idea shows up in five places:

| Expression | Where |
|---|---|
| **Status pills** (`AGREED`, `VERIFIED`, `APPROVED`, `PAID`, `RECORDED`) | Hero console, StatusPanels, portal tables |
| **Ledger grid** — a 64px hairline grid behind heroes and dark bands | `grid-lines-*` utilities |
| **The gauge** — the speedometer in the "G" of the logo | Logo, loading mark, hero stage arcs, portal `Gauge` |
| **The Value Grade Cycle** — a named 8-step method | Homepage, How It Works |
| **Product fragments** — real-looking UI cards, never stock photos | Hero, every inner-page hero aside |

### The Value Grade Cycle

`Brand Brief → Creator Matching → Campaign Execution → Analytics Verification → Invoice & Approval → Partner Payouts → Performance Review → Optimisation`

Short rhythm for copy: **Find → Agree → Execute → Measure** (homepage solution tabs).

### The four standards

| Stamp | Title | Detail |
|---|---|---|
| AGREED | Pricing and deliverables | Signed off before a single post goes live. |
| VERIFIED | Creators and results | Identity checks and analytics verification. |
| APPROVED | Invoices and payouts | One approval flow with a clear owner. |
| RECORDED | Every transaction | Audit-friendly records for finance teams. |

### Values (About page)

**Accountable** · **Transparent** · **Verified** · **Measurable**

## Logo

Source: [components/Logo.jsx](../components/Logo.jsx), [components/BrandMark.jsx](../components/BrandMark.jsx), [app/icon.svg](../app/icon.svg).

**Mark.** Three letterforms — **V**, a **G** drawn as a gauge (ring, orange dashed arc of ticks, orange needle), and **A** with an orange triangle as its counter.

**Lockup.** Mark | hairline divider | wordmark:
```
 ┌──────┐ │  VALUE GRADE          ← 13.5px, extrabold, tracking 0.14em
 │ VGA  │ │  ── AGENCY ──         ← 9px, bold, tracking 0.42em, orange, flanked by rules
 └──────┘ │  TRUST • TRANSPARENCY • RESULTS   ← optional tagline, 8.5px
```

| Tone | Letters | Use on |
|---|---|---|
| `dark` | Forest `#002F1F` | White, soft, cream |
| `light` | Soft `#F4F4F2` | Forest, ink, emerald |

The orange elements (gauge arc, needle, triangle, AGENCY) stay orange in both tones.

**App icon:** forest rounded square (radius 14/64) with the light mark. Theme colour `#002F1F`.

**Clear space:** at least the height of the "A" on all sides. **Minimum size:** mark 20px tall on screen. Wordmark not below 12px for "VALUE GRADE".

**Don't:** recolour the mark, put orange elements on an orange background, add a shadow, stretch it, or place the dark-tone logo on photography.

### Loading mark

The mark animates in about 1.2s: V rises → G ring draws → ticks light up → needle sweeps with an overshoot → A rises → triangle grows. It's used for the first-visit splash (`SiteSplash`, once per session), for route loading, and in a looping "reading" variant. See [08-motion.md](08-motion.md).

## Personality

| We are | We are not |
|---|---|
| Precise | Playful |
| Calm and confident | Hype-driven |
| Evidence-led | Adjective-led |
| Warm (cream, rounded corners) | Cold corporate |
| African and local (₦, Lagos time, mobile money) | Generic global SaaS |

## Competitive references (from research)

Patterns taken from tipalti (product-fragment hero, "guardrails" framing), beady (comparison table, numbered steps, "Illustrative data" disclaimers), broworks (named methodology, FAQ written to be quoted), blue2purple (manifesto, "no scripted pitch"), spectup (single accent on dark), to-top (question headlines), and **usegrade.com** for type scale, tracking and button pairing. Full study: [docs/design-direction.md](../docs/design-direction.md).
