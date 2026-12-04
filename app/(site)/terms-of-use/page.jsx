import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import LegalPage, { Fill, H2, P } from "@/components/LegalPage";
import { legal } from "@/lib/legal";

// Copy: Website Handbook, Part 3 · Terms of Use. Business details come from lib/legal.js.
export const metadata = pageMeta({
  title: "Terms of Use",
  description: "The terms that apply when you visit the Value Grade Agency website, use its forms, book a strategy call or send an enquiry.",
  path: "/terms-of-use",
});

const link = "font-semibold text-forest underline decoration-orange underline-offset-2";

export default function TermsPage() {
  const name = <Fill value={legal.legalName} label="Full registered legal name" />;
  const address = <Fill value={legal.businessAddress} label="Business address" />;
  const businessEmail = <Fill value={legal.businessEmail} label="Monitored business email address" />;
  return (
    <LegalPage title="Terms of Use" effective={legal.effective.terms}>
      <P>
        These terms apply when you visit the Value Grade Agency website, use its forms, book a strategy call or submit a proposal or creator enquiry. The website is operated by <b>{name}</b>, trading as Value Grade Agency, of <b>{address}</b>.
      </P>

      <H2>Using the website</H2>
      <P>
        You may use the website to learn about VGA, discuss a potential engagement, introduce yourself as a creator or share information relevant to a campaign enquiry. If you contact us on behalf of an organisation, please make clear whom you represent and ensure you have authority to share the information you submit.
      </P>
      <P>
        Please respect the website and the people who use it. You must not impersonate another person, submit fraudulent or misleading information, send unsolicited bulk messages, introduce harmful software or attempt to access accounts or information without authorisation.
      </P>

      <H2>Enquiries, bookings and proposals</H2>
      <P>
        Submitting a form asks VGA to consider or respond to your enquiry. A strategy-call booking reserves a conversation. Neither step commits you or VGA to campaign work, payment or expenditure.
      </P>
      <P>
        If we decide to work together, the applicable proposal, contract or campaign brief will set out the services, deliverables, fees, usage rights, approvals and payment terms. If a signed agreement differs from a general description on this website, the signed agreement governs that engagement.
      </P>

      <H2>Creator and affiliate enquiries</H2>
      <P>
        You may submit a public profile or portfolio for consideration. Please describe your work accurately and share only material you have the right to provide. A submission does not guarantee selection, a minimum number of assignments, earnings or a particular campaign outcome.
      </P>
      <P>
        Before accepting an assignment, review the terms for that campaign. These should identify what you are expected to deliver, how it will be approved, what use the brand may make of your work and the conditions for payment.
      </P>

      <H2>Your submissions and creative work</H2>
      <P>
        You retain the rights you hold in the material you send us. By sending it, you permit VGA to review it and use it as reasonably necessary to respond to your enquiry. Sending a portfolio link does not give VGA or a prospective client permission to publish your work in a campaign, advertisement or public case study. Any such use requires a separate agreement with the rights holder.
      </P>
      <P>
        Use the public form for an initial summary. If you need to share an unreleased campaign, confidential client brief or commercially sensitive material, first ask us to agree an appropriate channel and any confidentiality arrangements.
      </P>

      <H2>Website content and intellectual property</H2>
      <P>
        VGA or its licensors own the applicable rights in the website&apos;s original text, branding, artwork and other materials. You may read the website, share links to its public pages and circulate relevant excerpts internally to evaluate a potential engagement.
      </P>
      <P>
        Please obtain written permission before reproducing substantial website material for commercial publication or using VGA&apos;s name, logo or content in a way that suggests an endorsement or partnership. Third-party marks and creative work remain the property of their respective owners.
      </P>

      <H2>Campaign information and illustrations</H2>
      <P>
        The website explains how VGA approaches creator and performance campaigns. A workflow illustration or sample report shows how a campaign may be organised. Campaign-specific projections, payment arrangements and performance measures must be agreed for the relevant engagement.
      </P>
      <P>
        Reach, engagement, clicks and completed transactions measure different things. A description of one measure on this website does not promise a particular sales result, audience size or return on investment.
      </P>

      <H2>External services</H2>
      <P>
        Some website actions may take you to a scheduling service or an approved campaign provider such as UseGrade. Review the terms and privacy information presented when you use that service. If a booking or onboarding link fails, use the <Link href="/contact" className={link}>Contact</Link> page so the VGA team can help you identify the next step.
      </P>

      <H2>Availability and responsibility</H2>
      <P>
        We aim to keep website information accurate and the site available. If you are relying on a particular service description, deadline or commercial detail to commission work, ask us to confirm it in your proposal or campaign agreement.
      </P>
      <P>Nothing in these terms limits a right or remedy that cannot lawfully be limited, including any applicable consumer or data protection rights.</P>

      <H2>Privacy and cookies</H2>
      <P>
        Our <Link href="/privacy-policy" className={link}>Privacy Policy</Link> explains how we use information submitted through this website. Our <Link href="/cookie-policy" className={link}>Cookie Policy</Link> describes the tools used on the site. You can review optional tracking permissions under <b>Cookie Settings</b> in the footer.
      </P>

      <H2>Governing law and concerns</H2>
      <P>
        These website terms are governed by the laws of the Federal Republic of Nigeria, subject to any mandatory protections that apply to you. If you have a concern about the website or its content, contact <b>{businessEmail}</b> and identify the page or interaction involved. You remain free to exercise any right to approach a competent court or regulator.
      </P>

      <H2>Updates and contact</H2>
      <P>We may revise these terms as the website and its services change. The effective date at the top identifies the current version.</P>
      <address className="mt-6 grid gap-1 leading-relaxed font-medium text-forest/75 not-italic">
        <b className="text-forest">Value Grade Agency</b>
        <span>{name}</span>
        <span>{address}</span>
        <span>{businessEmail}</span>
      </address>
    </LegalPage>
  );
}
