import { pageMeta } from "@/lib/seo";
import { ArrowRight, BadgeCheck, ClipboardCheck, Receipt, SearchCheck } from "lucide-react";
import PageHero from "@/components/PageHero";
import StatusPanel from "@/components/StatusPanel";
import Section from "@/components/Section";
import Reveal from "@/components/Reveal";
import Spot from "@/components/illustrations/Spot";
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
    art: "shield",
    body: "We agree the creator verification and know-your-customer (KYC) steps, and who can clear a partner to proceed.",
  },
  {
    id: "content",
    icon: ClipboardCheck,
    title: "Clear content before it goes live",
    art: "approval",
    body: "Guidelines, disclosures, usage rights and a named approver. Material changes go back for review.",
  },
  {
    id: "records",
    icon: Receipt,
    title: "Match payment to the agreement",
    art: "payout",
    body: "Each payment links the assignment, agreed fee, proof of delivery and approval, with tax records where required.",
  },
  {
    id: "reporting",
    icon: SearchCheck,
    title: "Make the reporting limits visible",
    art: "eye",
    body: "Views, clicks and sales answer different questions. We name each source and flag the gaps.",
  },
];

export default function CompliancePage() {
  return (
    <>
      <PageHero
        path="/compliance-and-trust"
        crumb="Compliance and Trust"
        title="A campaign record your team can [follow]"
        intro="Trace any piece of content from brief to approval, publication and payment."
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
        <div className="grid gap-5 md:grid-cols-2">
          {controls.map(({ id, art, title, body }, i) => (
            <Reveal key={id} delay={(i % 2) * 0.08} className="h-full">
              <div id={id} className="group grid h-full scroll-mt-32 items-center gap-2 rounded-3xl bg-white p-2 ring-1 ring-forest/[0.06] sm:grid-cols-[0.85fr_1.15fr]">
                <div className="rounded-[1.25rem] bg-soft px-5 py-6">
                  <Spot name={art} className="mx-auto max-w-[14rem] transition-transform duration-500 group-hover:-translate-y-1" />
                </div>
                <div className="px-4 py-4 sm:px-5">
                  <h2 className="display text-xl leading-7 text-forest md:text-2xl md:leading-8">{title}</h2>
                  <p className="mt-2 text-[15px] leading-relaxed font-medium text-muted">{body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <FinalCTA
        title="Bring your governance requirements into the [brief]"
        body="Need particular checks, records or sign-offs? Tell us before activation."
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
