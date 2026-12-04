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
    art: "calendar",
    body: "What's due, where, when, and how long the brand can reuse it.",
  },
  {
    icon: ClipboardCheck,
    title: "The review.",
    art: "approval",
    body: "Who approves, when feedback is due and how late changes work.",
  },
  {
    icon: Wallet,
    title: "The payment.",
    art: "payout",
    body: "The fee or referral basis, the evidence needed and when it's paid.",
  },
];

export default function ForCreatorsPage() {
  return (
    <>
      <PageHero
        path="/for-creators"
        crumb="For Creators"
        title="Know the brief, the fee, and the approval process [before you create]"
        intro="Videos, communities or referral codes: know what you are agreeing to before you start."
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

      <Statement index="01" eyebrow="Fit" title="When a brief [fits]" art="camera">
        <p>
          It starts with your audience, your channels and your work. A good fit makes sense for the people who follow you.
        </p>
      </Statement>

      <Section tone="dark" texture="corner">
        <SectionHeader tone="dark" eyebrow="02 — Before you agree" title="What to settle before saying [yes]" />
        <IconCards tone="dark" items={settle} className="mt-12 lg:mt-16" />
      </Section>

      <Statement index="03" eyebrow="Delivery" title="After you [publish]" art="link">
        <p>
          Keep the live link and the evidence in your brief. If a post moves or a link breaks, tell your campaign contact.
        </p>
      </Statement>

      <FinalCTA
        title="Introduce [yourself]"
        body="Send a profile or portfolio link and the audience you create for. An enquiry does not guarantee an assignment."
        actions={<Button href={links.creatorEnquiry} variant="primaryOnDark" size="lg" arrow>Send a Creator Enquiry</Button>}
      />
    </>
  );
}
