import clsx from "clsx";
import { MARK_VIEWBOX, markShapes } from "./BrandMark";

// The VGA mark, animated as a gauge taking a reading:
// the V (a check) rises, the G ring draws, the gauge ticks light up in sequence, the needle
// sweeps from rest to its reading with a slight overshoot, and the A rises with its orange
// triangle. With `loop`, the needle keeps gently "reading" while content loads.
// Pure SVG + CSS (keyframes in globals.css), so it renders on the server with no JS.
// prefers-reduced-motion shows the finished mark, still.
export default function LoadingMark({ tone = "light", loop = true, className }) {
  const ink = tone === "light" ? "#F4F4F2" : "#002F1F";
  const [v, ring, arc, needle, pivot, a, tri] = markShapes(ink);
  const maskId = `vga-arc-mask-${tone}`;
  return (
    <svg viewBox={MARK_VIEWBOX} className={clsx("vga-mark overflow-visible", loop && "vga-mark--loop", className)} aria-hidden="true">
      <defs>
        {/* The tick arc is already dashed, so it's revealed through a mask drawn along the same path. */}
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-10" y="-10" width="150" height="80">
          <path d={arc.d} className="vga-arc-reveal" fill="none" stroke="#fff" strokeWidth="9" pathLength="1" />
        </mask>
      </defs>
      <path {...v} className="vga-v" />
      <path {...ring} className="vga-ring" pathLength="1" />
      <path {...arc} mask={`url(#${maskId})`} />
      <g className="vga-needle">
        <path {...needle} />
        <path {...pivot} />
      </g>
      <path {...a} className="vga-a" />
      <path {...tri} className="vga-tri" />
    </svg>
  );
}

// Full-screen brand loader: deep forest, white mark, letter-spaced wordmark, a running line.
export function LoadingScreen({ label = "Loading" }) {
  return (
    <div className="fixed inset-0 z-[200] grid place-items-center overflow-hidden bg-forest text-soft" role="status" aria-live="polite">
      <div className="grid-lines-orange corner-mask pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald/70 blur-[120px]" aria-hidden="true" />
      <div className="relative flex flex-col items-center">
        <LoadingMark tone="light" className="h-16 w-auto sm:h-20" />
        <p className="vga-wordmark mt-6 text-[13px] font-bold tracking-[0.32em] text-soft">
          VALUE GRADE <span className="text-orange">AGENCY</span>
        </p>
        <span className="vga-loadbar mt-5 block h-0.5 w-40 overflow-hidden rounded-full bg-soft/10" aria-hidden="true">
          <span className="block h-full w-1/3 rounded-full bg-orange" />
        </span>
        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
}

// In-page loader for the portal: the dark mark on the page background, centred in the content area.
export function LoadingInline({ label = "Loading" }) {
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center">
        <LoadingMark tone="dark" className="h-12 w-auto" />
        <span className="vga-loadbar mt-5 block h-0.5 w-28 overflow-hidden rounded-full bg-forest/10" aria-hidden="true">
          <span className="block h-full w-1/3 rounded-full bg-orange" />
        </span>
        <p className="mt-3 text-[13px] font-medium text-muted">{label}</p>
      </div>
    </div>
  );
}
