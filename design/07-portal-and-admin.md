# 07 · Portal, Auth & Admin (Product UI)

The product surfaces use the same tokens as the marketing site but a **denser, calmer** register: smaller type, white cards on soft, rings instead of shadows, and orange reserved for *things that need you* (pending approvals, primary actions, the latest data point).

🖼 `screens/portal-client/` · `screens/portal-creator/` · `screens/admin/` · `screens/states/11-*`, `12-*`

---

## 1. Client portal `/dashboard`

### Shell
```
┌──────────────┬───────────────────────────────────────────────────────────┐
│ [VGA logo]   │ ● Demo mode. Showing sample Grade data…   (ink banner)     │
│ Client portal├───────────────────────────────────────────────────────────┤
│              │ [▤] [🔍 Search or jump to…  ⌘K]     [+ New campaign] 🔔 (AN)│
│ ▸ Get started│                                                           │
│ WORKSPACE    │  Thursday 12 November                                     │
│ ■ Overview   │  Good evening, Ada          [date range][7d 30d 90d][Review 6 approvals →]
│   Campaigns  │                                                           │
│   Creators   │  ( 6 payouts awaiting · 2 live · 1 completed · 18 creators )│
│ PAYMENTS     │                                                           │
│   Approvals 6│  [■ Awaiting $3,984] [Views 2.8M ↗] [Engagements] [Rate]  │
│   Payouts    │                                                           │
│   Quick pay  │  Performance (tabs per metric, chart/table, Export CSV)   │
│   Wallet     │                                                           │
│ ANALYTICS    │  Waiting for your approval      │ Most active day (bars)  │
│   Analytics  │  Top creators                   │ Creators verified gauge │
│   Tracking   │                                 │ What drove [date]       │
│ FINANCIALS   │  Campaigns table (status pill, progress, creators, views) │
│   Reports    │                                                           │
│   Documents  │                                                           │
│ [Talk to your VGA lead]                                                  │
└──────────────┴───────────────────────────────────────────────────────────┘
```

- **Sidebar:** grouped like a finance tool (Workspace → Payments → Analytics → Financials). The **active item is a solid forest pill with a 3px orange left bar and an orange icon.** Inactive items are forest/65 with forest/45 icons. The Approvals badge is an orange pill with a count, which shrinks to a dot when collapsed.
- **Collapsible** to an icon rail on desktop (labels become `sr-only` + `title`). On mobile it's an off-canvas drawer over a dimmed backdrop (🖼 `states/12-portal-mobile-nav.png`).
- **Top bar:** sidebar toggle, **⌘K command palette** (jump to any page or campaign; 🖼 `states/11-portal-command-palette.png`), primary "New campaign", notifications, account menu.
- **Demo banner:** an ink strip across the top, shown only on sample data.
- Navigation adapts to the account. Creators see **Earnings** (Overview, Payouts, Receipts) and **Account** (Verification). Quick pay appears only when VGA has enabled payments for the client.

### Page template
`PageTitle` (H1 24→28px bold + intro + right-aligned action) → optional `StatStrip` → `Stat` row → `Card`s.

### UI kit — [components/portal/ui.jsx](../components/portal/ui.jsx)

| Component | Spec |
|---|---|
| `Card` | White, radius 16, `ring-1 forest/6%`. Header 15px semibold + 12.5px muted subtitle, divided by a hairline, body padding 20px |
| `Stat` | Label (13.5px semibold) + icon chip (32px, orange/10 + orange-deep). Value 25.6px semibold tabular + `Change` pill + hint line. The `dark` variant is a forest tile with an orange glow, used for **the one number that needs action** (e.g. "Awaiting your approval") |
| `StatStrip` | White pill holding inline `icon value label` items divided by hairlines |
| `Change` | ↗/↘ arrow + %, green when good, red when bad (`goodWhenUp` flips it for costs) |
| `Gauge` | 36-tick half-dial echoing the logo; lit ticks are forest, the leading tick orange, % in the centre |
| `BarList` / `Progress` | Horizontal bars (forest fill; orange for live progress) |
| `Badge` | Status pill (Completed = neutral, Ongoing = green, Pending = orange) |
| `Table` | Uppercase 11px muted headers, 56–64px rows, avatar + name + sub-line, numbers right-aligned tabular. Scrolls horizontally inside its card on small screens (`minWidth`) |
| `RangePicker` | Segmented 7d / 30d / 90d with the active segment filled forest |
| `Checklist` | Get-started steps with done/next states |
| `Empty` | Icon, title, one sentence, one action |
| `GradeUnavailable` | Friendly fallback when the data provider is down |
| `ApprovalButtons` | **Reject** (outline, ✕) + **Approve** (orange, ✓) per row |

