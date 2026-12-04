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
    art: "megaphone",
    body: "Agree the markets, formats and reach measures before choosing creators.",
  },
  {
    icon: UserPlus,
    title: "For customer acquisition",
    art: "link",
    body: "Define the action that counts and how referrals will be attributed.",
  },
  {
    icon: Users,
    title: "For an ambassador programme",
    art: "users",
    body: "One brief and reporting format, so regional teams can compare.",
  },
];

const takeaways = [
  { icon: ClipboardList, art: "brief", title: "A campaign plan", body: "Audience, partners, deliverables, approvers and measures." },
  { icon: FileCheck2, art: "calendar", title: "A delivery record", body: "Agreed work, approved changes and proof of publication." },
  { icon: LineChart, art: "chart", title: "A performance review", body: "Results against the objective and a next-round recommendation." },
  { icon: Receipt, art: "receipt", title: "A payment record", body: "Fees linked to the work, with exceptions flagged before settlement." },
];

export default function ForBrandsPage() {
  return (
    <>
      <PageHero
        path="/for-brands"
        crumb="For Brands"
        title="Know what your creator budget [delivers]"
        intro="Pick the outcome first. We find the partners, agree the work and keep one record of delivery."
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

      <Statement id="enterprise" eyebrow="Enterprise" title="Buying for an [enterprise]?" art="building">
        <p>
          Bring your procurement rules, brand guidelines and approval steps. We shape the programme around them.
        </p>
        <Button href={links.enterprise} variant="dark" size="lg" arrow className="mt-8">Discuss an Enterprise Programme</Button>
      </Statement>

      <FinalCTA
        title="Tell us what you are [planning]"
        body="Share the audience, markets, timing and outcome. Still shaping it? Start with a call."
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
