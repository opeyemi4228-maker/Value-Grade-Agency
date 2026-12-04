import { pageMeta } from "@/lib/seo";
import { ClipboardCheck, FileText, Wallet } from "lucide-react";
import PageHero from "@/components/PageHero";
import StatusPanel from "@/components/StatusPanel";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import IconCards from "@/components/IconCards";
import Button from "@/components/Button";
import Statement from "@/components/Statement";
import FinalCTA from "@/components/FinalCTA";
import { links } from "@/lib/site";

// Copy: Website Handbook, Part 2, Page 5 · For Creators.
export const metadata = pageMeta({
  title: "Creator and Affiliate Campaign Enquiries | Value Grade Agency",
  absoluteTitle: true,
  description:
    "Learn how campaign briefs, content approvals, usage terms and payment arrangements work. Introduce yourself as a creator or affiliate partner.",
  path: "/for-creators",
});

const settle = [
  {
    icon: FileText,
    title: "The work.",
    body: "Which pieces are due, where will they appear and when? Can the brand reuse them, on which channels and for how long?",
  },
  {
    icon: ClipboardCheck,
    title: "The review.",
    body: "Who approves the draft? When is feedback due? What happens if the brand requests a change after approval?",
  },
  {
    icon: Wallet,
    title: "The payment.",
    body: "Agree the fee or referral basis, any checks, the evidence required and when payment becomes due. For a referral brief, ask what counts as a qualifying action.",
  },
];

export default function ForCreatorsPage() {
  return (
    <>
      <PageHero
        path="/for-creators"
        crumb="For Creators"
        title="Know the brief, the fee, and the approval process [before you create]"
        intro="Whether you make videos, publish to a specialist community or refer customers through a code, you should know what you are agreeing to. Value Grade Agency works with creators, influencers, affiliates and other performance partners on brand campaigns."
        ctas={<Button href={links.creatorEnquiry} variant="primary" size="lg" arrow>Send a Creator Enquiry</Button>}
        aside={
          <StatusPanel
            title="Before you say yes"
            meta="Checklist"
            rows={[
              ["Pieces due, channels and dates", "Agreed"],
              ["Usage rights and duration", "Agreed"],
              ["Approver and feedback dates", "Agreed"],
              ["Fee, evidence and payment date", "Confirm", "orange"],
            ]}
            footer="Illustration"
          />
        }
      />

      <Statement index="01" eyebrow="Fit" title="When a brief [fits]">
        <p>
          The campaign conversation starts with your audience, your channels and examples of your work. A good fit depends on who you reach, the content you make and whether the assignment makes sense for your audience.
        </p>
      </Statement>

      <Section tone="dark" texture="corner">
        <SectionHeader tone="dark" eyebrow="02 — Before you agree" title="What to settle before saying [yes]" />
        <IconCards tone="dark" items={settle} className="mt-12 lg:mt-16" />
      </Section>

      <Statement index="03" eyebrow="Delivery" title="After you [publish]">
        <p>
          Keep the live link and the evidence requested in your brief. If a post moves, a tracking link fails or instructions change, tell the campaign contact so the delivery record can be corrected. The agreed records support the performance review and payout process.
        </p>
      </Statement>

      <FinalCTA
        title="Introduce [yourself]"
        body="Send a public profile or portfolio link, the audience you create for and the campaign work that interests you. We review enquiries for fit with campaign briefs. An enquiry does not guarantee an assignment."
        actions={<Button href={links.creatorEnquiry} variant="primaryOnDark" size="lg" arrow>Send a Creator Enquiry</Button>}
      />
    </>
  );
}
