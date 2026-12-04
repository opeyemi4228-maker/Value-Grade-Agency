import { pageMeta } from "@/lib/seo";
import { ClipboardCheck, Lightbulb, Presentation } from "lucide-react";
import PageHero from "@/components/PageHero";
import StatusPanel from "@/components/StatusPanel";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import IconCards from "@/components/IconCards";
import Statement from "@/components/Statement";
import Button from "@/components/Button";
import FinalCTA from "@/components/FinalCTA";
import { links } from "@/lib/site";

// Copy: Website Handbook, Part 2, Page 4 · For Agencies.
export const metadata = pageMeta({
  title: "Creator Campaign Support for Agencies | Value Grade Agency",
  absoluteTitle: true,
  description:
    "Extend your account team with creator sourcing, briefing, delivery coordination and reporting shaped around your client's approval process.",
  path: "/for-agencies",
});

const stages = [
  {
    icon: Lightbulb,
    title: "At the pitch stage.",
    art: "search",
    body: "Shape the partner mix, scope and what you can credibly measure.",
  },
  {
    icon: ClipboardCheck,
    title: "After the brief is approved.",
    art: "match",
    body: "We coordinate the shortlist, assignments, submissions and revisions.",
  },
  {
    icon: Presentation,
    title: "At reporting time.",
    art: "chart",
    body: "Evidence and performance data, organised against the brief.",
  },
];

export default function ForAgenciesPage() {
  return (
    <>
      <PageHero
        path="/for-agencies"
        crumb="For Agencies"
        title="Bring us the creator brief. Keep the client relationship [clear]."
        intro="You keep the client and the deadline. We handle creator sourcing, briefing, coordination and reporting."
        ctas={
          <>
            <Button href={links.agencyBrief} variant="primary" size="lg" arrow>Discuss an Agency Brief</Button>
            <Button href={links.booking} variant="ghostDark" size="lg">Book a Strategy Call</Button>
          </>
        }
        aside={
          <StatusPanel
            title="What your account lead receives"
            meta="Example"
            rows={[
              ["Shortlist with rationale", "Shared"],
              ["Delivery schedule and approval owners", "Agreed"],
              ["Published work and outstanding items", "Recorded"],
              ["Reporting summary for your review", "Drafting", "orange"],
            ]}
            footer="Illustration"
          />
        }
      />

      <Section>
        <SectionHeader eyebrow="Where we fit in" title="Decide where you need [us]" />
        <IconCards items={stages} className="mt-12 lg:mt-16" />
      </Section>

      <Statement index="01" eyebrow="The handover" title="Agree the handover before work [starts]" art="layers">
        <p>
          You own client communication and final approval. Together we agree who briefs creators, who gathers feedback and which changes go back to the client.
        </p>
      </Statement>

      <Statement index="02" eyebrow="Deliverables" title="What your account lead [receives]" className="pt-0 md:pt-0">
        <ul className="grid gap-3">
          {[
            "A shortlist with the rationale for each recommendation.",
            "A delivery schedule with an owner for each approval.",
            "A record of published work and outstanding items.",
            "A reporting summary your team can review before it reaches the client.",
          ].map((item, i) => (
            <li key={item} className="flex items-start gap-4 rounded-2xl bg-white p-5 text-[17px] leading-relaxed text-forest md:text-lg">
              <span className="font-mono text-sm font-medium text-orange-deep">0{i + 1}</span>
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-base text-forest/65 md:text-lg">We agree which of these belong in your engagement at briefing.</p>
      </Statement>

      <FinalCTA
        title="Have a client brief to [discuss]?"
        body="Tell us the stage of the campaign, the channels involved and where your team needs support. A short summary is enough for the first enquiry."
        actions={
          <>
            <Button href={links.agencyBrief} variant="primaryOnDark" size="lg" arrow>Discuss an Agency Brief</Button>
            <Button href={links.booking} variant="ghostLight" size="lg">Book a Strategy Call</Button>
          </>
        }
      />
    </>
  );
}
