import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Hero from "@/components/home/Hero";
import SolutionSteps from "@/components/home/SolutionSteps";
import ServiceCards from "@/components/home/ServiceCards";
import Section from "@/components/Section";
import SectionHeader from "@/components/SectionHeader";
import CycleTimeline from "@/components/CycleTimeline";
import FinalCTA from "@/components/FinalCTA";
import Button from "@/components/Button";
import Reveal from "@/components/Reveal";
import Spot from "@/components/illustrations/Spot";
import { accountability, audiences, problems, services as serviceList } from "@/lib/content";
import { site } from "@/lib/site";
import { pageMeta, jsonLdHtml } from "@/lib/seo";

// Copy: Website Handbook (client review edition, 2 December 2026), Part 2, Page 1 · Home.
function More({ href, label, tone = "light" }) {
  return (
    <Reveal className="mt-12 flex justify-center">
      <Button href={href} variant={tone === "dark" ? "ghostLight" : "ghostDark"} arrow>{label}</Button>
    </Reveal>
  );
}

export const metadata = pageMeta({
  title: "Creator Campaign Management in Nigeria | Value Grade Agency",
  absoluteTitle: true,
  description:
    "Plan creator, influencer and affiliate campaigns in Nigeria with clear briefs, verified delivery, performance reporting and organised partner payouts.",
  path: "/",
});

const servicesJsonLd = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  name: "Value Grade Agency services",
  itemListElement: serviceList.map((s, i) => ({
    "@type": "Offer",
    position: i + 1,
    itemOffered: { "@type": "Service", name: s.title, description: s.body, provider: { "@id": `${site.url.replace(/\/$/, "")}/#organization` }, areaServed: "Nigeria" },
  })),
};

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* The trust problem */}
      <section className="gutter pt-8 pb-24 sm:pb-32">
        <SectionHeader
          align="center"
          eyebrow="The problem"
          title="Influencer marketing has a [trust] problem"
          intro="A post can get attention and still leave three questions open."
        />
        <div className="mx-auto mt-12 grid max-w-6xl gap-4 md:grid-cols-3 lg:mt-16">
          {problems.map(({ title, body, art }, i) => (
            <Reveal key={title} delay={i * 0.08} className="group rounded-3xl bg-white p-2 ring-1 ring-forest/[0.06]">
              <div className="rounded-[1.25rem] bg-soft px-6 pt-6 pb-2">
                <Spot name={art} className="mx-auto max-w-[16rem] transition-transform duration-500 group-hover:-translate-y-1" />
              </div>
              <div className="px-5 pt-5 pb-6">
                <span className="font-mono text-xs font-medium text-orange-deep">0{i + 1}</span>
                <h3 className="display mt-2 text-xl leading-7 text-forest md:text-2xl md:leading-8">{title}</h3>
                <p className="mt-2 leading-relaxed font-medium text-muted">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* One process */}
      <Section tone="cream" id="process">
        <SectionHeader align="center" eyebrow="Our process" title="One process, from the first brief to the final [report]" />
        <SolutionSteps />
      </Section>

      {/* What we do */}
      <Section id="services">
        <SectionHeader align="center" eyebrow="Services" title="What we [do]" />
        <ServiceCards />
      </Section>

      {/* Who we work with */}
      <Section tone="cream" id="who-we-work-with">
        <SectionHeader align="center" eyebrow="Who we work with" title="Who we [work with]" />
        <div className="mx-auto mt-12 grid max-w-6xl gap-4 md:grid-cols-2 lg:mt-16">
          {audiences.map(({ art, title, body, cta, href }, i) => (
            <Reveal key={title} delay={(i % 2) * 0.08} className="h-full">
              <Link
                href={href}
                className="group grid h-full items-center gap-2 rounded-3xl bg-white p-2 ring-1 ring-forest/[0.06] transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgb(0_47_31/0.35)] sm:grid-cols-[0.9fr_1.1fr]"
              >
                <div className="rounded-[1.25rem] bg-soft px-5 py-6">
                  <Spot name={art} className="mx-auto max-w-[14rem] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-[1.03]" />
                </div>
                <div className="flex h-full flex-col justify-center px-4 py-4 sm:px-5">
                <h3 className="display text-xl leading-7 text-forest md:text-2xl md:leading-8">{title}</h3>
                <p className="mt-2 leading-relaxed font-medium text-muted">{body}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-forest underline decoration-orange decoration-2 underline-offset-4 group-hover:text-orange-deep">
                  {cta}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* A clear campaign cycle */}
      <Section tone="dark" texture="corner" id="cycle">
        <SectionHeader
          align="center"
          tone="dark"
          eyebrow="The cycle"
          title="A clear campaign [cycle]"
          intro="Eight steps, one record, from brief to payout to the next decision."
        />
        <CycleTimeline compact />
        <More href="/how-it-works" label="See How It Works" tone="dark" />
      </Section>

      {/* Built for accountability */}
      <Section id="accountability">
        <SectionHeader align="center" eyebrow="Accountability" title="Built for [accountability]" />
        <div className="mx-auto mt-12 grid max-w-6xl gap-4 md:grid-cols-3 lg:mt-16">
          {accountability.map(({ art, title, body }, i) => (
            <Reveal
              key={title}
              delay={i * 0.06}
              className={`group flex flex-col rounded-3xl p-2 ${i === 0 ? "bg-forest text-soft" : "bg-[#EFEBDF] text-forest"}`}
            >
              <div className={`rounded-[1.25rem] px-6 pt-6 pb-2 ${i === 0 ? "bg-cream" : "bg-white/70"}`}>
                <Spot name={art} className="mx-auto max-w-[15rem] transition-transform duration-500 group-hover:-translate-y-1" />
              </div>
              <div className="px-5 pt-5 pb-6">
                <h3 className="text-lg leading-7 font-semibold tracking-[-0.02em]">{title}</h3>
                <p className={`mt-1.5 text-[15px] leading-relaxed font-medium ${i === 0 ? "text-soft/70" : "text-forest/65"}`}>{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <More href="/compliance-and-trust" label="Explore Compliance and Trust" />
      </Section>

      <FinalCTA />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(servicesJsonLd) }} />
    </>
  );
}
