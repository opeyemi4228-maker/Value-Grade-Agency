import Link from "next/link";
import clsx from "clsx";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, CalendarDays } from "lucide-react";

export function PageTitle({ title, intro, action }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="display text-2xl leading-8 font-bold text-forest md:text-[1.75rem] md:leading-9">{title}</h1>
        {intro && <p className="mt-1.5 max-w-2xl text-[15px] leading-6 font-medium tracking-[-0.01em] text-muted">{intro}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ title, subtitle, action, children, className, padded = true, divided = true }) {
  return (
    <section className={clsx("overflow-hidden rounded-2xl bg-white ring-1 ring-forest/[0.06]", className)}>
      {title && (
        <div className={clsx("flex items-start justify-between gap-4 px-5 pt-4", divided ? "border-b border-forest/[0.06] pb-4" : "pb-1")}>
          <div className="min-w-0">
            <h2 className="text-[15px] leading-6 font-semibold tracking-[-0.01em] text-forest">{title}</h2>
            {subtitle && <p className="text-[12.5px] font-medium text-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

// Stat tile: label + icon chip, the value with its change pill beside it, and a comparison line.
export function Stat({ label, value, hint, icon: Icon, dark, change, goodWhenUp = true }) {
  return (
    <div className={clsx("relative overflow-hidden rounded-2xl p-5 ring-1", dark ? "bg-forest text-soft ring-forest" : "bg-white text-forest ring-forest/[0.06]")}>
      {dark && <div className="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full bg-orange/15 blur-2xl" aria-hidden="true" />}
      <div className="relative flex items-center justify-between gap-3">
        <p className={clsx("text-[13.5px] font-semibold tracking-[-0.01em]", dark ? "text-soft/80" : "text-forest/80")}>{label}</p>
        {Icon && (
          <span className={clsx("grid size-8 place-items-center rounded-lg", dark ? "bg-soft/10 text-orange" : "bg-orange/10 text-orange-deep")}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="relative mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <p className="text-[1.6rem] leading-tight font-semibold tracking-[-0.03em] tabular-nums break-words">{value}</p>
        {change != null && <Change value={change} dark={dark} goodWhenUp={goodWhenUp} />}
      </div>
      {hint && <p className={clsx("relative mt-1.5 text-[12.5px] font-medium", dark ? "text-soft/55" : "text-forest/50")}>{hint}</p>}
    </div>
  );
}

// A row of headline numbers in one pill: [{ icon, value, label }]
export function StatStrip({ items }) {
  return (
    <ul className="inline-flex max-w-full flex-wrap items-center gap-x-1 gap-y-2 rounded-2xl bg-white px-2 py-2 ring-1 ring-forest/[0.06]">
      {items.map(({ icon: Icon, value, label }, i) => (
        <li key={label} className={clsx("flex items-center gap-2 px-3 py-1", i > 0 && "sm:border-l sm:border-forest/[0.08]")}>
          {Icon && <Icon className="size-4 text-orange-deep" aria-hidden="true" />}
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-forest tabular-nums">{value}</span>
          <span className="text-[13px] font-medium text-muted">{label}</span>
        </li>
      ))}
    </ul>
  );
}

// Radial tick gauge (an echo of the VGA mark): value 0–1 lights the ticks in forest, the rest stay faint.
export function Gauge({ value, label, sublabel }) {
  const pct = Math.min(Math.max(value || 0, 0), 1);
  const ticks = 36;
  const lit = Math.round(pct * ticks);
  const cx = 100, cy = 100, r1 = 70, r2 = 88;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 116" className="w-full max-w-[15rem]" role="img" aria-label={`${label}: ${Math.round(pct * 100)}%`}>
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const a = Math.PI - (i / ticks) * Math.PI; // 180° → 0°
          const on = i < lit || (lit === ticks && i === ticks);
          const long = i % 6 === 0;
          const inner = long ? r1 - 4 : r1;
          return (
            <line
              key={i}
              x1={(cx + inner * Math.cos(a)).toFixed(2)}
              y1={(cy - inner * Math.sin(a)).toFixed(2)}
              x2={(cx + r2 * Math.cos(a)).toFixed(2)}
              y2={(cy - r2 * Math.sin(a)).toFixed(2)}
              stroke={on ? (i === lit - 1 ? "#FF6A00" : "#002F1F") : "#002F1F"}
              strokeOpacity={on ? 1 : 0.1}
              strokeWidth={long ? 3 : 2.2}
              strokeLinecap="round"
            />
          );
        })}
        <text x="100" y="96" textAnchor="middle" className="fill-forest" style={{ font: "600 30px var(--font-sans)", letterSpacing: "-0.03em" }}>{Math.round(pct * 100)}%</text>
      </svg>
      {sublabel && <p className="-mt-1 text-center text-[12.5px] font-medium text-muted">{sublabel}</p>}
    </div>
  );
}

// Initials avatar, tinted by name so the same person keeps the same colour.
const AVATAR_TONES = ["bg-orange/15 text-[#9A3412]", "bg-forest/10 text-forest", "bg-emerald-100 text-emerald-800", "bg-amber-100 text-amber-900", "bg-sky-100 text-sky-900"];
export function Avatar({ name = "", size = "size-8" }) {
  const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const tone = AVATAR_TONES[[...name].reduce((t, c) => t + c.charCodeAt(0), 0) % AVATAR_TONES.length];
  return <span className={clsx("grid shrink-0 place-items-center rounded-full text-[11.5px] font-semibold", size, tone)} aria-hidden="true">{initials}</span>;
}

// Signed change vs the previous period. Arrow + words carry direction, not colour alone.
export function Change({ value, dark, goodWhenUp = true }) {
  const up = value >= 0;
  const good = up === goodWhenUp;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11.5px] font-semibold tabular-nums",
        dark ? (good ? "bg-emerald-400/15 text-emerald-300" : "bg-red-400/15 text-red-300") : good ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700",
      )}
    >
      <Icon className="size-3" aria-hidden="true" />
      <span className="sr-only">{up ? "Up" : "Down"} </span>
      {Math.abs(value * 100).toFixed(1)}%
    </span>
  );
}

