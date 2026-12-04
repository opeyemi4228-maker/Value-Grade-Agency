# 06 · Page Specifications

Section-by-section blueprints of every public page. 🖼 marks the matching screenshot in [`screens/`](screens/). Desktop captures are at 1440px and mobile at 390px; the storyboards cut each mobile page into phone-height frames.

Legend: `[L]` light band · `[C]` cream · `[D]` dark/forest · `[W]` white · ★ = `mark-block` highlight · _u_ = `mark-line` underline

---

## Home `/`
🖼 `website/desktop/01-home.png` · `website/hero-fold/01-home.png` · `website/mobile-storyboards/01-home.jpg`

| # | Band | Section | Content & pattern |
|---|---|---|---|
| — | ink | Announcement | "Paying creators across Nigeria? … See how VGA keeps payouts audit-ready →" |
| 01 | L+grid | **Hero** | Badges → **H1** "Performance marketing built on ★trust★, transparency, and results" → lead → platform dots → email capture + "Or request a proposal" → proof words (Every / One / No). Right: **HeroConsole** stage, "Illustrative data" |
| — | L | Industry strip | "BUILT FOR TEAMS IN": Banking · Fintech · FMCG · Agencies · Insurance · Consumer tech (icon cards, marquee) |
| 02 | L | **Problem** | "Influencer marketing has a _trust_ problem" → 3 numbered cards: Opacity / Friction / Risk |
| 03 | C | **Solution** | "One structured environment for campaigns, creators, payments, and _proof_" → 4 tabs Find/Agree/Execute/Measure with a product mock panel |
| 04 | L | **Services** | "What Value Grade Agency _does_" → 6 cards with mini UIs → Request a Proposal (ghost) |
| 05 | C | **Who we serve** | "Built for everyone _accountable_ for creator spend" → audience carousel (Brands, Agencies, Creators, Enterprises) |
| 06 | D+corner | **Process** | "A clear campaign _cycle_" / "Eight steps, from brief to optimisation." → CycleTimeline (compact) → See every step |
| 07 | L | **Compliance** | "Built for trust, accountability, and clear _reporting_" → 8 control cards → Compliance & Trust |
| 08 | D | **Final CTA** | "Ready to turn creator spend into ★measurable★ growth?" |
| — | ink | Footer | |

---

## For Brands `/for-brands`
🖼 `website/desktop/02-for-brands.png`

| Band | Section | Content |
|---|---|---|
| L | PageHero | **H1** "Creator campaigns your whole business can stand behind" + StatusPanel aside |
| L | Benefits | "What brands _get_": IconCards (3-col) |
| C | Compare | "Why brands choose _VGA_": **ComparisonTable** + footnote |
| L | `#enterprise` | "Enterprise programmes designed for scale and scrutiny" + CheckList |
| C | FAQ | "Brand questions, _answered_" |
| D | Final CTA | default |

## For Agencies `/for-agencies`
🖼 `website/desktop/03-for-agencies.png`

| Band | Section | Content |
|---|---|---|
| L | PageHero | **H1** "Your creator campaign delivery partner" |
| L | The split | "You lead. We _deliver._" / "Your clients stay your clients." Two dark panels with CheckLists: *You keep* (client relationship, strategy, creative, sign-off) vs *We handle* (matching & KYC, agreements, payouts, reporting) |
| D | Services | "What we _handle_": IconCards (dark) |
| L | FAQ | "Agency questions, _answered_" |
| D | Final CTA | "Let's talk about your next ★creator brief★" |

## For Creators `/for-creators`
🖼 `website/desktop/04-for-creators.png`

| Band | Section | Content |
|---|---|---|
| L | PageHero | **H1** "Work with serious brands, on clear terms" |
| L | Why VGA | "What you _get_": IconCards |
| D `#how` | Steps | "From application to payout in _five_ steps": Apply → Get verified → Get matched → Agree & create → Get paid |
| L | FAQ | "Creator questions, _answered_" |
| D | Final CTA | "Ready to work on campaigns that pay properly?" → creator application |

## How It Works `/how-it-works`
🖼 `website/desktop/05-how-it-works.png`

