"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import clsx from "clsx";
import { BadgeCheck, Check, Eye, LineChart, ShieldCheck, TrendingUp, Wallet } from "lucide-react";
import { LogoMark } from "../Logo";

// Homepage illustration (Website Handbook, Part 4 §8): what a campaign record contains.
// Labels only: no totals, client names, testimonials or partner logos without approval.
const ease = [0.22, 1, 0.36, 1];
const STEP_MS = 1500;
const HOLD_STEPS = 2; // pause on the completed record before it starts again

const labels = [
  { icon: BadgeCheck, label: "Creator verification" },
  { icon: Eye, label: "Campaign reach" },
  { icon: Wallet, label: "Approved payouts" },
  { icon: TrendingUp, label: "Conversion tracking" },
  { icon: ShieldCheck, label: "Compliance review" },
  { icon: LineChart, label: "Return on investment" },
];

function Gauge({ className }) {
  // Concentric arcs and ticks echoing the speedometer in the VGA mark.
  const ticks = Array.from({ length: 25 }, (_, i) => (Math.PI * i) / 24);
  return (
    <svg viewBox="0 0 400 210" fill="none" className={className} aria-hidden="true">
      {[196, 160, 124, 88].map((r) => (
        <path key={r} d={`M ${200 - r} 210 A ${r} ${r} 0 0 1 ${200 + r} 210`} stroke="currentColor" strokeWidth="1" />
      ))}
      {ticks.map((a, i) => (
        <line
          key={i}
          x1={(200 - Math.cos(a) * 180).toFixed(2)}
          y1={(210 - Math.sin(a) * 180).toFixed(2)}
          x2={(200 - Math.cos(a) * 196).toFixed(2)}
          y2={(210 - Math.sin(a) * 196).toFixed(2)}
          stroke="currentColor"
          strokeWidth={i % 4 ? 1 : 2.5}
        />
      ))}
    </svg>
  );
}

export default function HeroConsole() {
  const reduce = useReducedMotion();
  // 0…5 = the entry being recorded; 6+ = the whole record complete.
  const [step, setStep] = useState(0);

  // Rendering depends only on `step`, never on `reduce` directly, so the server HTML and the first
  // client render always match (reduced motion is only known in the browser).
  useEffect(() => {
    if (reduce) {
      setStep(labels.length);
      return;
    }
    const id = setInterval(() => setStep((s) => (s + 1) % (labels.length + HOLD_STEPS)), STEP_MS);
    return () => clearInterval(id);
  }, [reduce]);

  const current = step;
  const progress = Math.min(current, labels.length) / labels.length;

  return (
    <div
      role="img"
      aria-label="Example campaign record showing creator checks, reach, payout approvals, conversions, compliance review and return on investment."
      className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald via-forest to-ink px-5 pt-8 pb-10 sm:px-10 sm:pt-12 sm:pb-14"
    >
      {/* Stage */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="grid-lines-orange absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_100%,black,transparent_75%)]" />
        <Gauge className="absolute -bottom-2 left-1/2 w-[135%] max-w-none -translate-x-1/2 text-orange/30" />
        <div className="absolute -bottom-32 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-orange/30 blur-[90px]" />
        <div className="absolute -top-24 -left-16 size-72 rounded-full bg-emerald/60 blur-3xl" />
      </div>

      <div aria-hidden="true" className="relative mx-auto max-w-[27rem]">
        {/* Stacked sheets behind the record, for depth. */}
        <div className="absolute inset-x-6 -top-3 bottom-6 rotate-[-3deg] rounded-3xl bg-soft/15 ring-1 ring-soft/10" />
        <div className="absolute inset-x-3 -top-1.5 bottom-3 rotate-[2deg] rounded-3xl bg-soft/25 ring-1 ring-soft/10" />

        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 24, rotate: reduce ? 0 : -1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: reduce ? 0.01 : 0.9, delay: reduce ? 0 : 0.25, ease }}
          className="relative rounded-3xl bg-white p-5 text-forest shadow-[0_40px_80px_-30px_rgb(0_0_0/0.65)] sm:p-6"
        >
          {/* Header */}
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft ring-1 ring-forest/[0.06]">
              <LogoMark className="w-7" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] leading-tight font-bold tracking-[-0.02em]">Campaign record</p>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-forest/[0.07]">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-forest to-orange"
                  initial={false}
                  animate={{ width: `${progress * 100}%` }}
                  transition={{ duration: reduce ? 0 : 0.6, ease }}
                />
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-orange px-2.5 py-1 text-[10px] font-bold tracking-wider text-ink uppercase">Example</span>
          </div>

          {/* Timeline of record entries */}
          <ol className="relative mt-5">
            <span className="absolute top-5 bottom-5 left-[19px] w-px bg-forest/10" />
            <motion.span
              className="absolute top-5 left-[19px] w-px origin-top bg-orange"
              initial={false}
              animate={{ height: `calc((100% - 2.5rem) * ${Math.min(current, labels.length - 1) / (labels.length - 1)})` }}
              transition={{ duration: reduce ? 0 : 0.6, ease }}
            />
            {labels.map(({ icon: Icon, label }, i) => {
              const done = i < current;
              const active = i === current;
              return (
                <motion.li
                  key={label}
                  initial={{ opacity: 0, x: reduce ? 0 : 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: reduce ? 0.01 : 0.5, delay: reduce ? 0 : 0.5 + i * 0.07, ease }}
                  className="relative flex items-center gap-3 py-1"
                >
                  <span
                    className={clsx(
                      "relative z-10 grid size-10 shrink-0 place-items-center rounded-xl transition-colors duration-500",
                      active ? "bg-orange text-ink" : done ? "bg-forest text-orange" : "bg-soft text-forest/40 ring-1 ring-forest/[0.08]",
                    )}
                  >
                    {active && <span className="absolute inset-0 animate-ping rounded-xl bg-orange/40 motion-reduce:hidden" />}
                    <Icon className="relative size-[18px]" />
                  </span>
                  <span
                    className={clsx(
                      "flex min-w-0 flex-1 items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 transition-colors duration-500",
                      active ? "bg-forest text-soft" : done ? "bg-cream" : "bg-transparent",
                    )}
                  >
                    <span className={clsx("truncate text-[13.5px] font-semibold transition-colors duration-500", !done && !active && "text-forest/45")}>{label}</span>
                    <span
                      className={clsx(
                        "grid size-5 shrink-0 place-items-center rounded-full transition-all duration-500",
                        done ? "scale-100 bg-forest text-orange opacity-100" : active ? "scale-100 border-2 border-orange/70 opacity-100" : "scale-75 border-2 border-forest/10 opacity-100",
                      )}
                    >
                      {done && <Check className="size-3" strokeWidth={3.5} />}
                    </span>
                  </span>
                </motion.li>
              );
            })}
          </ol>
        </motion.div>
      </div>
    </div>
  );
}
