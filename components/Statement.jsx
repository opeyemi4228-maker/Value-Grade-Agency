import clsx from "clsx";
import Reveal from "./Reveal";
import Spot from "./illustrations/Spot";
import { highlight } from "./Headline";

// Editorial "heading + short copy" section used across the inner pages: a numbered label and the
// heading on the left (sticky on desktop), the copy on the right. `art` adds a spot illustration
// panel beside the copy so the section reads at a glance.
export default function Statement({ index, eyebrow, title, art, children, tone = "light", id, className }) {
  return (
    <section
      id={id}
      className={clsx(
        "relative scroll-mt-28 py-16 md:py-24",
        tone === "cream" && "bg-cream",
        tone === "white" && "bg-white",
        className,
      )}
    >
      <div className="gutter">
        <div className="grid items-center gap-8 border-t border-forest/10 pt-10 md:pt-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <Reveal>
              {(index || eyebrow) && (
                <p className="flex items-center gap-3 text-[13px] font-bold tracking-wider text-orange-deep uppercase">
                  {index && <span className="font-mono text-forest/40">{index}</span>}
                  {index && eyebrow && <span className="h-px w-6 bg-orange" aria-hidden="true" />}
                  {eyebrow}
                </p>
              )}
              <h2 className="display mt-5 text-2xl leading-8 text-balance text-forest md:text-3xl md:leading-10 lg:text-[2.4rem] lg:leading-[1.15]">
                {highlight(title, "line")}
              </h2>
            </Reveal>
            <Reveal delay={0.08} className="mt-6 max-w-xl text-lg leading-[1.65] font-medium text-forest/70 [&_p+p]:mt-4">
              {children}
            </Reveal>
          </div>
          {art && (
            <Reveal delay={0.12}>
              <div className="relative overflow-hidden rounded-panel bg-white p-8 ring-1 ring-forest/[0.06] sm:p-12">
                <div className="grid-lines-dark fade-mask pointer-events-none absolute inset-0" aria-hidden="true" />
                <Spot name={art} className="relative mx-auto max-w-[26rem]" />
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
