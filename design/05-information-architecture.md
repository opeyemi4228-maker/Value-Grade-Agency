# 05 · Information Architecture & User Flows

## Sitemap

```
valuegradeagency.com
│
├── /                         Home
├── Solutions ▾
│   ├── /for-brands           For Brands  (+ #enterprise → For Enterprises)
│   ├── /for-agencies         For Agencies
│   └── /for-creators         For Creators
├── /how-it-works             How It Works (8-step cycle)
├── /compliance               Compliance & Trust (#kyc, #records, #audit-trail)
├── Company ▾
│   ├── /about                About VGA
│   └── /contact              Contact (?intent=call | proposal | creator)
├── /privacy                  Privacy Policy
│
├── Auth
│   ├── /login                Log in (+ demo access when enabled)
│   ├── /onboarding           Create account (Get Started)
│   ├── /verify-email
│   ├── /forgot-password
│   └── /reset-password
│
├── /dashboard                Client & creator portal (see 07)
└── /admin                    Internal console (see 07)
```

## Navigation model

| Location | Contents |
|---|---|
| **Announcement bar** | One rotating message → `/compliance` |
| **Main nav** | Solutions ▾ · How It Works · Compliance & Trust · Company ▾ |
| **Header actions** | Book a Strategy Call (outline) · Get Started (filled → `/onboarding`) |
| **Footer** | Solutions · Company · Trust columns, contact, socials, newsletter, cookie settings, client log in |
| **Mobile** | Same tree, with groups as expandable card grids and actions pinned to the bottom + sticky MobileCTA |
| **Breadcrumbs** | Home › Page on every inner page (with JSON-LD) |

**Why "Solutions" is grouped by audience:** visitors self-identify first ("I'm a brand / agency / creator"), then read about process and trust. Every audience page links back to How It Works and Compliance.

## Calls to action, ranked

| Rank | CTA | Destination | Appears |
|---|---|---|---|
| 1 | **Book a Strategy Call** | `bookingUrl` (env) or `/contact?intent=call` | Header, every hero, final CTA, MobileCTA |
| 2 | **Request a Proposal** | `/contact?intent=proposal` | Paired with #1, services section |
| 3 | **Get Started** | `/onboarding` | Header (self-serve portal sign-up) |
| 4 | Hero email capture | `GET /contact?email=…` | Homepage hero |
| 5 | Newsletter | `/api/newsletter` | Footer |
| — | Creator application | `/contact?intent=creator` | For Creators |

The contact form is one page with four intents, chosen as cards under "What brings you here?": **proposal · call · creator · general**. Fields and validation adapt: creators give a channel name and platform/niche, brand intents must pick a service, and company is optional for general enquiries.

## Key user journeys

### 1 · Brand marketer → strategy call
```
Search/ads → Home hero ("built on trust") → Problem cards (recognises pain)
  → Solution tabs → Services → Who we serve → For Brands
  → Comparison table → FAQ → [Book a Strategy Call] → Contact (intent=call)
  → Success state: orange ✓ springs in, "Thank you. We've got it.", reply channel
    echoed back (email / phone / WhatsApp), plus "Pick a time now" when a booking link exists
```
**Design support:** proof stats in the hero, status-pill fragments, comparison footnote, and the sticky MobileCTA on phones.

### 2 · Enterprise / compliance reviewer
```
Announcement bar ("every naira should trace back…") → /compliance
  → 8 controls grid → Audit trail ("Every payout, traced back to proof")
  → Data & confidentiality → FAQ → Final CTA ("Talk to us about your compliance requirements")
```

### 3 · Agency partner
```
Solutions ▾ → For Agencies → "You lead. We deliver." split → What we handle
  → FAQ (do you contact our clients?) → CTA "Let's talk about your next creator brief"
```

### 4 · Creator
```
For Creators → What you get → "From application to payout in five steps"
  → FAQ (when do I get paid?) → Apply (contact intent=creator)
  → Later: portal login → Payouts · Receipts · Verification
```

### 5 · Client using the portal
```
Get Started → onboarding → verify email → /dashboard/get-started checklist
  → Overview (stats, approvals waiting) → Approvals (Approve / Reject per deliverable)
  → Payouts & Wallet → Reports / Documents (invoices, CSV exports)
```

### 6 · VGA staff
```
/admin/login → Dashboard (enquiries, conversion, reply rate)
  → Enquiries inbox → detail → status (New → Contacted → Qualified → Converted / Archived)
  → Creator applications · Subscribers · Portal accounts · Wallets
```

## Content hierarchy on every audience page

1. **Hero:** who it's for, the promise, CTA pair, and a product fragment showing *their* view
2. **Benefits:** what *they* get (icon cards)
3. **Proof/process:** comparison, split, or steps
4. **Objections:** FAQ written in their words
5. **Close:** final CTA with a title specific to that audience

## SEO & structured data (UX-relevant)

Each page sets its own title, description and canonical. JSON-LD covers `Organization`, `BreadcrumbList`, `FAQPage` and `OfferCatalog` (services). FAQ answers are written to stand alone, so search engines and AI assistants can quote them accurately.
