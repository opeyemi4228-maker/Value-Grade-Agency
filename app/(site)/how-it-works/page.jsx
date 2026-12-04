import { pageMeta } from "@/lib/seo";
import PageHero from "@/components/PageHero";
import StatusPanel from "@/components/StatusPanel";
import Section from "@/components/Section";
import Reveal from "@/components/Reveal";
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
        intro="Every campaign starts with an agreement about the outcome, the work and the evidence. For an ongoing programme, the monthly review connects one round of activity to the next."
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
        <ol className="relative grid gap-5 before:absolute before:top-2 before:bottom-2 before:left-[23px] before:w-px before:bg-gradient-to-b before:from-orange before:via-forest/20 before:to-transparent md:before:left-1/2">
          {cycle.map((step, i) => {
            const Icon = step.icon;
            const right = i % 2 === 1;
            return (
              <Reveal as="li" key={step.title} className="relative grid gap-4 pl-16 md:grid-cols-2 md:gap-16 md:pl-0">
                <span className="absolute top-0 left-0 z-10 grid size-12 place-items-center rounded-2xl bg-forest text-orange shadow-[0_0_0_6px_var(--color-soft)] md:left-1/2 md:-translate-x-1/2">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className={right ? "md:col-start-2" : "md:text-right"}>
                  <div className={`max-w-lg rounded-card bg-white p-7 ${right ? "" : "md:ml-auto"}`}>
                    <p className="font-mono text-xs font-medium tracking-wider text-orange-deep">{String(i + 1).padStart(2, "0")} / {String(cycle.length).padStart(2, "0")}</p>
                    <h2 className="display mt-2 text-xl leading-7 text-forest md:text-2xl md:leading-8">
                      {step.title}
                    </h2>
                    <p className="mt-3 text-[15px] leading-relaxed font-medium text-forest/70">{step.body}</p>
                  </div>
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
