# VGA Website: Technical Specification (Summary)

The public marketing website for Value Grade Agency (VGA).

## 1. Stack
| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Language | JavaScript (JSX) |
| Styling | Tailwind CSS 4 |
| Animation | Motion |
| Icons | lucide-react |
| Font | Montserrat |
| Runtime | Node.js ≥ 20.9 |
| Hosting | Vercel |

## 2. Pages
| Page | Route |
|---|---|
| Home | `/` |
| About | `/about` |
| For Brands (includes Enterprise) | `/for-brands` |
| For Agencies | `/for-agencies` |
| For Creators | `/for-creators` |
| How It Works | `/how-it-works` |
| Compliance & Trust | `/compliance-and-trust` |
| Contact / Book a Demo | `/contact` (tabs: `?intent=proposal`, `call`, `general`, `creator`) |
| Privacy Policy | `/privacy-policy` |
| Terms of Use | `/terms-of-use` |
| Cookie Policy | `/cookie-policy` |

Also: custom 404, error and loading pages.

## 3. Content
- Shared copy: `lib/content.js`
- Contact details, navigation, audience cards and announcement bar: `lib/site.js`
- Form dropdown options: `lib/formOptions.js`
- Page-specific copy and meta tags: in each page file
- Reusable UI sections: `components/` (hero, cards, timeline, CTA, header, footer)

## 4. Forms
| Form | Endpoint |
|---|---|
| Contact, proposal, strategy call, creator application | `/api/contact` |
| Newsletter | `/api/newsletter` |

- Submissions are emailed via Resend.
- Spam protection: honeypot field, minimum fill time, per-IP rate limiting, optional Cloudflare Turnstile.
- "Book a Strategy Call" opens an external booking link (e.g. Calendly) when one is set.

## 5. SEO and analytics
- Per-page meta titles and descriptions
- Auto-generated `sitemap.xml`, `robots.txt`, web manifest, Open Graph image and favicon
- Google Search Console verification
- Google Analytics (IP anonymised), loaded only after cookie consent

## 6. Security
- Headers: Content Security Policy, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy
- Permanent redirects for old URLs (`/compliance`, `/privacy`)

## 7. Environment variables
| Purpose | Variables |
|---|---|
| Site | `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_BOOKING_URL`, `GOOGLE_SITE_VERIFICATION` |
| Analytics | `NEXT_PUBLIC_GA_ID` |
| Email | `RESEND_API_KEY`, `FORMS_TO_EMAIL`, `FORMS_FROM_EMAIL` |
| Spam protection | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` |