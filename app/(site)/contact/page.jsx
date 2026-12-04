import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import ContactTabs from "@/components/ContactTabs";
import Reveal from "@/components/Reveal";
import Button from "@/components/Button";
import { schedulerUrl } from "@/lib/site";
import { SERVICE_PRESETS } from "@/lib/formOptions";

// Copy: Website Handbook, Part 2, Page 8 · Contact, and Part 4 §3–5 (forms and booking).
export const metadata = pageMeta({
  title: "Contact Value Grade Agency | Strategy Calls and Proposals",
  absoluteTitle: true,
  description:
    "Book a strategy call, request a campaign proposal or send a creator enquiry. Tell Value Grade Agency about your audience, objective and timing.",
  path: "/contact",
});


export default async function ContactPage({ searchParams }) {
  const { service, intent } = await searchParams;
  // ?service=agency etc. preselects a Service interest option. ?intent=creator is the older link format.
  const preset = SERVICE_PRESETS[typeof service === "string" ? service : intent === "creator" ? "creator" : ""];
  const proposalService = preset?.form === "proposal" ? preset.service : "";
  const enquiryService = preset?.form === "enquiry" ? preset.service : "";

  return (
    <>
      <section className="relative overflow-hidden pt-36 pb-12 text-forest sm:pt-44 sm:pb-16">
        <div className="grid-lines-dark pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_60%_70%_at_15%_30%,black,transparent_75%)]" aria-hidden="true" />
        <div className="relative gutter">
          <div>
            <Reveal>
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.16em] text-forest/45 uppercase">
                <Link href="/" className="transition-colors hover:text-forest">Home</Link>
                <ChevronRight className="size-3" aria-hidden="true" />
                <span className="text-forest/75" aria-current="page">Contact</span>
              </nav>
            </Reveal>
            <Reveal delay={0.06}>
              <h1 className="display mt-8 text-3xl leading-9 font-bold md:text-4xl md:leading-[44px] lg:text-5xl lg:leading-[56px]">
                Tell us what you want your campaign to <span className="mark-block">achieve</span>
              </h1>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-7 max-w-xl text-lg leading-relaxed font-medium text-forest/65">
                Planning a launch, preparing a client pitch or looking for creator work? Choose the route that fits your enquiry.
              </p>
            </Reveal>
          </div>

        </div>
      </section>

      <div className="gutter bg-soft pb-12">
        <ContactTabs
          initial={preset?.form ?? "booking"}
          panels={[
            {
              id: "booking",
              tab: "Book a strategy call",
              title: "Book a strategy call",
              body: "Bring the audience, the business objective and the decision you are trying to make. We can use the conversation to identify suitable partners, practical measures and the next step.",
              content: schedulerUrl ? (
                <div className="rounded-panel bg-white p-8 sm:p-10">
                  <p className="text-lg leading-relaxed font-medium text-forest/75">Choose a time for your strategy call. Check the time zone before confirming.</p>
                  <Button href={schedulerUrl} variant="primary" size="lg" arrow className="mt-8">Book a Strategy Call</Button>
                </div>
              ) : (
                <ContactForm kind="callback" />
              ),
            },
            {
              id: "proposal",
              tab: "Request a proposal",
              title: "Request a proposal",
              body: "Tell us about the assignment, target markets, launch window and the support you need. If you have a budget range, include it so we can suggest a scope that fits.",
              content: <ContactForm kind="proposal" initialService={proposalService} />,
            },
            {
              id: "enquiry",
              tab: "Send an enquiry",
              title: "Send a general or creator enquiry",
              body: "For a general enquiry, tell us how we can help. If you are a creator or affiliate, include a public link to your work and a short description of your audience.",
              content: <ContactForm kind="enquiry" initialService={enquiryService} />,
            },
          ]}
        />

        <section className="mt-16 border-t border-forest/10 py-16">
          <Reveal className="max-w-3xl">
            <h2 className="display text-2xl leading-8 text-forest md:text-3xl md:leading-10">Before you send</h2>
            <p className="mt-4 text-lg leading-relaxed font-medium text-forest/70">
              A short summary is enough. Please leave out identity documents, bank details and confidential client materials. We&apos;ll use the contact details you provide to follow up on your enquiry.
            </p>
          </Reveal>
        </section>
      </div>
    </>
  );
}
