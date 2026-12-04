"use client";

import { Fragment } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import Button from "../Button";
import HeroConsole from "./HeroConsole";
import { solutionSteps } from "@/lib/content";
import { links } from "@/lib/site";

const ease = [0.22, 1, 0.36, 1];

// Home hero (Website Handbook, Part 2, Page 1). The H1 is the page's single H1; the step line
// under the buttons is the approved Find–Agree–Execute–Measure framework.
export default function Hero() {
  const reduce = useReducedMotion();
  const rise = (delay) => ({
    initial: { opacity: 0, y: reduce ? 0 : 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0.01 : 0.8, delay: reduce ? 0 : delay, ease },
  });

  return (
    <section className="relative isolate overflow-hidden">
      {/* Background: soft grid fading out, with a warm glow behind the headline. */}
      <div className="grid-lines-dark pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_75%_at_25%_35%,black,transparent_78%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute top-24 -left-40 -z-10 size-[34rem] rounded-full bg-orange/[0.07] blur-[110px]" aria-hidden="true" />

      <div className="gutter grid items-center gap-14 pt-32 pb-20 sm:pt-40 lg:min-h-[min(100svh,920px)] lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:pt-30 lg:pb-14 xl:gap-20">
        <div className="min-w-0">
          <motion.p
            {...rise(0)}
            className="inline-flex items-center gap-2.5 rounded-full border border-forest/10 bg-white py-1.5 pr-4 pl-2 text-[13px] font-semibold text-forest shadow-[0_1px_2px_rgb(0_47_31/0.05)]"
          >
            <span className="grid size-6 place-items-center rounded-full bg-forest">
              <span className="size-1.5 animate-pulse-dot rounded-full bg-orange" />
            </span>
            <span className="sm:hidden">Creator campaigns in Nigeria</span>
            <span className="hidden sm:inline">Creator, influencer and affiliate campaigns · Nigeria</span>
          </motion.p>

          <motion.h1
            {...rise(0.06)}
            className="display mt-6 text-[2.5rem] leading-[1.06] font-bold tracking-[-0.045em] text-balance text-forest sm:text-[3.4rem] lg:text-[3.3rem] xl:text-[3.7rem] 2xl:text-[4.2rem]"
          >
            Performance marketing built on{" "}
            <span className="relative inline-block whitespace-nowrap">
              <span className="relative z-10 inline-block -rotate-[1.5deg] rounded-xl bg-orange px-3 pb-1 text-ink shadow-[0_14px_30px_-14px_rgb(255_106_0/0.9)]">trust</span>,
            </span>{" "}
            transparency and{" "}
            <span className="relative inline-block">
              results
              <svg viewBox="0 0 200 14" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full text-orange" aria-hidden="true">
                <motion.path
                  d="M2 9 C 50 3, 120 3, 198 8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  initial={{ pathLength: reduce ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 0.7, ease }}
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p {...rise(0.14)} className="mt-6 max-w-[36rem] text-lg leading-[1.65] font-medium tracking-[-0.015em] text-forest/65 md:text-xl md:leading-[1.6]">
            Value Grade Agency helps brands and agencies in Nigeria run creator, influencer and affiliate campaigns they can account for. Agree what each partner will deliver, track what audiences do and see how each payment relates to the work.
          </motion.p>

          <motion.div {...rise(0.22)} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button href={links.booking} variant="primary" size="lg" arrow className="h-14 px-7 text-[17px] shadow-[0_18px_40px_-18px_rgb(255_106_0/0.9)]">
              Book a Strategy Call
            </Button>
            <Button href={links.proposal} variant="ghostDark" size="lg" className="h-14 bg-white px-7 text-[17px]">
              Request a Proposal
            </Button>
          </motion.div>

          <motion.ol {...rise(0.3)} aria-label="Our process" className="mt-10 flex items-center justify-between gap-2 border-t border-forest/10 pt-6 sm:mt-12 sm:justify-start sm:gap-3">
            {solutionSteps.map(({ key, icon: Icon, title }, i) => (
              <Fragment key={key}>
                <li className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-forest sm:gap-2 sm:text-sm">
                  <span className="grid size-6 place-items-center rounded-lg bg-forest/[0.06] text-orange-deep sm:size-7">
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                  {title}
                </li>
                {i < solutionSteps.length - 1 && (
                  <li aria-hidden="true" className="hidden text-forest/25 sm:block">
                    <ArrowRight className="size-3.5" />
                  </li>
                )}
              </Fragment>
            ))}
          </motion.ol>
        </div>

        <motion.figure
          initial={{ opacity: 0, y: reduce ? 0 : 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0.01 : 1, delay: reduce ? 0 : 0.12, ease }}
          className="min-w-0"
        >
          <HeroConsole />
          <figcaption className="mt-3 text-right text-xs font-medium text-forest/45">Illustration of a campaign record.</figcaption>
        </motion.figure>
      </div>
    </section>
  );
}
