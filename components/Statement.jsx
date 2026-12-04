import clsx from "clsx";
import Reveal from "./Reveal";
import { highlight } from "./Headline";

// Editorial "heading + prose" section used across the inner pages: a numbered label and the
// heading on the left (sticky on desktop), the approved copy on the right in a larger reading size.
export default function Statement({ index, eyebrow, title, children, tone = "light", id, className }) {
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
        <div className="grid gap-8 border-t border-forest/10 pt-10 md:pt-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal className="lg:sticky lg:top-32 lg:self-start">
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
          <Reveal delay={0.08} className="text-lg leading-[1.7] font-medium text-forest/75 md:text-xl md:leading-[1.65] [&_p+p]:mt-5">
            {children}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
