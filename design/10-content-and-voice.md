# 10 · Content & Voice

Copy is part of the UI. VGA's interface works because the words are as precise as the layout.

## Voice

| Trait | Means | Example |
|---|---|---|
| **Precise** | Concrete nouns, verifiable claims | "Every payout logged with amount, date, recipient and approval." |
| **Calm** | No exclamation marks, no hype | "No scripted pitch." |
| **Accountable** | We say who does what | "You lead. We deliver." |
| **Local** | Naira, Lagos time, mobile money, real platforms | "Every naira should trace back to a verified deliverable." |

**Avoid:** "revolutionary", "best-in-class", "10x", unverified stats, influencer slang, exclamation marks, emoji in body copy.

## Spelling & format
- **British English** (`en-GB`): optimisation, organisation, programme, colour.
- **Sentence case** for headings and buttons ("Request a proposal" in running text). Title Case is used only for the two main CTAs and nav labels: *Book a Strategy Call*, *Request a Proposal*, *Get Started*.
- **Currency:** symbol first, no space for ₦/$ (₦450,000), with a space for KSh (KSh 48,000). Thousands separators always.
- **Dates:** "12 Nov 2026", "14 Oct – 12 Nov". Relative ("3 d ago") only in admin tables.
- **Numbers:** tabular figures; compact forms in dashboards (2.8M, 240.1K).

## Headline formula

**Outcome or tension + one highlighted proof word.**

| Pattern | Example |
|---|---|
| Promise | Performance marketing built on **trust**, transparency, and results |
| Problem named | Influencer marketing has a **trust** problem |
| Audience promise | Work with serious brands, on clear terms |
| Split | You lead. We **deliver.** |
| FAQ heading | {Audience} questions, **answered** |
| Closing CTA | Ready to turn creator spend into **measurable** growth? |

Authoring: put the highlight in brackets in content (`"A clear campaign [cycle]"`). Exactly **one** highlight per heading.

## Eyebrows
One to three words naming the section's job: *The problem · The solution · Services · Who we serve · The process · Compliance · FAQ · Let's talk*.

## CTAs

| Label | Use | Never |
|---|---|---|
| Book a Strategy Call | Main conversion | "Contact us", "Submit" |
| Request a Proposal | Secondary, buyers who want a document | — |
| Get Started | Self-serve portal sign-up | as a contact CTA |
| See every step / Explore for brands | In-page navigation | "Learn more", "Click here" |

Pair a CTA with a reassurance line where friction is high: *"30-minute call with a strategist. No scripted pitch."*

## Status vocabulary (the stamp words)

`AGREED` · `VERIFIED` · `APPROVED` · `PAID` · `RECORDED` · `PENDING` · `IN REVIEW` · `SCHEDULED` · `ONGOING` · `COMPLETED`

Use these exact words across the marketing fragments, the portal and the admin console, so the product shown on the site matches the product clients use.

## Data honesty rules (from the brief, §13)

1. **No figures without sign-off.** The hero uses words ("Every / One / No") instead of numbers until VGA approves real metrics.
2. **Label demo data** with *"Illustrative data"* under product fragments. The portal demo shows a *"Demo mode"* banner.
3. **Footnote comparisons** (*"Reflects typical market models. Individual providers may differ."*).
4. **Hide placeholders automatically.** Phone numbers made of zeros and social URLs without a profile path are not rendered (`lib/site.js`).
5. **Pre-launch sweep:** search the build for `lorem`, `placeholder`, `2xxx`, `div block`, `TODO`.
6. Use fictional but plausible names (Adaeze Okafor, @kwame.eats, Wanjiru K.) to show regional reach. Never use real people.

## Microcopy patterns

| Situation | Pattern | Example |
|---|---|---|
| Form error | What's wrong + what to do | "Please enter your company name." |
| Success | Confirm + what happens next | "Thank you. We've got it. A member of the VGA team will review your request and reply by email." |
| Empty state | State + one next action | "No campaigns yet. Create your first brief." |
| Error page | Reassure + route out | "This is usually temporary. Try again, and if it keeps happening, contact Value Grade Agency." |
| Approval | Consequence stated | "Work verified by VGA. Approving releases the payout." |
| Newsletter | Personality, low commitment | "Campaign insight. Verified results. Zero noise." · "Monthly. No spam. Unsubscribe any time." |
| Loading | Say what's happening | "Fetching your latest figures" |
