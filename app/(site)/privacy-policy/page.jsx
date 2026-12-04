import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import LegalPage, { Fill, H2, List, P, Table } from "@/components/LegalPage";
import { legal } from "@/lib/legal";

// Copy: Website Handbook, Part 3 · Privacy Policy. Business details come from lib/legal.js.
export const metadata = pageMeta({
  title: "Privacy Policy",
  description: "How Value Grade Agency collects, uses and protects personal information submitted through this website, and how to exercise your rights.",
  path: "/privacy-policy",
});

const r = legal.retention;

export default function PrivacyPolicyPage() {
  const email = <Fill value={legal.privacyEmail} label="Privacy email address" />;
  return (
    <LegalPage title="Privacy Policy" effective={legal.effective.privacy}>
      <P>
        Value Grade Agency receives personal information when you contact us, request a proposal, book a strategy call or introduce yourself for creator work. This policy explains what we collect through this website, why we use it, how long we keep it and how you can exercise your rights.
      </P>

      <H2>Who is responsible for your information?</H2>
      <P>
        <Fill value={legal.legalName} label="Full registered legal name" />, trading as Value Grade Agency, is responsible for the personal information described in this policy. In this policy, &ldquo;VGA&rdquo;, &ldquo;we&rdquo; and &ldquo;us&rdquo; refer to that organisation.
      </P>
      <List
        items={[
          <><b>Business address:</b> <Fill value={legal.businessAddress} label="Full business address" /></>,
          <><b>Privacy contact:</b> {email}</>,
          <><b>Data protection officer:</b> <Fill value={legal.dataProtectionOfficer} label="Contact details, if applicable" /></>,
        ]}
      />

      <H2>What we collect and why</H2>
      <Table
        head={["When you interact with us", "Information we use", "Purpose and lawful basis"]}
        rows={[
          [
            "You send a business or general enquiry",
            "Your name, email address, message and any organisation, role, telephone number or contact preference you provide",
            "We use these details to direct your enquiry to the right person and reply. Our legitimate interest is responding to people who approach VGA about its work.",
          ],
          [
            "You request a proposal or book a call",
            "Your contact details, appointment time, campaign objective, target audience, market, timing and any budget range you choose to share",
            "We use these details to prepare for the conversation and scope the work. If you are seeking a contract personally, we take these steps at your request. If you represent an organisation, our legitimate interest is handling its business enquiry.",
          ],
          [
            "You send a creator or affiliate enquiry",
            "Your contact details, public profile or portfolio links, the channels you use and the audience or work you describe",
            "We review the material you identify to assess your enquiry and contact you about it. Our legitimate interest is evaluating potential partners for relevant briefs.",
          ],
          [
            "You visit the website",
            "Technical records such as your IP address, the page requested, the time of the request and browser information recorded by our hosting or security services",
            "Our legitimate interest is keeping the website available, diagnosing faults and protecting forms against misuse. Our Cookie Policy explains the separate choices available for optional tracking.",
          ],
          [
            "You choose to receive marketing updates",
            "Your email address, subscription preferences and a record of your choice",
            "We rely on your consent to send the updates you select. You can unsubscribe using the link in an email or by contacting us.",
          ],
          [
            "You exercise a privacy right",
            "Your request, correspondence and the information reasonably needed to verify your identity",
            "We use this information to respond to your request and meet our legal obligations.",
          ],
        ]}
      />
      <P>
        If you provide a work email address or telephone number for someone else, please make sure you are authorised to share it. Fields marked as required help us process your request. For example, without a return email address, we may be unable to reply to an enquiry.
      </P>

      <H2>Creator enquiries and campaign onboarding</H2>
      <P>
        A public profile or portfolio link is enough for an initial creator enquiry. Please leave identity documents, bank details, tax records and confidential client material out of website forms.
      </P>
      <P>
        If you are invited to join a campaign, we will explain any additional verification or payment information required, who will receive it and how to submit it. Where the next step takes place on UseGrade or another provider&apos;s service, you will be able to identify the provider before continuing. The privacy information presented at that stage explains the additional processing.
      </P>

      <H2>Who can receive your information?</H2>
      <P>
        The VGA team members responsible for your enquiry may access the information they need to handle it. Service providers may also process information for specific tasks, including hosting the website, delivering form submissions, managing appointments or sending updates you have requested.
      </P>
      <P>
        If a proposal or campaign requires us to share your profile or contact details with a prospective campaign partner, we will explain what will be shared and why before that step. We may also disclose information where the law requires us to do so.
      </P>

      <H2>Where your information is processed</H2>
      <P>
        <Fill value={legal.processingLocations} label="Verified processing locations for the website, email, booking and other active providers, with the transfer basis for any transfer outside Nigeria" />
      </P>

      <H2>How long we keep information</H2>
      <Table
        head={["Type of record", "Retention period"]}
        rows={[
          ["General enquiries and related correspondence", <Fill key="1" value={r.enquiries} label="Period after the enquiry closes" />],
          ["Proposal requests and strategy-call records", <Fill key="2" value={r.proposals} label="Period after the last contact or decision on the proposal" />],
          ["Creator enquiries and portfolio links", <Fill key="3" value={r.creators} label="Period after review" />],
          ["Website security and diagnostic logs", <Fill key="4" value={r.logs} label="Period from collection" />],
          ["Marketing subscriptions and preference records", <Fill key="5" value={r.marketing} label="Period during subscription and for suppression records" />],
          ["Privacy requests and responses", <Fill key="6" value={r.privacyRequests} label="Period after the request is resolved" />],
        ]}
      />
      <P>
        If an enquiry becomes a client or creator engagement, the privacy information for that engagement will explain how we handle its records. Where we must retain a particular record to meet a legal obligation or address a legal claim, we limit its use to that purpose.
      </P>

      <H2>Automated decisions</H2>
      <P>
        {legal.noAutomatedDecisions ? (
          "VGA does not use this website to make solely automated decisions that have a legal or similarly significant effect on you."
        ) : (
          <Fill value={null} label="VGA to confirm whether the website makes any solely automated decisions" />
        )}
      </P>

      <H2>Your rights and how to use them</H2>
      <P>Depending on the circumstances, you may ask us to:</P>
      <List
        items={[
          "Tell you whether we hold personal information about you and give you access to it.",
          "Correct information that is inaccurate or incomplete.",
          "Delete information or restrict how we use it.",
          "Stop processing information where you have a right to object, including for direct marketing.",
          "Provide your information in a portable format where that right applies.",
          "Review or allow you to challenge a significant decision made solely by automated means, where applicable.",
        ]}
      />
      <P>
        Where we rely on consent, you can withdraw it at any time. Withdrawal applies going forward. You can change optional tracking permissions through <b>Cookie Settings</b> in the footer.
      </P>
      <P>
        To make a request, email {email}. Tell us which interaction your request concerns. For example, the email address used to book a call will help us locate the booking. We may ask for information reasonably necessary to verify your identity before releasing or changing a record.
      </P>
      <P>
        You may also lodge a complaint directly with the <b>Nigeria Data Protection Commission</b>. Visit{" "}
        <a href="https://ndpc.gov.ng/" target="_blank" rel="noopener noreferrer" className="font-semibold text-forest underline decoration-orange underline-offset-2">
          ndpc.gov.ng
        </a>{" "}
        for its current complaint channels.
      </P>

      <H2>Changes to this policy</H2>
      <P>
        We will update this page when our practices change and show the new effective date above. Where a change requires a fresh choice from you, we will ask for it. See also our <Link href="/cookie-policy" className="font-semibold text-forest underline decoration-orange underline-offset-2">Cookie Policy</Link>.
      </P>
    </LegalPage>
  );
}
