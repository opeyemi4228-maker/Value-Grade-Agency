"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { motion } from "motion/react";
import clsx from "clsx";
import { ArrowRight, Check, ChevronDown, Loader2 } from "lucide-react";
import { CAMPAIGN_OPTIONS, CONTACT_METHODS, CREATOR_SERVICE, MESSAGES, SERVICE_OPTIONS, enquiryErrors } from "@/lib/formOptions";

// Contact page forms (Website Handbook, Part 4 §4). One component, three kinds:
// proposal (campaign-planning questions), enquiry (general or creator) and callback (a
// strategy-call request, used when no scheduler is configured).
const KINDS = {
  proposal: {
    submit: "Send Proposal Request",
    success: "Thank you for sharing your brief. Our team will review it and follow up using the contact details you provided.",
  },
  enquiry: {
    submit: "Send Enquiry",
    success: "Thank you for getting in touch. The Value Grade Agency team has received your enquiry.",
  },
  callback: {
    submit: "Request a Strategy Call",
    success: "Your request has been received. We'll contact you to arrange a time.",
  },
};

const PROMPTS = {
  general: "How can we help?",
  proposal: "Tell us your objective, audience, target markets and timing.",
  creator: "Share your public profile link and tell us about your audience.",
};

const turnstileKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const inputClass = (error) =>
  clsx(
    "w-full rounded-xl border-2 bg-white px-4 py-3.5 text-[15px] font-medium text-forest placeholder:font-normal placeholder:text-forest/40 transition-colors focus:border-forest focus:outline-none",
    error ? "border-orange-deep" : "border-forest/10 hover:border-forest/25",
  );

function Field({ id, label, required, help, error, className, children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-semibold text-forest">
        {label}
        {required && <span className="text-orange-deep" aria-hidden="true"> *</span>}
      </label>
      {help && <p id={`${id}-help`} className="mt-1 text-[13px] font-medium text-forest/55">{help}</p>}
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-[13px] font-semibold text-orange-deep">
          {error}
        </p>
      )}
    </div>
  );
}

function SelectWrap({ children }) {
  return (
    <div className="relative">
      {children}
      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-forest/60" aria-hidden="true" />
    </div>
  );
}

