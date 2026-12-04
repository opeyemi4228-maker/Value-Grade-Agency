"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import clsx from "clsx";
import { ArrowRight, BadgeCheck, Check, Clock3, FileSignature, PenLine, Send, Search, ShieldCheck } from "lucide-react";
import { solutionSteps } from "@/lib/content";

// Home "One process": Find → Agree → Execute → Measure (Website Handbook, Part 2, Page 1).
// Each step shows a small illustrative screen (labels only, no names or figures). Tabs auto-advance while in view.
const DURATION = 6500;
const card = "rounded-2xl bg-white text-forest shadow-[0_30px_60px_-30px_rgb(0_0_0/0.55)]";
const label = "text-[10px] font-bold tracking-wider text-forest/45 uppercase";

function Skeleton({ w }) {
  return <span className="block h-2 rounded-full bg-forest/10" style={{ width: w }} />;
}

function Status({ children, tone = "done" }) {
  return (
    <span
      className={clsx(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase",
        tone === "done" ? "bg-forest text-orange" : "bg-orange/15 text-orange-deep",
      )}
    >
      {tone === "done" && <Check className="size-3" strokeWidth={3.5} />}
      {children}
    </span>
  );
}

function FindScreen() {
  const checks = ["Audience fit", "Channel fit", "Content examples", "Identity check"];
  return (
    <div className={clsx(card, "overflow-hidden")}>
      <div className="flex items-center gap-2 border-b border-forest/8 px-5 py-4">
        <Search className="size-4 text-forest/40" />
        <span className="text-[13px] font-semibold text-forest/80">Partner shortlist</span>
      </div>
      <ul className="divide-y divide-forest/6">
        {[0, 1, 2].map((i) => (
          <li key={i} className="flex items-center gap-3 px-5 py-3.5">
            <span className={clsx("grid size-8 shrink-0 place-items-center rounded-full", ["bg-orange", "bg-forest", "bg-emerald"][i])}>
              <BadgeCheck className={clsx("size-4", i === 0 ? "text-ink" : "text-orange")} />
            </span>
            <span className="flex-1 space-y-1.5"><Skeleton w={["62%", "48%", "56%"][i]} /><Skeleton w="32%" /></span>
            <Status>Shortlisted</Status>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-2 gap-2 bg-forest/[0.03] px-5 py-4">
        {checks.map((c) => (
          <span key={c} className="flex items-center gap-1.5 text-[11.5px] font-semibold text-forest/70">
            <ShieldCheck className="size-3.5 text-forest" />{c}
          </span>
        ))}
      </div>
    </div>
  );
}

function AgreeScreen() {
  const terms = ["Deliverables", "Go-live dates", "Content approval", "Usage rights", "Payment terms"];
  return (
    <div className={clsx(card, "p-5 sm:p-6")}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className={label}>Campaign brief</p>
          <p className="mt-1 text-lg leading-7 font-semibold tracking-[-0.02em]">Agreed terms</p>
        </div>
        <FileSignature className="size-6 text-orange-deep" />
      </div>
      <dl className="mt-5 divide-y divide-forest/8 rounded-xl border border-forest/10">
        {terms.map((k) => (
          <div key={k} className="flex items-center justify-between gap-4 px-4 py-2.5 text-[12.5px]">
            <dt className="font-semibold text-forest/75">{k}</dt>
            <dd><Status>Agreed</Status></dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {["Brand", "Creator"].map((who) => (
          <div key={who} className="flex items-center gap-2 rounded-xl bg-forest/[0.04] px-3 py-2.5">
            <span className="grid size-5 place-items-center rounded-full bg-forest text-orange"><Check className="size-3" strokeWidth={3.5} /></span>
            <span className="text-[11.5px] font-bold">{who} signed</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExecuteScreen() {
  const flow = [
    [PenLine, "Draft submitted", "done"],
    [BadgeCheck, "Brand approved", "done"],
    [Send, "Published", "done"],
    [Clock3, "Evidence recorded", "next"],
  ];
  return (
    <div className={clsx(card, "p-5 sm:p-6")}>
      <div className="flex items-center justify-between">
        <p className={label}>Content tracker</p>
        <Status tone="next">In progress</Status>
      </div>
      <ol className="relative mt-5 space-y-4">
        <span className="absolute top-2 bottom-2 left-[15px] w-px bg-forest/12" aria-hidden="true" />
        {flow.map(([Icon, t, state]) => (
          <li key={t} className="relative flex items-center gap-3">
            <span className={clsx("relative grid size-8 place-items-center rounded-full", state === "done" ? "bg-forest text-orange" : "border border-dashed border-orange bg-white text-orange-deep")}>
              <Icon className="size-4" />
            </span>
            <span className="flex-1 text-[13px] font-bold">{t}</span>
            {state === "done" ? <Status>Done</Status> : <Status tone="next">Next</Status>}
          </li>
        ))}
      </ol>
      <div className="mt-5 rounded-xl bg-forest/[0.04] px-4 py-3 text-[11.5px] font-medium text-forest/65">
        One shared record of approved work and publication.
      </div>
    </div>
  );
}

function MeasureScreen() {
  const rows = ["Results against the objective", "Delivery verified", "Invoice reviewed"];
  return (
    <div className={clsx(card, "p-5 sm:p-6")}>
      <p className={label}>Performance review</p>
      <div className="mt-4 flex h-24 items-end gap-2 rounded-xl bg-cream p-3" aria-hidden="true">
        {[38, 52, 46, 64, 58, 76, 88].map((h, i) => (
          <span key={i} className={clsx("flex-1 rounded-md", i === 6 ? "bg-orange" : "bg-forest/80")} style={{ height: `${h}%` }} />
        ))}
      </div>
      <ul className="mt-4 divide-y divide-forest/8 rounded-xl border border-forest/10">
        {rows.map((r) => (
          <li key={r} className="flex items-center justify-between gap-3 px-4 py-2.5 text-[12.5px] font-semibold">
            {r}<Status>Done</Status>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex h-10 items-center justify-center gap-2 rounded-full bg-orange text-[13px] font-bold text-ink">
        Approve partner payouts <ArrowRight className="size-4" />
      </div>
    </div>
  );
}

const screens = { find: FindScreen, agree: AgreeScreen, execute: ExecuteScreen, measure: MeasureScreen };

// Horizontal numbered tabs with a progress underline, above one large panel: copy on the left,
// the step's product screen on a dark-green panel on the right.
export default function SolutionSteps() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-20% 0px" });
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (reduce || !inView) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % solutionSteps.length), DURATION);
    return () => clearTimeout(id);
  }, [active, run, inView, reduce]);

  const step = solutionSteps[active];
  const next = (active + 1) % solutionSteps.length;
  const Screen = screens[step.key];
  const StepIcon = step.icon;

  return (
    <div ref={ref} className="mx-auto mt-12 max-w-6xl lg:mt-16">
      <div role="tablist" aria-label="Find, Agree, Execute, Measure" className="grid grid-cols-4 gap-2 sm:gap-5">
        {solutionSteps.map(({ key, title }, i) => {
          const on = i === active;
          return (
            <button
              key={key}
              role="tab"
              id={`solution-tab-${key}`}
              aria-selected={on}
              aria-controls="solution-panel"
              onClick={() => { setActive(i); setRun((r) => r + 1); }}
              className="group text-left"
            >
              <span className={clsx("flex items-baseline gap-2 text-[13px] font-bold transition-colors sm:text-base", on ? "text-forest" : "text-forest/40 group-hover:text-forest/70")}>
                <span className={clsx("font-mono text-[11px]", on ? "text-orange-deep" : "")}>0{i + 1}</span>
                {title}
              </span>
              <span className="mt-3 block h-[3px] overflow-hidden rounded-full bg-forest/10">
                {on && (
                  <motion.span
                    key={`${active}-${run}-${inView}`}
                    className="block h-full rounded-full bg-orange"
                    initial={{ width: reduce ? "100%" : "0%" }}
                    animate={{ width: reduce || inView ? "100%" : "0%" }}
                    transition={{ duration: reduce || !inView ? 0 : DURATION / 1000, ease: "linear" }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div id="solution-panel" role="tabpanel" aria-labelledby={`solution-tab-${step.key}`} className="mt-8 grid overflow-hidden rounded-panel bg-white p-3 shadow-[0_30px_80px_-50px_rgb(0_47_31/0.45)] sm:p-4 lg:grid-cols-[0.82fr_1.18fr]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-center p-4 sm:p-8"
          >
            <span className="grid size-12 place-items-center rounded-2xl bg-forest text-orange">
              <StepIcon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="display mt-5 text-2xl leading-8 text-forest md:text-3xl md:leading-10">{step.title}</h3>
            <p className="mt-4 max-w-md text-[17px] leading-relaxed font-medium text-forest/70">{step.body}</p>
            <div className="mt-8 flex items-center gap-4 border-t border-forest/8 pt-6">
              <span className="font-mono text-xs font-medium text-forest/45">
                Step <span className="text-orange-deep">0{active + 1}</span> of 0{solutionSteps.length}
              </span>
              <button
                type="button"
                onClick={() => { setActive(next); setRun((r) => r + 1); }}
                className="group ml-auto inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-[13px] font-semibold text-soft transition-colors hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
              >
                {active === solutionSteps.length - 1 ? "Start again" : `Next: ${solutionSteps[next].title}`}
                <ArrowRight className="size-4 text-orange transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald to-ink p-5 sm:p-10">
          <div className="grid-lines pointer-events-none absolute inset-0 fade-mask" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-24 -bottom-24 size-80 rounded-full bg-orange/25 blur-3xl" aria-hidden="true" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step.key}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
              aria-hidden="true"
            >
              <Screen />
            </motion.div>
          </AnimatePresence>
          <p className="relative mt-4 text-right text-[10.5px] text-soft/40">Illustration</p>
        </div>
      </div>
    </div>
  );
}
