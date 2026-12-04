import { pageMeta } from "@/lib/seo";
import PageHero from "@/components/PageHero";
import StatusPanel from "@/components/StatusPanel";
import Section from "@/components/Section";
import Reveal from "@/components/Reveal";
import Spot from "@/components/illustrations/Spot";
import { Plus } from "lucide-react";
import Button from "@/components/Button";
import { cycle } from "@/lib/content";
import { links } from "@/lib/site";

// Copy: Website Handbook, Part 2, Page 6 · How It Works.
export const metadata = pageMeta({
  title: "How Creator Campaigns Work | Value Grade Agency",
  absoluteTitle: true,
  description:
    "Follow a Value Grade Agency campaign from the brand brief and creator matching through analytics checks, payment approval and performance review.",
  path: "/how-it-works",
});

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        path="/how-it-works"
        crumb="How It Works"
        title="From the first brief to the next campaign [decision]"
        intro="Eight steps. One shared record. Each review shapes the next round."
        aside={
          <StatusPanel
            title="Campaign cycle"
            meta="Example"
            rows={[
              ["1 · Brand brief", "Done"],
              ["2 · Creator matching", "Done"],
              ["3 · Campaign execution", "Done"],
              ["4 · Analytics verification", "In progress", "orange"],
              ["5 · Invoice and approval", "Next", "muted"],
            ]}
            footer="Illustration"
          />
        }
      />

      <Section>
        <ol className="mx-auto grid max-w-6xl gap-5">
          {cycle.map((step, i) => {
            const flip = i % 2 === 1;
            return (
              <Reveal as="li" key={step.title} className="group grid items-center gap-2 rounded-3xl bg-white p-2 ring-1 ring-forest/[0.06] md:grid-cols-2">
                <div className={`relative overflow-hidden rounded-[1.25rem] bg-soft px-8 py-8 sm:px-14 ${flip ? "md:order-2" : ""}`}>
                  <div className="grid-lines-dark fade-mask pointer-events-none absolute inset-0" aria-hidden="true" />
                  <Spot name={step.art} className="relative mx-auto max-w-[20rem] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-[1.02]" />
                </div>
                <div className="px-5 py-6 sm:px-10">
                  <p className="flex items-center gap-3 font-mono text-xs font-medium tracking-wider text-orange-deep">
                    <span className="grid size-9 place-items-center rounded-xl bg-forest text-sm text-orange">{String(i + 1).padStart(2, "0")}</span>
                    of {String(cycle.length).padStart(2, "0")}
                  </p>
                  <h2 className="display mt-5 text-2xl leading-8 text-forest md:text-3xl md:leading-10">{step.title}</h2>
                  <p className="mt-3 text-lg leading-relaxed font-medium text-muted">{step.short}</p>
                  <details className="group/d mt-5 border-t border-forest/10 pt-4">
                    <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-forest marker:hidden [&::-webkit-details-marker]:hidden">
                      <Plus className="size-4 text-orange-deep transition-transform group-open/d:rotate-45" aria-hidden="true" />
                      More detail
                    </summary>
                    <p className="mt-3 text-[15px] leading-relaxed font-medium text-forest/70">{step.body}</p>
                  </details>
                </div>
              </Reveal>
            );
          })}
        </ol>

        <Reveal className="mt-16 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href={links.booking} variant="primary" size="lg" arrow>Book a Strategy Call</Button>
          <Button href={links.proposal} variant="ghostDark" size="lg">Request a Proposal</Button>
        </Reveal>
      </Section>
    </>
  );
}
