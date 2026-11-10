"use client";

// One panel for campaign performance: metric tabs (each with its period total and change),
// daily change vs running total, chart vs table, and CSV export of what's on screen.
// A metric Grade can't report shows "—" and says so, rather than a misleading zero.
import { useMemo, useState } from "react";
import clsx from "clsx";
import { Activity, ArrowDownRight, ArrowUpRight, Bookmark, Download, Eye, Heart, MessageCircle, Share2 } from "lucide-react";
import { AreaChart } from "./charts";

const META = {
  views: { label: "Views", icon: Eye },
  likes: { label: "Likes", icon: Heart },
  comments: { label: "Comments", icon: MessageCircle },
  shares: { label: "Shares", icon: Share2 },
  bookmarks: { label: "Bookmarks", icon: Bookmark },
  engagements: { label: "Engagement", icon: Activity },
};

const compact = (n) => new Intl.NumberFormat("en", { notation: n >= 10_000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n);
const longDate = (iso) => new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(new Date(`${iso}T00:00:00`));

function Segmented({ value, onChange, options, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-xl bg-forest/[0.05] p-1">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={clsx(
            "h-8 rounded-lg px-3 text-[12.5px] font-medium whitespace-nowrap transition-colors",
            value === v ? "bg-white text-forest shadow-[0_1px_2px_rgb(0_47_31/0.08)]" : "text-forest/55 hover:text-forest",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function ChangeText({ value }) {
  if (value == null) return <span className="text-[12px] font-medium text-forest/40">No earlier period</span>;
  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={clsx("inline-flex items-center gap-0.5 text-[12px] font-semibold tabular-nums", up ? "text-emerald-700" : "text-red-700")}>
      <Icon className="size-3.5" aria-hidden="true" />
      <span className="sr-only">{up ? "Up" : "Down"} </span>
      {Math.abs(value * 100).toFixed(1)}%
    </span>
  );
}

export default function PerformancePanel({ metrics, days, title = "Performance", subtitle, csvName = "vga-performance", scopeNote }) {
  const keys = Object.keys(META);
  const firstReported = keys.find((k) => metrics[k]) || "views";
  const [metric, setMetric] = useState(firstReported);
  const [mode, setMode] = useState("delta");
  const [view, setView] = useState("chart");

  const data = metrics[metric];
  const points = useMemo(() => {
    if (!data) return [];
    if (mode === "delta") return data.series;
    let run = 0;
    return data.series.map((p) => ({ date: p.date, value: (run += p.value) }));
  }, [data, mode]);

  // The earlier period, in the same mode, for the dashed comparison line.
  const compare = useMemo(() => {
    if (!data?.previous) return null;
    if (mode === "delta") return data.previous;
    let run = 0;
    return data.previous.map((p) => ({ date: p.date, value: (run += p.value) }));
  }, [data, mode]);

  const label = `${META[metric].label}, ${mode === "delta" ? "daily change" : "running total"}, last ${days} days`;

  const exportCsv = () => {
    const rows = [["date", `${metric}_${mode === "delta" ? "daily" : "running_total"}`], ...points.map((p) => [p.date, p.value])];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${csvName}-${metric}-${days}d.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-forest/[0.06]" aria-label={title}>
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4 pb-4">
        <div>
          <h2 className="text-[15px] leading-6 font-semibold tracking-[-0.01em] text-forest">{title}</h2>
          <p className="text-[12.5px] font-medium text-muted">{subtitle || `Last ${days} days, compared with the ${days} days before`}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented label="Values" value={mode} onChange={setMode} options={[["delta", "Daily change"], ["total", "Running total"]]} />
          <Segmented label="Display" value={view} onChange={setView} options={[["chart", "Chart"], ["table", "Table"]]} />
          <button
            type="button"
            onClick={exportCsv}
            disabled={!data}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-[12.5px] font-medium text-forest/70 ring-1 ring-forest/12 transition-colors hover:text-forest hover:ring-forest/30 disabled:opacity-40"
          >
            <Download className="size-3.5" aria-hidden="true" /> Export CSV
          </button>
        </div>
      </div>

      {/* Metric tabs */}
      {/* 1px gaps over a tinted background draw the dividers at any column count. */}
      <div role="tablist" aria-label="Metric" className="grid grid-cols-2 gap-px border-y border-forest/[0.06] bg-forest/[0.06] sm:grid-cols-3 xl:grid-cols-6">
        {keys.map((k) => {
          const m = metrics[k];
          const { label: name, icon: Icon } = META[k];
          const on = metric === k;
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="performance-body"
              onClick={() => setMetric(k)}
              className={clsx(
                "relative px-5 py-4 text-left transition-colors",
                on ? "bg-[#FAFAF8]" : "bg-white hover:bg-[#FCFCFA]",
              )}
            >
              {on && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-forest" aria-hidden="true" />}
              <span className={clsx("flex items-center gap-1.5 text-[12.5px] font-medium", on ? "text-forest" : "text-muted")}>
                <Icon className={clsx("size-3.5", on ? "text-orange" : "")} aria-hidden="true" /> {name}
              </span>
              {m ? (
                <>
                  <span className="mt-1.5 block text-xl font-semibold tracking-[-0.02em] text-forest tabular-nums">{compact(m.total)}</span>
                  <span className="mt-0.5 block"><ChangeText value={m.change} /></span>
                </>
              ) : (
                <>
                  <span className="mt-1.5 block text-xl font-semibold text-forest/25" aria-hidden="true">—</span>
                  <span className="mt-0.5 block text-[12px] font-medium text-forest/40">Not reported yet</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {scopeNote && <p className="px-5 pt-3 text-[12px] font-medium text-forest/45">{scopeNote}</p>}
      <div id="performance-body" role="tabpanel" className="px-5 pt-5 pb-5">
        {!data ? (
          <div className="flex flex-col items-center py-14 text-center">
            <span className="grid size-11 place-items-center rounded-xl border border-dashed border-forest/20 text-forest/40" aria-hidden="true">—</span>
            <p className="mt-3 text-[14px] font-semibold text-forest">Not reported for this range</p>
            <p className="mt-0.5 max-w-sm text-[13px] font-medium text-muted">Grade hasn&apos;t returned {META[metric].label.toLowerCase()} for these campaigns yet. Tracking usually starts within a day of the first post.</p>
          </div>
        ) : view === "chart" ? (
          <AreaChart points={points} compare={compare} label={label} />
        ) : (
          <div className="max-h-[260px] overflow-y-auto rounded-xl ring-1 ring-forest/[0.06]">
            <table className="w-full text-left text-[13px]">
              <caption className="sr-only">{label}</caption>
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-forest/[0.06] text-[12px] font-medium text-muted">
                  <th scope="col" className="px-4 py-2 font-medium">Date</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">{META[metric].label}{mode === "total" ? " (running)" : ""}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/[0.05]">
                {[...points].reverse().map((p) => (
                  <tr key={p.date}>
                    <td className="px-4 py-2 text-forest/70">{longDate(p.date)}</td>
                    <td className="px-4 py-2 text-right font-semibold text-forest tabular-nums">{p.value.toLocaleString("en")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
