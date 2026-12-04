import { pageMeta } from "@/lib/seo";
import { ClipboardList, FileCheck2, LineChart, Megaphone, Receipt, UserPlus, Users } from "lucide-react";
import PageHero from "@/components/PageHero";
import StatusPanel from "@/components/StatusPanel";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import IconCards from "@/components/IconCards";
import Statement from "@/components/Statement";
import Button from "@/components/Button";
import FinalCTA from "@/components/FinalCTA";
import { links } from "@/lib/site";

// Copy: Website Handbook, Part 2, Page 3 · For Brands.
export const metadata = pageMeta({
  title: "Influencer Campaign Management for Brands | Value Grade Agency",
  absoluteTitle: true,
  description:
    "Plan a product launch, referral campaign or ambassador programme with a clear record of creator deliverables, approvals, results and fees.",
  path: "/for-brands",
});

const outcomes = [
  {
    icon: Megaphone,
    title: "For a product launch",
    body: "The question may be whether the message reached the intended audience. Agree the markets, content formats and reach or view measures before selecting creators.",
  },
  {
    icon: UserPlus,
    title: "For customer acquisition",
    body: "Define the action that matters. If the goal is completed sign-ups, agree how your team will confirm completion and how referrals will be attributed.",
  },
  {
    icon: Users,
    title: "For an ambassador programme",
    body: "Decide what each partner owns across the cycle. A consistent brief and reporting format lets regional teams compare delivery and spot gaps.",
  },
];

const takeaways = [
  { icon: ClipboardList, title: "A campaign plan", body: "An audience definition, partner selection criteria, deliverables, approval owners and a measurement plan." },
  { icon: FileCheck2, title: "A delivery record", body: "The agreed work, approved changes and evidence of publication, organised by partner." },
  { icon: LineChart, title: "A performance review", body: "Results against the objective, the limits of the available data and a recommendation for the next round of spend." },
  { icon: Receipt, title: "A payment record", body: "Agreed fees linked to the work under review, with exceptions visible before settlement." },
];

export default function ForBrandsPage() {
  return (
    <>
      <PageHero
        path="/for-brands"
        crumb="For Brands"
        title="Know what your creator budget [delivers]"
        intro="Before you commission a campaign, decide what success would look like. We help you select partners, agree the work and give marketing, procurement and finance a clear record of delivery."
        ctas={
          <>
            <Button href={links.proposal} variant="primary" size="lg" arrow>Request a Proposal</Button>
            <Button href={links.booking} variant="ghostDark" size="lg">Book a Strategy Call</Button>
          </>
        }
        aside={
          <StatusPanel
            title="What your team receives"
            meta="Example"
            rows={[
              ["Campaign plan", "Agreed"],
              ["Delivery record", "Organised"],
              ["Performance review", "In review", "orange"],
              ["Payment record", "Linked"],
            ]}
            footer="Illustration"
          />
        }
      />

      <Section>
        <SectionHeader eyebrow="Start here" title="Choose the outcome [first]" />
        <IconCards items={outcomes} className="mt-12 lg:mt-16" />
      </Section>

      <Section tone="dark" texture="corner">
        <SectionHeader tone="dark" eyebrow="What you receive" title="What you can take back to your [team]" />
        <IconCards tone="dark" items={takeaways} columns={4} className="mt-12 lg:mt-16" />
      </Section>

      <Statement id="enterprise" eyebrow="Enterprise" title="Buying for an [enterprise]?">
        <p>
          Bring your procurement requirements, brand guidelines and internal approval steps into the first conversation. We can shape the programme around the people who commission the work, those who clear it for publication and those who authorise payment.
        </p>
        <Button href={links.enterprise} variant="dark" size="lg" arrow className="mt-8">Discuss an Enterprise Programme</Button>
      </Statement>

      <FinalCTA
        title="Tell us what you are [planning]"
        body="Share your audience, target markets, timing and intended outcome. If the brief is still taking shape, start with a strategy call."
        actions={
          <>
            <Button href={links.proposal} variant="primaryOnDark" size="lg" arrow>Request a Proposal</Button>
            <Button href={links.booking} variant="ghostLight" size="lg">Book a Strategy Call</Button>
          </>
        }
      />
    </>
  );
}
