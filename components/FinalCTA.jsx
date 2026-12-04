import Button from "./Button";
import Reveal from "./Reveal";
import Eyebrow from "./Eyebrow";
import { highlight } from "./Headline";
import { links } from "@/lib/site";

// Closing band. Defaults are the homepage's closing copy (Website Handbook, Part 2).
export default function FinalCTA({
  eyebrow,
  title = "What should your next campaign [deliver]?",
  body = "Bring us the audience you want to reach and the action you want them to take. We'll help you work out which partners, evidence and payment arrangements belong in the brief.",
  actions,
  id,
}) {
  return (
    <section id={id} className="relative overflow-hidden gutter bg-forest py-20 text-center text-soft md:py-28">
      <div className="grid-lines-orange corner-mask pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="halftone pointer-events-none absolute inset-x-0 bottom-0 h-2/3 opacity-40 [mask-image:radial-gradient(ellipse_at_bottom,black_10%,transparent_70%)]" aria-hidden="true" />
      <Reveal className="relative mx-auto max-w-3xl">
        {eyebrow && <Eyebrow tone="dark" align="center" className="mb-4">{eyebrow}</Eyebrow>}
        <h2 className="display text-3xl leading-9 font-bold md:text-4xl md:leading-[44px] lg:text-5xl lg:leading-[56px]">{highlight(title)}</h2>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-7 font-medium tracking-[-0.02em] text-soft/70 md:text-xl md:leading-8">{body}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {actions ?? (
            <>
              <Button href={links.booking} variant="primaryOnDark" size="lg" arrow>Book a Strategy Call</Button>
              <Button href={links.proposal} variant="ghostLight" size="lg">Request a Proposal</Button>
            </>
          )}
        </div>
      </Reveal>
    </section>
  );
}
