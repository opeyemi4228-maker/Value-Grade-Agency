"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import clsx from "clsx";
import { Cookie, X } from "lucide-react";
import { OPEN_SETTINGS_EVENT, readConsent, saveConsent } from "@/lib/consent";
import { hasOptionalTools, optionalCategories } from "@/lib/cookies";

// Wording from the Website Handbook, Part 3 ("Cookie consent banner" and "Cookie settings panel").
// The banner appears only when an optional tool is configured; Cookie Settings in the footer
// always reopens the panel.
const NONE = { analytics: false };
const ALL = { analytics: true };

function Toggle({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={clsx(
        "relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 disabled:cursor-not-allowed",
        checked ? "bg-forest" : "bg-forest/15",
        disabled && "opacity-60",
      )}
    >
      <span className={clsx("absolute top-1 left-1 grid size-5 place-items-center rounded-full bg-white shadow transition-transform duration-300", checked && "translate-x-5")}>
        {checked && <span className="size-1.5 rounded-full bg-orange" />}
      </span>
    </button>
  );
}

const btn = "inline-flex h-11 flex-1 basis-auto items-center justify-center rounded-xl px-3 text-[13px] font-medium whitespace-nowrap transition-colors duration-300 sm:h-12 sm:px-5 sm:text-sm";

export default function CookieConsent() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [customise, setCustomise] = useState(false);
  const [prefs, setPrefs] = useState(NONE);
  const panel = useRef(null);

  useEffect(() => {
    const saved = readConsent();
    if (saved) setPrefs({ analytics: saved.analytics });
    else if (hasOptionalTools) setOpen(true);

    const reopen = () => {
      const current = readConsent();
      if (current) setPrefs({ analytics: current.analytics });
      setCustomise(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, reopen);
  }, []);

  useEffect(() => {
    if (open) panel.current?.focus({ preventScroll: true });
  }, [open, customise]);

  const decide = (choice) => {
    saveConsent(choice);
    setPrefs(choice);
    setOpen(false);
    setCustomise(false);
  };

  const close = () => {
    setOpen(false);
    setCustomise(false);
  };

  const tools = optionalCategories.map((c) => c.provider).join(" and ");
  const purposes = optionalCategories.map((c) => c.purpose).join(" and to ");
  const canClose = !hasOptionalTools || Boolean(readConsent());

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panel}
          tabIndex={-1}
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-title"
          aria-describedby="cookie-body"
          initial={reduce ? false : { opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 32 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-3 bottom-3 z-[70] max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-3xl border border-forest/10 bg-white text-forest shadow-[0_30px_80px_-20px_rgb(1_28_19/0.45)] outline-none sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[30rem]"
        >
          <div className="h-1 bg-gradient-to-r from-forest via-emerald to-orange" aria-hidden="true" />
          <div className="p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-forest text-orange sm:size-10">
                  <Cookie className="size-5" aria-hidden="true" />
                </span>
                <h2 id="cookie-title" className="text-lg leading-7 font-semibold tracking-[-0.02em] sm:text-xl">
                  {customise ? "Choose which cookies to allow" : "Your cookie choices"}
                </h2>
              </div>
              {customise && canClose && (
                <button type="button" onClick={close} aria-label="Close cookie settings" className="grid size-9 place-items-center rounded-full text-forest/50 transition-colors hover:bg-soft hover:text-forest">
                  <X className="size-4" />
                </button>
              )}
            </div>

            {customise ? (
              <>
                <ul id="cookie-body" className="mt-5 divide-y divide-forest/8 rounded-2xl border border-forest/10 bg-soft/60">
                  <li className="flex items-center gap-4 px-4 py-3 sm:py-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold">Necessary cookies <span className="font-semibold text-forest/50">· Always active</span></p>
                      <p className="mt-0.5 text-[13px] leading-snug text-forest/60">These support website security, form protection and remembering your cookie choices.</p>
                    </div>
                    <Toggle label="Necessary cookies" checked disabled onChange={() => {}} />
                  </li>
                  {optionalCategories.map((c) => (
                    <li key={c.key} className="flex items-center gap-4 px-4 py-3 sm:py-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold">{c.title} <span className="font-semibold text-forest/50">· Off until selected</span></p>
                        <p className="mt-0.5 text-[13px] leading-snug text-forest/60">{c.provider} uses these tools to {c.purpose}.</p>
                      </div>
                      <Toggle label={`${c.title} cookies`} checked={Boolean(prefs[c.key])} onChange={(v) => setPrefs((p) => ({ ...p, [c.key]: v }))} />
                    </li>
                  ))}
                </ul>
                {!hasOptionalTools && (
                  <p className="mt-4 text-[13px] leading-relaxed font-medium text-forest/65">This website currently uses only necessary tools, so there is nothing to switch on or off.</p>
                )}
              </>
            ) : (
              <p id="cookie-body" className="mt-3 text-sm leading-relaxed font-medium text-forest/70 sm:mt-4 sm:text-[15px]">
                Value Grade Agency uses necessary cookies to keep this website working. With your permission, we also use {tools} to {purposes}. You can change your choice at any time in Cookie Settings.
              </p>
            )}

            <p className="mt-3 text-sm">
              <Link href="/cookie-policy" className="font-semibold text-forest underline decoration-orange decoration-2 underline-offset-4 hover:text-orange-deep">
                Read our Cookie Policy
              </Link>
            </p>

            <div className="mt-5 flex flex-wrap gap-2 sm:mt-6 sm:gap-2.5">
              {customise ? (
                hasOptionalTools ? (
                  <>
                    <button type="button" onClick={() => decide(prefs)} className={clsx(btn, "bg-forest text-soft hover:bg-ink")}>
                      Save My Choices
                    </button>
                    <button type="button" onClick={() => decide(NONE)} className={clsx(btn, "border-2 border-forest text-forest hover:bg-forest hover:text-soft")}>
                      Reject Optional Cookies
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={close} className={clsx(btn, "bg-forest text-soft hover:bg-ink")}>
                    Close
                  </button>
                )
              ) : (
                <>
                  <button type="button" onClick={() => decide(ALL)} className={clsx(btn, "bg-forest text-soft hover:bg-ink")}>
                    Accept Optional Cookies
                  </button>
                  <button type="button" onClick={() => decide(NONE)} className={clsx(btn, "border-2 border-forest text-forest hover:bg-forest hover:text-soft")}>
                    Reject Optional Cookies
                  </button>
                  <button type="button" onClick={() => setCustomise(true)} className={clsx(btn, "border-2 border-forest/20 text-forest hover:border-forest")}>
                    Manage Choices
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