// Horizontal magnitude bars, one hue. rows: [{ label, value, display }]
export function BarList({ rows, max }) {
  const top = max ?? Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="font-medium text-forest/70">{r.label}</span>
            <span className="font-semibold text-forest tabular-nums">{r.display ?? r.value}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-forest/[0.06]">
            <div className="h-full rounded-full bg-forest" style={{ width: `${Math.max((r.value / top) * 100, r.value > 0 ? 2 : 0)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

// Thin progress track, e.g. how far through its dates a campaign is.
export function Progress({ value, label }) {
  const pct = Math.round(Math.min(Math.max(value, 0), 1) * 100);
  return (
    <div className="flex items-center gap-2.5" title={label}>
      <div className="h-1.5 w-full min-w-16 overflow-hidden rounded-full bg-forest/[0.07]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className={clsx("h-full rounded-full", pct >= 100 ? "bg-forest/40" : "bg-orange")} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-9 shrink-0 text-right text-[12px] font-medium text-forest/50 tabular-nums">{pct}%</span>
    </div>
  );
}

const TONES = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  orange: "bg-orange/10 text-[#9A3412] ring-orange/30",
  grey: "bg-forest/5 text-forest/60 ring-forest/10",
  red: "bg-red-50 text-red-700 ring-red-600/20",
};

const STATUS_TONE = {
  PENDING: "orange", APPROVING: "orange", APPROVED: "green", REJECTED: "red", CANCELLED: "grey",
  ONGOING: "green", ACTIVE: "green", COMPLETED: "grey", PAUSED: "orange",
  completed: "green", paid: "green", PAID: "green", pending: "orange", needs_review: "orange",
  sending: "orange", pending_approval: "orange", unknown: "orange", failed: "red", FAILED: "red", credited: "green", declined: "red",
  PROCESSING: "orange", SUBMITTED: "orange", PENDING_VERIFICATION: "orange", DECLINED: "red", TRACKING: "green", QUEUED: "orange",
  complete: "green", invited: "orange", email_verified: "orange", flow_started: "orange", in_progress: "orange", error: "red", canceled: "grey", deleted: "grey",
  open: "orange", resolved: "green", rejected: "red", verified: "green", missing: "orange", signed: "green", to_sign: "orange", new_terms: "orange", sent: "orange", signed_up: "green", not_sent: "grey", no_terms: "grey",
};

export function Badge({ status, children }) {
  const tone = TONES[STATUS_TONE[status] || "grey"];
  return (
    <span className={clsx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap ring-1 ring-inset", tone)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {children || String(status || "").replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}
    </span>
  );
}

export function Empty({ icon: Icon, title, body, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      {Icon && <span className="grid size-12 place-items-center rounded-2xl bg-forest/5 text-forest/50"><Icon className="size-5" aria-hidden="true" /></span>}
      <p className="mt-4 text-[15px] font-semibold text-forest">{title}</p>
      {body && <p className="mt-1 max-w-sm text-[13.5px] font-medium text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function GradeUnavailable() {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-orange/10 p-5 text-[14px] font-medium text-[#9A3412]">
      <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <p>We couldn&apos;t load live campaign data just now. Please refresh in a minute. If it keeps happening, contact your VGA campaign lead.</p>
    </div>
  );
}

export function Table({ head, children, minWidth = "40rem" }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[13.5px]" style={{ minWidth }}>
        <thead>
          <tr className="border-b border-forest/[0.06] bg-forest/[0.015] text-[12px] font-medium text-muted">
            {head.map((h, i) => (
              <th key={h || i} scope="col" className={clsx("px-5 py-2.5 font-medium", i === head.length - 1 && h !== "" ? "text-right" : "")}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-forest/[0.05]">{children}</tbody>
      </table>
    </div>
  );
}

export function ButtonLink({ href, children, variant = "dark" }) {
  return (
    <Link
      href={href}
      className={clsx(
        "inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[13.5px] font-medium whitespace-nowrap transition-colors",
        variant === "dark" ? "bg-forest text-soft hover:bg-emerald" : variant === "orange" ? "bg-orange text-ink hover:bg-orange-soft" : "bg-white text-forest ring-1 ring-forest/15 hover:ring-forest/40",
      )}
    >
      {children}
    </Link>
  );
}

// Date-range switch as plain links (?range=7|30|90) so the server fetches the right window.
const dm = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });
const spanLabel = (days) => `${dm.format(new Date(Date.now() - (days - 1) * 86_400_000))} – ${dm.format(new Date())}`;

// hrefs: optional { 7: "...", 30: "...", 90: "..." } so other filters survive a range change.
export function RangePicker({ value, path, hrefs, ranges = [7, 30, 90] }) {
  return (
    <nav aria-label="Date range" className="inline-flex items-center gap-1 rounded-xl bg-white p-1 ring-1 ring-forest/[0.08]">
      <span className="flex items-center gap-1.5 border-r border-forest/[0.08] pr-2.5 pl-2 text-[12.5px] font-medium whitespace-nowrap text-forest/70">
        <CalendarDays className="size-4 text-forest/45" aria-hidden="true" />
        {spanLabel(value)}
      </span>
      {ranges.map((d) => (
        <Link
          key={d}
          href={hrefs?.[d] || `${path}?range=${d}`}
          scroll={false}
          aria-current={value === d ? "true" : undefined}
          className={clsx(
            "grid h-8 place-items-center rounded-lg px-2.5 text-[12.5px] font-medium tabular-nums transition-colors",
            value === d ? "bg-forest text-soft" : "text-forest/60 hover:bg-forest/[0.05] hover:text-forest",
          )}
        >
          {d}d<span className="sr-only"> (last {d} days)</span>
        </Link>
      ))}
    </nav>
  );
}

// Setup checklist with a progress bar. steps: [{ title, body, state: "done" | "current" | "locked", action }]
export function Checklist({ steps, label = "Setup checklist" }) {
  const done = steps.filter((s) => s.state === "done").length;
  const pct = Math.round((done / steps.length) * 100);
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p className="text-[12.5px] font-semibold tracking-wider text-forest/50 uppercase">{label} <span className="ml-1 font-medium tracking-normal normal-case">{done} of {steps.length}</span></p>
        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-forest/[0.08]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${done} of ${steps.length} steps done`}>
          <div className="h-full rounded-full bg-forest" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <ol className="mt-4 space-y-2">
        {steps.map((s, i) => (
          <li
            key={s.title}
            className={clsx(
              "rounded-xl border px-4 py-3.5",
              s.state === "current" ? "border-forest/15 bg-white shadow-[0_8px_24px_-18px_rgb(0_47_31/0.4)]" : "border-forest/[0.06] bg-white/60",
            )}
          >
            <div className="flex items-center gap-3">
              <span
                className={clsx(
                  "grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-semibold",
                  s.state === "done" ? "bg-forest text-orange" : s.state === "current" ? "border border-forest/25 text-forest" : "border border-dashed border-forest/20 text-forest/35",
                )}
              >
                {s.state === "done" ? <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" /></svg> : i + 1}
              </span>
              <span className={clsx("min-w-0 flex-1 text-[14.5px] font-semibold tracking-[-0.01em]", s.state === "locked" ? "text-forest/45" : "text-forest")}>{s.title}</span>
              <span className={clsx("text-[12px] font-medium", s.state === "done" ? "text-emerald-700" : s.state === "current" ? "text-[#9A3412]" : "text-forest/40")}>
                {s.state === "done" ? "Done" : s.state === "current" ? "In progress" : "Up next"}
              </span>
            </div>
            {s.state === "current" && (s.body || s.action) && (
              <div className="mt-2 pl-10">
                {s.body && <p className="text-[13px] font-medium text-muted">{s.body}</p>}
                {s.action && <div className="mt-3">{s.action}</div>}
              </div>
            )}
            {s.state !== "current" && s.body && <p className="mt-0.5 pl-10 text-[12.5px] font-medium text-forest/45">{s.body}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}
