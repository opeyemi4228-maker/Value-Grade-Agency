"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useDragControls, useReducedMotion } from "motion/react";
import clsx from "clsx";
import { ArrowUpRight, CalendarDays, Mail, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { LogoMark } from "./Logo";
import { CONSENT_EVENT, readConsent } from "@/lib/consent";
import { hasOptionalTools } from "@/lib/cookies";
import { links, site } from "@/lib/site";

const IDLE_MS = 20000; // show the nudge after 20s without scrolling, typing or moving
const DISMISS_KEY = "vga-help-dismissed";
// Room for a floating panel. Smaller or shorter screens get a bottom sheet instead.
// Keep in sync with the `pop` variant in app/globals.css.
const POP_QUERY = "(min-width: 640px) and (min-height: 600px)";
const EASE = [0.22, 1, 0.36, 1];

const actions = [
  { href: links.booking, icon: CalendarDays, title: "Book a Strategy Call", body: "Talk through your audience and objective", primary: true },
  { href: links.proposal, icon: Send, title: "Request a Proposal", body: "Share your brief, markets and timing" },
  { href: links.creatorEnquiry, icon: Sparkles, title: "Send a Creator Enquiry", body: "Introduce yourself and your audience" },
  site.whatsapp && { href: site.whatsapp, icon: MessageCircle, title: "Chat on WhatsApp", body: "Send the team a message", external: true },
  { href: `mailto:${site.email}`, icon: Mail, title: "Email us", body: site.email, external: true },
].filter(Boolean);

const storage = {
  get: () => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  },
  set: () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {}
  },
};