| Band | Section | Content |
|---|---|---|
| L | PageHero | **H1** "From brand brief to ★verified★ payout", with a cycle-progress StatusPanel |
| L | The cycle | "Eight steps, from brief to _payout_": full CycleTimeline, alternating step cards on a vertical spine with numbered nodes |
| C | Roles | "Everyone knows _their part_": who does what (brand / VGA / creator) |
| L | FAQ | "Process questions, _answered_" |
| D | Final CTA | default |

## Compliance & Trust `/compliance`
🖼 `website/desktop/06-compliance.png`

| Band | Section | Content |
|---|---|---|
| L | PageHero | **H1** "Creator marketing your finance team will ★sign off★ on" + compliance StatusPanel |
| C | Framework | "Eight controls built into _every_ campaign": ComplianceGrid (`#kyc`, `#records`) |
| L `#audit-trail` | Audit trail | "Every payout, traced back to _proof_": 6-step chain, ending in an orange "recorded" tile |
| D | Data | "How we protect your _information_": 4 commitment cards |
| L | FAQ | "Compliance questions, _answered_" |
| D | Final CTA | "Talk to us about your ★compliance★ requirements" |

## About `/about`
🖼 `website/desktop/07-about.png`

| Band | Section | Content |
|---|---|---|
| L | PageHero | **H1** "We exist to make creator marketing ★accountable★" |
| C | Manifesto | Centred statement: "Creator marketing works. It just needs the same _structure, proof and accountability_ as every other line in the budget." |
| L | Why we started | "Too much spend, too little _proof_": two-column story |
| D | Values | "Four principles behind _every_ campaign": Accountable · Transparent · Verified · Measurable |
| L | Markets | "Built for the markets we work in" + CheckList |
| D | Final CTA | default |

## Contact `/contact`
🖼 `website/desktop/08-contact.png` · `states/05-contact-validation.png`

```
┌──────────────────────────────────────────────────────────────┐
│ H1 "Let's build a campaign you can ★prove★"   [email card]   │
├──────────────┬───────────────────────────────────────────────┤
│ Steps rail   │  What brings you here?                        │
│ (dark)       │  [Request a proposal] [Book a strategy call]  │
│ 1 Choose path│  [Join the creator network] [Ask a question]  │
│ 2 Your details│ ───────────────────────────────────────────── │
│ 3 Message    │  Nice to meet you                             │
│              │  Name · Email · Company · Role · Phone        │
│ What happens │  Service chips · Budget chips · Contact method│
│ next…        │  Message                                      │
│              │  [privacy note]              [Send request →] │
└──────────────┴───────────────────────────────────────────────┘
```
- One page, four intents (cards). The selected card turns forest.
- Validation runs on submit: inline messages under each field (orange-deep) plus a form-level `role="alert"` summary.
- Success replaces the form: orange check, "Thank you. We've got it.", and the reply channel echoed back.
- MobileCTA is hidden on this page.

## Privacy `/privacy`
🖼 `website/desktop/09-privacy.png`

Long-form legal page: H1, then H2 sections (Information we collect · How we use it · Cookies · Sharing · Retention · Your rights · Contact). Reading measure ~70ch, regular weights allowed.

## 404 & errors
🖼 `website/desktop/10-not-found.png`

Brand-consistent: eyebrow, short reassuring H1, one primary route home, plus a secondary route. Never a blank or framework page.

---

## Auth `/login` · `/onboarding` · `/forgot-password`
🖼 `auth/desktop/*.png` · `auth/mobile/*.png`

```
┌───────────── form column ─────────────┬──────── brand panel (lg+) ────────┐
│ [logo]                                │  VALUE GRADE AGENCY               │
│                                       │  "Creator campaigns you can prove."│
│        Welcome back                   │  ■ Every creator KYC-checked…     │
│        Email / Password               │  ■ Payouts approved by you…       │
│        [ Log in ]                     │  ■ Invoices and receipts ready…   │
│        ┄ Try the demo portal ┄        │  ┌ Payout batch · Q4 Launch ┐     │
│                                       │  │ ₦2,143,000  12 of 12 ✓    │     │
│ © VGA · Privacy · Help                │  └───────────────────────────┘     │
└───────────────────────────────────────┴───────────────────────────────────┘
```
- On desktop the layout is locked to the viewport (no page scroll). Only the form column scrolls if the window is very short.
- The demo access box (dashed orange border) appears only while demo login is enabled.
- Flow: Create your account → verify email → `/dashboard/get-started` checklist.
