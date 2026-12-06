"use client";

import { useActionState, useState } from "react";
import clsx from "clsx";
import { Check, LoaderCircle, Pencil } from "lucide-react";
import { saveContact, saveLead } from "@/app/admin/actions";
import { CURRENCIES, MAX_TAGS, PRIORITIES } from "@/lib/admin/lead";
import { btn } from "./ui";

const input =
  "h-10 w-full rounded-xl border border-line bg-white px-3 text-[13px] text-forest outline-none placeholder:text-forest/35 focus:border-forest/30 focus:ring-4 focus:ring-forest/[0.06]";
const label = "text-[11px] font-bold tracking-[0.08em] text-forest/50 uppercase";

// Local date as YYYY-MM-DD, `days` from `today` (itself YYYY-MM-DD in Lagos time).
const addDays = (today, days) => {
  const d = new Date(`${today}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

function SavedNote({ state, pending }) {
  if (pending) return <span className="text-[12px] text-forest/50">Saving…</span>;
  if (state?.error) return <span role="alert" className="text-[12px] font-semibold text-[#b42318]">{state.error}</span>;
  if (state?.ok)
    return (
      <span role="status" className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0b6b45]">
        <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> Saved
      </span>
    );
  return null;
}

export function LeadForm({ enquiry: e, owners, tags: knownTags, today }) {
  const [state, action, pending] = useActionState(saveLead.bind(null, e.id), null);
  const [followUp, setFollowUp] = useState(e.followUpOn || "");
  const [priority, setPriority] = useState(e.priority || "normal");

  const quick = [
    { label: "Today", value: today },
    { label: "Tomorrow", value: addDays(today, 1) },
    { label: "In 3 days", value: addDays(today, 3) },
    { label: "Next week", value: addDays(today, 7) },
  ];

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="lead-owner" className={label}>
          Owner
        </label>
        <input id="lead-owner" name="owner" list="lead-owner-options" defaultValue={e.owner} maxLength={60} placeholder="Who is handling this?" className={clsx(input, "mt-1.5")} autoComplete="off" />
        <datalist id="lead-owner-options">
          {owners.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
      </div>

      <fieldset>
        <legend className={label}>Priority</legend>
        <input type="hidden" name="priority" value={priority} />
        <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-xl bg-soft p-1">
          {PRIORITIES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPriority(p.id)}
              aria-pressed={priority === p.id}
              className={clsx("flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[12px] font-bold transition-colors", priority === p.id ? "bg-white text-forest shadow-sm" : "text-forest/55 hover:text-forest")}
            >
              <span className="size-1.5 rounded-full" style={{ background: p.color }} aria-hidden="true" />
              {p.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="lead-follow" className={label}>
            Next follow-up
          </label>
          {followUp && (
            <button type="button" onClick={() => setFollowUp("")} className="text-[11.5px] font-semibold text-forest/45 hover:text-[#b42318]">
              Clear
            </button>
          )}
        </div>
        <input id="lead-follow" name="followUpOn" type="date" value={followUp} onChange={(ev) => setFollowUp(ev.target.value)} className={clsx(input, "mt-1.5")} />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {quick.map((q) => (
            <button
              key={q.label}
              type="button"
              onClick={() => setFollowUp(q.value)}
              className={clsx("rounded-full px-2.5 py-1 text-[11.5px] font-semibold ring-1 ring-inset", followUp === q.value ? "bg-forest text-soft ring-forest" : "text-forest/65 ring-line hover:bg-soft")}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="lead-value" className={label}>
          Estimated deal value
        </label>
        <div className="mt-1.5 flex gap-1.5">
          <select name="dealCurrency" defaultValue={e.dealCurrency} aria-label="Currency" className={clsx(input, "w-[84px] shrink-0 font-semibold")}>
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input id="lead-value" name="dealValue" inputMode="decimal" defaultValue={e.dealValue ?? ""} placeholder={e.budget ? `Budget given: ${e.budget}` : "e.g. 2500000"} className={clsx(input, "tabular-nums")} />
        </div>
      </div>

      <div>
        <label htmlFor="lead-tags" className={label}>
          Tags
        </label>
        <input id="lead-tags" name="tags" list="lead-tag-options" defaultValue={(e.tags || []).join(", ")} maxLength={240} placeholder="e.g. fintech, q1-launch, referral" className={clsx(input, "mt-1.5")} autoComplete="off" />
        <datalist id="lead-tag-options">
          {knownTags.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>
        <p className="mt-1 text-[11px] text-forest/45">Separate with commas. Up to {MAX_TAGS}.</p>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
        <SavedNote state={state} pending={pending} />
        <button disabled={pending} className={clsx(btn("primary"), "ml-auto")}>
          {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />} Save lead
        </button>
      </div>
    </form>
  );
}

export function ContactEditor({ enquiry: e, creator, children }) {
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState(async (prev, formData) => {
    const result = await saveContact(e.id, prev, formData);
    if (result?.ok) setEditing(false);
    return result;
  }, null);

  const fields = [
    { name: "fullName", label: "Full name", value: e.fullName, required: true, autoComplete: "off" },
    { name: "company", label: creator ? "Channel / handle" : "Company", value: e.company },
    { name: "email", label: "Email", value: e.email, type: "email", required: true },
    { name: "phone", label: "Phone", value: e.phone, type: "tel" },
    { name: "role", label: creator ? "Platform & niche" : "Role", value: e.role },
  ];

  return (
    <section className="flex flex-col rounded-2xl border border-line/80 bg-white shadow-[0_1px_2px_rgb(1_28_19/0.04)]">
      <header className="flex min-h-14 items-center justify-between gap-3 px-5 pt-4">
        <h2 className="text-[15px] font-bold tracking-tight text-forest">Details</h2>
        {!editing ? (
          <button onClick={() => setEditing(true)} className={btn("ghost")}>
            <Pencil className="size-3.5" aria-hidden="true" /> Edit details
          </button>
        ) : (
          <SavedNote state={state} pending={pending} />
        )}
      </header>
      <div className="flex-1 px-5 pt-2 pb-5">
        {editing ? (
          <form action={action}>
            <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
              {fields.map((f) => (
                <div key={f.name}>
                  <label htmlFor={`contact-${f.name}`} className={label}>
                    {f.label}
                    {f.required && <span className="text-orange-deep"> *</span>}
                  </label>
                  <input id={`contact-${f.name}`} name={f.name} type={f.type || "text"} defaultValue={f.value || ""} required={f.required} className={clsx(input, "mt-1.5")} />
                </div>
              ))}
            </div>
            <p className="mt-4 text-[11.5px] text-forest/50">Use this to fix typos. The original message and form answers stay as submitted.</p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(false)} className={btn("secondary")}>
                Cancel
              </button>
              <button disabled={pending} className={btn("primary")}>
                {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />} Save details
              </button>
            </div>
          </form>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