function useMedia(query) {
  return useSyncExternalStore(
    useCallback(
      (onChange) => {
        const mql = window.matchMedia(query);
        mql.addEventListener("change", onChange);
        return () => mql.removeEventListener("change", onChange);
      },
      [query],
    ),
    () => window.matchMedia(query).matches,
    () => true,
  );
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function HelpNudge() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const isPop = useMedia(POP_QUERY);
  const isSheet = !isPop;
  const drag = useDragControls();
  const [ready, setReady] = useState(false); // waits until the cookie choice is made
  const [bubble, setBubble] = useState(false);
  const [open, setOpen] = useState(false);
  const timer = useRef();
  const panelRef = useRef(null);
  const launcherRef = useRef(null);

  useEffect(() => {
    if (!hasOptionalTools || readConsent()) setReady(true);
    const onConsent = () => setReady(true);
    window.addEventListener(CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(CONSENT_EVENT, onConsent);
  }, []);

  // Idle detection: any activity restarts the countdown. Shown at most once per session.
  useEffect(() => {
    if (!ready || open || storage.get()) return;
    const restart = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setBubble(true), IDLE_MS);
    };
    const events = ["pointermove", "scroll", "keydown", "touchstart"];
    events.forEach((e) => window.addEventListener(e, restart, { passive: true }));
    restart();
    return () => {
      clearTimeout(timer.current);
      events.forEach((e) => window.removeEventListener(e, restart));
    };
  }, [ready, open, pathname]);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => launcherRef.current?.focus({ preventScroll: true }));
  }, []);

  // While open: Escape closes, Tab stays inside the sheet, a click outside the floating panel closes it.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus({ preventScroll: true });

    const onKey = (e) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !isSheet || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const onPointer = (e) => {
      if (panelRef.current?.contains(e.target) || launcherRef.current?.contains(e.target)) return;
      close(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, isSheet, close]);

  // The sheet is modal: stop the page behind it scrolling.
  useEffect(() => {
    if (!open || !isSheet) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [open, isSheet]);

  const dismissBubble = () => {
    setBubble(false);
    storage.set();
  };

  const toggle = () => {
    if (open) close();
    else setOpen(true);
    if (bubble) dismissBubble();
  };

  if (!ready || pathname === "/contact") return null;

  const fade = reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };
  const pop = reduce ? {} : { initial: { opacity: 0, y: 12, scale: 0.96 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 12, scale: 0.96 } };
  const panelMotion = reduce ? fade : isSheet ? { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } } : pop;

  return (
    <>
      <AnimatePresence>
        {open && isSheet && (
          <motion.div
            key="help-backdrop"
            {...fade}
            transition={{ duration: 0.25 }}
            onClick={() => close()}
            className="fixed inset-0 z-[60] bg-ink/50 backdrop-blur-[2px]"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key={isSheet ? "help-sheet" : "help-pop"}
            ref={panelRef}
            {...panelMotion}
            transition={{ duration: isSheet ? 0.4 : 0.3, ease: EASE }}
            drag={isSheet && !reduce ? "y" : false}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 500) close();
            }}
            role="dialog"
            aria-modal={isSheet || undefined}
            aria-labelledby="help-title"
            id="help-panel"
            tabIndex={-1}
            className={clsx(
              "fixed z-[61] flex flex-col overflow-hidden bg-white text-forest outline-none",
              // Bottom sheet: phones, and short screens such as phones in landscape.
              "inset-x-0 bottom-0 mx-auto max-h-[92dvh] w-full max-w-md rounded-t-[28px] shadow-[0_-20px_60px_-20px_rgb(1_28_19/0.45)] short:max-w-2xl",
              // Floating panel above the launcher (which sits higher while the mobile "Book a call" bar shows, below lg).
              "pop:inset-x-auto pop:right-6 pop:bottom-[10.25rem] pop:mx-0 pop:max-h-[calc(100dvh-12rem)] pop:w-[22.5rem] pop:origin-bottom-right pop:rounded-3xl pop:shadow-[0_30px_80px_-20px_rgb(1_28_19/0.5)] lg:pop:bottom-[6.25rem] lg:pop:max-h-[min(40rem,calc(100dvh-8rem))]",
            )}
          >
            <div
              onPointerDown={(e) => isSheet && !e.target.closest("button") && drag.start(e)}
              className={clsx("relative shrink-0 overflow-hidden bg-forest text-soft", isSheet && "touch-none")}
            >
              <div className="grid-lines-orange corner-mask pointer-events-none absolute inset-0" aria-hidden="true" />
              {/* Drag handle (sheet only) */}
              <div className="relative flex justify-center pt-2.5 pop:hidden" aria-hidden="true">
                <span className="h-1 w-10 rounded-full bg-soft/30" />
              </div>
              <div className="relative flex items-center gap-3.5 px-5 pt-3 pb-5 short:pt-1 short:pb-3 pop:px-6 pop:pt-6 pop:pb-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white ring-2 ring-orange short:size-9 pop:size-12">
                  <LogoMark className="h-4 w-auto short:h-3.5 pop:h-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id="help-title" className="text-lg leading-6 font-semibold tracking-[-0.02em] pop:text-xl pop:leading-7">
                    How can we help?
                  </h2>
                  <p className="mt-0.5 text-[13px] leading-5 font-medium text-soft/70 short:hidden pop:text-sm">Pick an option and we&apos;ll take it from there.</p>
                </div>
                <button
                  type="button"
                  onClick={() => close()}
                  aria-label="Close"
                  className="-mr-1.5 grid size-11 shrink-0 place-items-center self-start rounded-full text-soft/70 transition-colors hover:bg-soft/10 hover:text-soft focus-visible:outline-2 focus-visible:outline-orange short:self-center"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            <ul className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] gap-1.5 overflow-y-auto overscroll-contain p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] short:grid-cols-2 pop:pb-3">
              {actions.map(({ href, icon: Icon, title, body, primary, external }) => {
                const isExternal = external || /^https?:\/\//.test(href);
                const props = isExternal && !href.startsWith("mailto:") ? { target: "_blank", rel: "noopener noreferrer" } : {};
                const Tag = isExternal ? "a" : Link;
                return (
                  <li key={title}>
                    <Tag
                      href={href}
                      {...props}
                      onClick={() => close(false)}
                      className={clsx(
                        "group flex min-h-16 items-center gap-3.5 rounded-2xl p-3 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange active:scale-[0.99]",
                        primary ? "bg-orange/10 hover:bg-orange/20" : "hover:bg-soft",
                      )}
                    >
                      <span className={clsx("grid size-11 shrink-0 place-items-center rounded-xl pop:size-10", primary ? "bg-orange text-ink" : "bg-forest text-orange")}>
                        <Icon className="size-5 pop:size-4.5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] leading-5 font-bold pop:text-sm">{title}</span>
                        <span className="mt-0.5 block truncate text-[13px] leading-5 text-forest/60 pop:text-[12.5px]">{body}</span>
                      </span>
                      <ArrowUpRight className="size-4 shrink-0 text-forest/30 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-orange" aria-hidden="true" />
                    </Tag>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher. Sits above the mobile "Book a call" bar below lg. */}
      <div
        className={clsx(
          "fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-end gap-3 transition-opacity duration-200 sm:right-6 lg:bottom-6",
          open && isSheet && "pointer-events-none opacity-0",
        )}
      >
        <AnimatePresence>
          {bubble && !open && (
            <motion.div
              {...pop}
              transition={{ duration: 0.35 }}
              className="relative mr-2 max-w-[min(17rem,calc(100vw-3rem))] rounded-2xl bg-forest py-3.5 pr-11 pl-4 text-[15px] leading-snug font-semibold text-soft shadow-[0_20px_50px_-15px_rgb(1_28_19/0.6)] ring-1 ring-soft/15"
              role="status"
            >
              <button type="button" onClick={toggle} className="text-left">
                Still there? I can help you get started!
              </button>
              <button type="button" onClick={dismissBubble} aria-label="Dismiss" className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full text-soft/60 transition-colors hover:text-soft">
                <X className="size-4" />
              </button>
              <span className="absolute right-7 -bottom-1.5 size-3 rotate-45 bg-forest" aria-hidden="true" />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          ref={launcherRef}
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls="help-panel"
          aria-haspopup="dialog"
          aria-label={open ? "Close help" : "Need help? Open quick options"}
          initial={reduce ? false : { opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.6 }}
          className="relative grid size-14 place-items-center rounded-full bg-white shadow-[0_16px_40px_-12px_rgb(1_28_19/0.55)] ring-[3px] ring-orange transition-transform duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange sm:size-16"
        >
          {open ? <X className="size-6 text-forest" aria-hidden="true" /> : <LogoMark className="h-4.5 w-auto sm:h-5" />}
          <span className="absolute right-0 bottom-0 size-4 rounded-full border-[3px] border-white bg-emerald-500 sm:bottom-0.5" aria-hidden="true" />
        </motion.button>
      </div>
    </>
  );
}
