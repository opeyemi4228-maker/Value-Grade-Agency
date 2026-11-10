import Link from "next/link";
import clsx from "clsx";
import { Check, ChevronDown, Layers } from "lucide-react";
import { filterHref } from "@/lib/portal";

// Simple one-colour platform glyphs (currentColor), drawn on a 24px grid.
const GLYPH = {
  TIKTOK: <path d="M14.5 3v11.2a3.3 3.3 0 1 1-3.3-3.3M14.5 3c.4 2.4 2 4 4.5 4.3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
  INSTAGRAM: (
    <g fill="none" stroke="currentColor" strokeWidth="1.9">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </g>
  ),
  YOUTUBE: (
    <g>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <path d="M10.2 9.2v5.6l4.8-2.8z" fill="currentColor" />
    </g>
  ),
  TWITTER: <path d="M4.5 4h4.2l10.8 16h-4.2zM19 4l-5.8 6.6M10.6 13.6 5 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />,
  FACEBOOK: (
    <g fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
      <circle cx="12" cy="12" r="8.6" />
      <path d="M13.2 20.4v-8.2h2.4M13.2 12.2V9.6c0-1.2.7-1.8 1.8-1.8h1M10.6 12.2h2.6" />
    </g>
  ),
};

export const PLATFORM_LABEL = { TIKTOK: "TikTok", INSTAGRAM: "Instagram", YOUTUBE: "YouTube", TWITTER: "X", FACEBOOK: "Facebook" };

export function PlatformGlyph({ platform, className }) {
  if (!GLYPH[platform]) return null;
  return <svg viewBox="0 0 24 24" className={clsx("size-4 shrink-0", className)} aria-hidden="true">{GLYPH[platform]}</svg>;
}

// Scope (all campaigns or one) + platform tabs. campaigns: [{ id, name }] the client owns.
export default function AnalyticsFilters({ path, filters, campaigns = [], showScope = true }) {
  const current = campaigns.find((c) => c.id === filters.campaign);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {showScope && campaigns.length > 1 && (
        <details className="group relative">
          <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-xl bg-white px-3 text-[13px] font-medium text-forest ring-1 ring-forest/[0.08] select-none hover:ring-forest/20 [&::-webkit-details-marker]:hidden">
            <Layers className="size-4 text-forest/45" aria-hidden="true" />
            <span className="max-w-48 truncate">{current ? current.name : "All campaigns"}</span>
            <ChevronDown className="size-3.5 text-forest/45 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="absolute top-full left-0 z-30 mt-1.5 w-72 rounded-xl bg-white p-1.5 shadow-[0_18px_40px_-16px_rgb(0_47_31/0.35)] ring-1 ring-forest/[0.08]">
            {[{ id: null, name: "All campaigns" }, ...campaigns].map((c) => {
              const on = (filters.campaign || null) === c.id;
              return (
                <Link
                  key={c.id || "all"}
                  href={filterHref(path, filters, { campaign: c.id })}
                  scroll={false}
                  className={clsx("flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium", on ? "bg-forest/[0.05] text-forest" : "text-forest/70 hover:bg-forest/[0.04] hover:text-forest")}
                >
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                  {on && <Check className="size-3.5 text-orange-deep" aria-hidden="true" />}
                </Link>
              );
            })}
          </div>
        </details>
      )}

      <nav aria-label="Platform" className="no-scrollbar flex max-w-full items-center gap-0.5 overflow-x-auto rounded-xl bg-white p-1 ring-1 ring-forest/[0.08]">
        {[null, ...Object.keys(PLATFORM_LABEL)].map((p) => {
          const on = (filters.platform || null) === p;
          return (
            <Link
              key={p || "all"}
              href={filterHref(path, filters, { platform: p })}
              scroll={false}
              aria-current={on ? "true" : undefined}
              className={clsx(
                "flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-medium whitespace-nowrap transition-colors",
                on ? "bg-forest text-soft" : "text-forest/60 hover:bg-forest/[0.05] hover:text-forest",
              )}
            >
              {p ? <PlatformGlyph platform={p} className={on ? "text-orange" : ""} /> : null}
              {p ? PLATFORM_LABEL[p] : "All platforms"}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

// Day stepper + metric tabs for "What drove {day}".
export function DayControls({ path, filters, metrics = ["views", "likes", "comments"] }) {
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const shift = (n) => new Date(new Date(`${filters.day}T12:00:00Z`).getTime() + n * 86_400_000).toISOString().slice(0, 10);
  const canNext = filters.day < yesterday;
  const btn = "grid size-8 place-items-center rounded-lg text-forest/60 ring-1 ring-forest/[0.08] transition-colors hover:text-forest hover:ring-forest/25";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1">
        <Link href={filterHref(path, filters, { day: shift(-1) })} scroll={false} className={btn} aria-label="Previous day">‹</Link>
        {canNext ? (
          <Link href={filterHref(path, filters, { day: shift(1) })} scroll={false} className={btn} aria-label="Next day">›</Link>
        ) : (
          <span className={clsx(btn, "pointer-events-none opacity-35")} aria-hidden="true">›</span>
        )}
      </div>
      <nav aria-label="Metric" className="inline-flex rounded-xl bg-forest/[0.05] p-1">
        {metrics.map((m) => (
          <Link
            key={m}
            href={filterHref(path, filters, { driver: m })}
            scroll={false}
            aria-current={filters.driver === m ? "true" : undefined}
            className={clsx("grid h-7 place-items-center rounded-lg px-2.5 text-[12.5px] font-medium capitalize", filters.driver === m ? "bg-white text-forest shadow-[0_1px_2px_rgb(0_47_31/0.08)]" : "text-forest/55 hover:text-forest")}
          >
            {m}
          </Link>
        ))}
      </nav>
    </div>
  );
}