### Charts — [components/portal/charts.jsx](../components/portal/charts.jsx)
- **Line:** "This period" is solid forest with a soft area fill. "Previous period" is dashed grey. The latest point is an **orange dot with a value label**. Light horizontal gridlines with "nice" tick steps (1, 2, 2.5, 5).
- **Bars:** forest bars with the peak (or latest) bar in **orange** and a dark tooltip chip above it.
- The legend uses line samples (solid vs dashed), not colour alone.

### Money UX rules
1. **Every money action has a confirm step showing the exact total** before anything is sent (Quick pay, payouts, top-ups).
2. Payouts are only requested **after VGA verifies the work**. Approvals say so in the copy ("Work verified by VGA. Approving releases the payout.").
3. Amounts always show the currency and use tabular numerals. Minor units render lighter (`.00`).
4. Exports (CSV, invoices, payout reports) are available from every financial view.

---

## 2. Creator portal
🖼 `screens/portal-creator/`

The same shell with a reduced nav: **Overview · Payouts · Receipts · Verification**. The emphasis moves from spend to **earnings and status**: what's been approved, what's paid, and what the creator needs to do (e.g. complete KYC verification).

---

## 3. Auth
See [06 · Auth](06-page-specs.md#auth-login--onboarding--forgot-password). Form inputs follow the marketing input spec. Errors are announced via `role="alert"`. Password fields have a show/hide toggle.

---

## 4. Admin console `/admin`
🖼 `screens/admin/`

A separate, internal-looking register: slightly heavier headings (800), hairline-bordered cards (`border-line`), and a **semantic status palette** that the public site never uses.

### Shell
- Sidebar: logo + **"VGA ADMIN"** (orange), WORKSPACE group (Dashboard · Enquiries 42 · Creator applications 8 · Subscribers · Portal accounts · Wallets), then Settings and View website. The active item is a forest pill with an orange left bar; count badges are orange/10 pills.
- Bottom card: "Reply within 24 hours". A dark CTA card shows the number awaiting a first reply, with an **Open the inbox** button.
- Top bar: search enquiries (⌘K), notifications, avatar.

### Dashboard
`PageHeader` (H1 + description + date range, Add widget, **Export**) → 4 KPI cards with `DeltaPill`s → "Enquiries over time" (current vs previous) + Enquiry mix stacked bar → Busiest day bars → Reply-rate gauge with target → Latest enquiries table → Newsletter growth → Most requested services.

### Admin UI kit — [components/admin/ui.jsx](../components/admin/ui.jsx)

| Component | Spec |
|---|---|
| `Card` | White, `border-line/80`, 1px tiny shadow, header min-height 56px |
| `PageHeader` | H1 26px extrabold + 14px forest/60 description, actions right |
| `DeltaPill` | Arrow + signed % with screen-reader text ("increase"/"decrease"); "New" when there's no prior data |
| `StatusBadge` | New (orange) · Contacted (blue) · Qualified (violet) · Converted (green) · Archived (grey) |
| `FilterBar` | Search, intent, status, date range |
| Tables | Avatar initials, a "SAMPLE" tag on seed data, truncated service column, relative dates |

### Charts (admin palette)
Current `#0F7A52` · previous `#9AA8A1` dashed · grid `#E9EBE6` · peak bar gradient `#16935F → forest` · gauge ticks graded light → dark green, with the **target tick in orange**.
