import { pageMeta } from "@/lib/seo";
import { ArrowRight, BadgeCheck, ClipboardCheck, Receipt, SearchCheck } from "lucide-react";
import PageHero from "@/components/PageHero";
import StatusPanel from "@/components/StatusPanel";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import Reveal from "@/components/Reveal";
import Button from "@/components/Button";
import FinalCTA from "@/components/FinalCTA";
import { links } from "@/lib/site";

// Copy: Website Handbook, Part 2, Page 7 · Compliance and Trust.
export const metadata = pageMeta({
  title: "Creator Verification and Campaign Governance | Value Grade Agency",
  absoluteTitle: true,
  description:
    "See how creator checks, content sign-off, payout records and reporting help your team review campaign activity and account for marketing spend.",
  path: "/compliance-and-trust",
});

const trail = ["Original brief", "Approval", "Publication", "Payment"];

const controls = [
  {
    id: "kyc",
    icon: BadgeCheck,
    title: "Know who is taking part",
    body: "We agree the creator verification and know-your-customer (KYC) steps relevant to the engagement. The team identifies what must be checked and who can clear a partner to proceed. Where further checks apply, they form part of the onboarding plan.",
  },
  {
    id: "content",
    icon: ClipboardCheck,
    title: "Clear content before it goes live",
    body: "The brief sets out brand guidelines, required disclosures, usage permissions and the named approver. A material change to a claim, format or placement goes back for review. Creators know which version they may publish.",
  },
  {
    id: "records",
    icon: Receipt,
    title: "Match payment to the agreement",
    body: "The payment file brings together the partner's assignment, agreed fee, evidence of delivery and approval status. Where tax documentation is required, we help coordinate the records identified for that engagement.",
  },
  {
    id: "reporting",
    icon: SearchCheck,
    title: "Make the reporting limits visible",
    body: "Platform views, link clicks and confirmed transactions answer different questions. We identify the source of each measure and flag missing records or attribution limits so reviewers can assess the result on its merits.",
  },
];

export default function CompliancePage() {
  return (
    <>
      <PageHero
        path="/compliance-and-trust"
        crumb="Compliance and Trust"
        title="A campaign record your team can [follow]"
        intro="At review time, your team should be able to trace a piece of content from the original brief to approval, publication and payment. Value Grade Agency helps put that record together as the work happens."
        ctas={
          <>
            <Button href={links.campaignRequirements} variant="primary" size="lg" arrow>Discuss Campaign Requirements</Button>
            <Button href="/how-it-works" variant="ghostDark" size="lg">See How It Works</Button>
          </>
        }
        aside={
          <StatusPanel
            title="Partner record"
            meta="Example"
            rows={[
              ["Verification steps agreed", "Agreed"],
              ["Content cleared by named approver", "Cleared"],
              ["Evidence of delivery", "On file"],
              ["Payment approval", "Pending", "orange"],
            ]}
            footer="Illustration"
          />
        }
      />

      <Section tone="cream">
        <Reveal>
          <ol className="grid gap-3 md:grid-cols-4" aria-label="From brief to payment">
            {trail.map((t, i) => (
              <li key={t} className="relative flex items-center gap-3 rounded-card bg-forest p-5 last:bg-orange md:min-h-32 md:flex-col md:items-start md:justify-between [&:last-child>span]:text-ink">
                <span className="font-mono text-2xl font-medium text-orange">0{i + 1}</span>
                <span className="text-sm font-bold text-soft">{t}</span>
                {i < trail.length - 1 && (
                  <ArrowRight className="absolute top-1/2 -right-3 z-10 hidden size-5 -translate-y-1/2 rounded-full bg-ink p-0.5 text-orange md:block" aria-hidden="true" />
                )}
              </li>
            ))}
          </ol>
        </Reveal>
      </Section>

      <Section>
        <div className="grid gap-x-16 gap-y-14 md:grid-cols-2">
          {controls.map(({ id, icon: Icon, title, body }, i) => (
            <Reveal key={id} delay={(i % 2) * 0.08}>
              <div id={id} className="scroll-mt-32">
                <span className="grid size-12 place-items-center rounded-2xl bg-forest text-orange">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <SectionHeader size="sm" title={title} className="mt-6" />
                <p className="mt-4 text-[17px] leading-relaxed font-medium text-forest/75">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <FinalCTA
        title="Bring your governance requirements into the [brief]"
        body="If your procurement, legal or compliance team needs particular checks, records or sign-offs, tell us before activation. We can establish who owns each decision and what documentation will be available for review."
        actions={
          <>
            <Button href={links.campaignRequirements} variant="primaryOnDark" size="lg" arrow>Discuss Campaign Requirements</Button>
            <Button href="/how-it-works" variant="ghostLight" size="lg">See How It Works</Button>
          </>
        }
      />
    </>
  );
}
