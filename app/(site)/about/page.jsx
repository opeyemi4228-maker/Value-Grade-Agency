import { pageMeta } from "@/lib/seo";
import { FileCheck2, Target, Users } from "lucide-react";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import IconCards from "@/components/IconCards";
import Reveal from "@/components/Reveal";
import Statement from "@/components/Statement";
import Eyebrow from "@/components/Eyebrow";
import Button from "@/components/Button";
import FinalCTA from "@/components/FinalCTA";
import { links } from "@/lib/site";

// Copy: Website Handbook, Part 2, Page 2 · About.
export const metadata = pageMeta({
  title: "About Value Grade Agency | Creator and Performance Marketing",
  absoluteTitle: true,
  description:
    "Meet Value Grade Agency and learn how we bring brand teams, agencies and creators together around clear campaign terms, approvals and evidence.",
  path: "/about",
});

const principles = [
  {
    icon: Users,
    title: "Start with the audience.",
    body: "A national brief may need different voices, languages or channels across markets. We use the audience, location and intended action to guide partner selection.",
  },
  {
    icon: FileCheck2,
    title: "Make the agreement usable.",
    body: "A good brief answers the questions that come up on a working day. Who signs off the script? When can it go live? Which changes require approval?",
  },
  {
    icon: Target,
    title: "Show the evidence.",
    body: "We keep a distinction between work delivered, audience response and business outcomes. Where a sale or sign-up cannot be attributed, the report should say so.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        path="/about"
        crumb="About"
        title="An agency built around a simple question. What did the campaign [deliver]?"
        intro="A creator knows their audience. A brand knows the result it needs. Value Grade Agency brings those perspectives into one brief and follows the work through to reporting and payout administration."
        ctas={false}
      />

      <Statement index="01" eyebrow="Why we exist" title="Why Value Grade Agency [exists]">
        <p>
          Creator marketing asks people with different responsibilities to make a promise together. A creator needs room to make work their audience recognises. A brand manager needs to know what will be published. A finance team needs to know why a payment is due. Our role is to make those expectations clear while there is still time to act on them.
        </p>
      </Statement>

      <Section tone="cream">
        <Reveal className="mx-auto max-w-4xl text-center">
          <Eyebrow align="center">Our mission</Eyebrow>
          <blockquote className="display mt-6 text-balance text-2xl leading-8 text-forest md:text-3xl md:leading-10 lg:text-4xl lg:leading-[44px]">
            To make creator and performance marketing in Nigeria easier to commission, measure and account for, for the organisations funding the work and the people delivering it.
          </blockquote>
        </Reveal>
      </Section>

      <Section>
        <SectionHeader eyebrow="Our approach" title="How we [work]" />
        <IconCards items={principles} className="mt-12 lg:mt-16" />
      </Section>

      <FinalCTA
        title="Where we [fit]"
        body="We work with brand and enterprise teams commissioning programmes, agencies delivering client campaigns, and creators and performance partners carrying out the work. An engagement can start with a single launch or the design of a recurring programme."
        actions={
          <>
            <Button href="/how-it-works" variant="primaryOnDark" size="lg" arrow>See How It Works</Button>
            <Button href={links.booking} variant="ghostLight" size="lg">Book a Strategy Call</Button>
          </>
        }
      />
    </>
  );
}
