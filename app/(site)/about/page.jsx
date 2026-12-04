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
    art: "eye",
    body: "Audience, location and action guide who we choose.",
  },
  {
    icon: FileCheck2,
    title: "Make the agreement usable.",
    art: "sign",
    body: "Who signs off, when it goes live, what needs approval.",
  },
  {
    icon: Target,
    title: "Show the evidence.",
    art: "search",
    body: "Delivery, response and outcomes, kept apart and honest.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        path="/about"
        crumb="About"
        title="An agency built around a simple question. What did the campaign [deliver]?"
        intro="Creators know their audience. Brands know the result they need. We bring both into one brief, through to payout."
        ctas={false}
      />

      <Statement index="01" eyebrow="Why we exist" title="Why Value Grade Agency [exists]" art="users">
        <p>
          Creators need creative room. Brand managers need to know what will run. Finance needs to know why a payment is due. We make those expectations clear early.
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
        body="Brands, agencies, enterprise teams and creators. Start with one launch or a recurring programme."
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