export default function ContactForm({ kind = "enquiry", initialService = "" }) {
  const config = KINDS[kind];
  const prefix = `${kind}-`;
  const [status, setStatus] = useState("idle");
  const [summary, setSummary] = useState("");
  const [errors, setErrors] = useState({});
  const [contactMethod, setContactMethod] = useState("Email");
  const [service, setService] = useState(initialService);
  const [turnstileReady, setTurnstileReady] = useState(false);
  const startedAt = useRef(0);
  const turnstileRef = useRef(null);
  const turnstileId = useRef(null);
  const successRef = useRef(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    setService(initialService);
  }, [initialService]);

  useEffect(() => {
    if (turnstileReady && turnstileRef.current && turnstileId.current == null) {
      turnstileId.current = window.turnstile.render(turnstileRef.current, { sitekey: turnstileKey, theme: "light" });
    }
  }, [turnstileReady]);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const prompt = kind === "proposal" ? PROMPTS.proposal : service === CREATOR_SERVICE ? PROMPTS.creator : PROMPTS.general;
  const err = (name) => errors[name];
  const aria = (name, help) => ({
    "aria-invalid": Boolean(err(name)),
    "aria-describedby": [help && `${prefix}${name}-help`, err(name) && `${prefix}${name}-error`].filter(Boolean).join(" ") || undefined,
  });

  function focusFirstError(form, errs) {
    const first = Object.keys(errs)[0];
    form.elements[first]?.focus?.();
  }

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    for (const k of Object.keys(values)) if (typeof values[k] === "string") values[k] = values[k].trim();

    const clientErrors = enquiryErrors({ ...values, contactMethod });
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      setSummary(Object.keys(clientErrors).length > 1 ? MESSAGES.several : "");
      setStatus("idle");
      focusFirstError(form, clientErrors);
      return;
    }

    setStatus("loading");
    setErrors({});
    setSummary("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, contactMethod, form: kind, _t: startedAt.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        const errs = data.errors || {};
        setErrors(errs);
        setSummary(data.message || MESSAGES.failed);
        setStatus("error");
        requestAnimationFrame(() => focusFirstError(form, errs));
        if (turnstileId.current != null) window.turnstile?.reset?.(turnstileId.current);
        return;
      }
      setStatus("success");
    } catch {
      setSummary(MESSAGES.failed);
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="rounded-panel bg-white p-8 text-center outline-none sm:p-12">
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="mx-auto grid size-16 place-items-center rounded-full bg-orange text-ink"
        >
          <Check className="size-7 stroke-[2.5]" aria-hidden="true" />
        </motion.span>
        <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed font-semibold text-forest">{config.success}</p>
        <Link href="/" className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl border border-forest/15 px-5 text-base font-medium text-forest transition-colors hover:border-forest">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-panel bg-white p-6 sm:p-10">
      {turnstileKey && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setTurnstileReady(true)} />}

      <p className="text-[13px] leading-relaxed font-medium text-forest/60">
        Fields marked <span className="text-orange-deep">*</span> are required. See our{" "}
        <Link href="/privacy-policy" className="font-semibold text-forest underline decoration-orange decoration-2 underline-offset-2 hover:text-orange-deep">
          Privacy Policy
        </Link>{" "}
        for how we handle your enquiry.
      </p>

      <div className="mt-7 grid gap-6 sm:grid-cols-2">
        <Field id={`${prefix}fullName`} label="Full name" required help="Your first and last name." error={err("fullName")}>
          <input id={`${prefix}fullName`} name="fullName" autoComplete="name" className={inputClass(err("fullName"))} {...aria("fullName", true)} />
        </Field>
        <Field id={`${prefix}email`} label="Email address" required help="Use an address where we can reach you." error={err("email")}>
          <input id={`${prefix}email`} name="email" type="email" autoComplete="email" className={inputClass(err("email"))} {...aria("email", true)} />
        </Field>
        <Field id={`${prefix}company`} label="Company or organisation" help="Independent creators can leave this blank.">
          <input id={`${prefix}company`} name="company" autoComplete="organization" className={inputClass()} aria-describedby={`${prefix}company-help`} />
        </Field>
        <Field id={`${prefix}role`} label="Role or designation" help="Your role on the project.">
          <input id={`${prefix}role`} name="role" autoComplete="organization-title" className={inputClass()} aria-describedby={`${prefix}role-help`} />
        </Field>

        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-semibold text-forest">
            Preferred contact method<span className="text-orange-deep" aria-hidden="true"> *</span>
          </legend>
          <div className="mt-2 grid max-w-sm grid-cols-2 gap-2 rounded-2xl bg-soft p-1.5">
            {CONTACT_METHODS.map((m) => (
              <label key={m} className="relative cursor-pointer">
                <input type="radio" name="contactMethodChoice" value={m} checked={contactMethod === m} onChange={() => setContactMethod(m)} className="peer sr-only" />
                <span className="block rounded-xl py-3 text-center text-sm font-bold text-forest/60 transition-colors peer-checked:bg-forest peer-checked:text-soft peer-focus-visible:ring-2 peer-focus-visible:ring-orange">
                  {m}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {contactMethod === "Phone" && (
          <Field id={`${prefix}phone`} label="Phone number" required help="Include the country code." error={err("phone")} className="sm:col-span-2">
            <input id={`${prefix}phone`} name="phone" type="tel" autoComplete="tel" placeholder="+234" className={inputClass(err("phone"))} {...aria("phone", true)} />
          </Field>
        )}

        {kind !== "callback" && (
          <Field id={`${prefix}service`} label="Service interest" error={err("service")} className="sm:col-span-2">
            <SelectWrap>
            <select
              id={`${prefix}service`}
              name="service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className={clsx(inputClass(err("service")), "appearance-none pr-11")}
              {...aria("service")}
            >
              <option value="">Choose a service</option>
              {SERVICE_OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
            </SelectWrap>
          </Field>
        )}

        {kind === "proposal" && (
          <>
            <Field id={`${prefix}campaignType`} label="Campaign type" error={err("campaignType")}>
              <SelectWrap>
              <select
                id={`${prefix}campaignType`}
                name="campaignType"
                defaultValue=""
                className={clsx(inputClass(err("campaignType")), "appearance-none pr-11")}
                {...aria("campaignType")}
              >
                <option value="">Choose a campaign type</option>
                {CAMPAIGN_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
              </SelectWrap>
            </Field>
            <Field id={`${prefix}budget`} label="Estimated campaign budget" help="Enter a range and currency, if known.">
              <input id={`${prefix}budget`} name="budget" className={inputClass()} aria-describedby={`${prefix}budget-help`} />
            </Field>
          </>
        )}

        <Field
          id={`${prefix}message`}
          label="Your message"
          required
          help="A short summary is enough. Please leave out identity documents, bank details and confidential client materials."
          error={err("message")}
          className="sm:col-span-2"
        >
          <textarea id={`${prefix}message`} name="message" rows={5} placeholder={prompt} className={clsx(inputClass(err("message")), "min-h-36 resize-y")} {...aria("message", true)} />
        </Field>

        {turnstileKey && <div ref={turnstileRef} className="sm:col-span-2" />}
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <p role="alert" aria-live="assertive" className="mt-6 rounded-xl bg-orange/10 px-4 py-3 text-sm font-semibold text-orange-deep empty:hidden">
        {summary}
      </p>

      <div className="mt-8 flex justify-end border-t border-forest/8 pt-8">
        <button
          type="submit"
          disabled={status === "loading"}
          className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange px-6 text-base font-medium text-ink transition-colors duration-300 hover:bg-forest hover:text-soft disabled:opacity-70 sm:w-auto"
        >
          {status === "loading" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {status === "loading" ? "Sending…" : config.submit}
          {status !== "loading" && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}
