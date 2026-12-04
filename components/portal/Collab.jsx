"use client";

// Client pieces for approvals in bulk, payout disputes and the campaign brief.
import { useActionState, useState } from "react";
import clsx from "clsx";
import { Check, Loader2, PencilLine, Send, X } from "lucide-react";
import { closeDispute, decidePayoutsBulk, replyDispute } from "@/app/dashboard/actions";
import { saveBriefAction } from "@/app/dashboard/workspace-actions";
import { ApprovalButtons } from "./Actions";
import Markdown from "./Markdown";
import { formatCurrencyTotals } from "@/lib/currency-totals";

function Note({ state }) {
  if (state?.error) return <p role="alert" className="text-[12.5px] font-semibold text-red-700">{state.error}</p>;
  if (state?.message) return <p role="status" className="text-[12.5px] font-semibold text-emerald-700">{state.message}</p>;
  return null;
}

const field = "w-full rounded-xl border border-forest/15 bg-white px-4 py-3 text-[14px] font-medium text-forest outline-none focus:border-forest/50 focus:ring-4 focus:ring-forest/[0.07]";

// ---- Approvals: pick several, approve or reject them together ---------------------------

export function PendingApprovals({ items, canDecide = true }) {
  const [selected, setSelected] = useState(() => new Set());
  const [confirm, setConfirm] = useState(null);
  const [state, action, pending] = useActionState(decidePayoutsBulk, {});
  const all = items.length > 0 && selected.size === items.length;
  const chosen = items.filter((a) => selected.has(a.id));
  const total = formatCurrencyTotals(chosen);
  const toggle = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  return (
    <>
      {canDecide && items.length > 1 && (
        <div className="flex flex-col gap-3 border-b border-forest/[0.06] bg-forest/[0.02] px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-2.5 text-[13px] font-semibold text-forest">
            <input type="checkbox" checked={all} onChange={() => setSelected(all ? new Set() : new Set(items.map((a) => a.id)))} className="size-4 accent-[#002F1F]" />
            {selected.size ? `${selected.size} selected · ${total}` : "Select all"}
          </label>
          {selected.size > 0 && (
            confirm ? (
              <form action={action} onSubmit={() => setTimeout(() => { setConfirm(null); setSelected(new Set()); })} className="flex flex-wrap items-center gap-2">
                {chosen.map((a) => <input key={a.id} type="hidden" name="approvalId" value={a.id} />)}
                <input type="hidden" name="decision" value={confirm} />
                {confirm === "reject" && <input name="note" maxLength={500} placeholder="Reason (optional)" aria-label="Rejection reason" className="h-9 w-48 rounded-lg border border-forest/15 bg-white px-3 text-[13px] outline-none focus:border-forest/50" />}
                <span className="text-[12.5px] font-semibold text-forest/65">{confirm === "approve" ? `Pay ${chosen.length} creator${chosen.length === 1 ? "" : "s"} ${total}?` : `Reject ${chosen.length}?`}</span>
                <button type="submit" disabled={pending} className={clsx("inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold", confirm === "approve" ? "bg-forest text-soft" : "bg-red-600 text-white")}>
                  {pending && <Loader2 className="size-3.5 animate-spin" />} Confirm
                </button>
                <button type="button" onClick={() => setConfirm(null)} className="h-9 rounded-lg px-3 text-[13px] font-semibold text-forest/60 hover:bg-forest/5">Cancel</button>
              </form>
            ) : (
              <div className="flex gap-2">
                <button type="button" onClick={() => setConfirm("reject")} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-3 text-[13px] font-semibold text-forest ring-1 ring-forest/15 hover:text-red-700 hover:ring-red-300"><X className="size-3.5" aria-hidden="true" /> Reject selected</button>
                <button type="button" onClick={() => setConfirm("approve")} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-orange px-3 text-[13px] font-semibold text-ink hover:bg-forest hover:text-soft"><Check className="size-3.5" aria-hidden="true" /> Approve selected</button>
              </div>
            )
          )}
        </div>
      )}
      {(state?.error || state?.message) && <div className="border-b border-forest/[0.06] px-5 py-3"><Note state={state} /></div>}
      <ul className="divide-y divide-forest/[0.05]">
        {items.map((a) => (
          <li key={a.id} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              {canDecide && items.length > 1 && <input type="checkbox" checked={selected.has(a.id)} onChange={() => toggle(a.id)} aria-label={`Select ${a.creatorName}`} className="mt-1 size-4 shrink-0 accent-[#002F1F]" />}
              <div>
                <p className="text-[15px] font-semibold text-forest">{a.creatorName} <span className="font-semibold tabular-nums">· {a.amountText}</span></p>
                <p className="text-[12.5px] font-medium text-forest/55">{a.description || "Campaign payout"} · requested {a.requested}</p>
              </div>
            </div>
            {canDecide ? <ApprovalButtons approvalId={a.id} label={a.amountText} /> : <span className="text-[12.5px] font-semibold text-forest/50">Waiting for a decision</span>}
          </li>
        ))}
      </ul>
    </>
  );
}

// ---- Disputes ------------------------------------------------------------------------------

export function DisputeReply({ disputeId }) {
  const [state, action, pending] = useActionState(replyDispute, {});
  const [text, setText] = useState("");
  return (
    <form action={action} onSubmit={() => setTimeout(() => setText(""))} className="space-y-3">
      <input type="hidden" name="disputeId" value={disputeId} />
      <label className="block text-[13px] font-semibold text-forest">Reply to the creator
        <textarea name="body" rows={4} maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} required placeholder="Explain what you checked and what happens next." className={clsx(field, "mt-1.5 resize-y")} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending || text.trim().length < 2} className="inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-[13.5px] font-semibold text-soft hover:bg-orange hover:text-ink disabled:opacity-50">
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Send reply
        </button>
        <span className="text-[12px] font-medium text-forest/45">{text.length.toLocaleString("en-GB")} / 5,000 · the creator is emailed</span>
        <Note state={state} />
      </div>
    </form>
  );
}

export function DisputeClose({ disputeId }) {
  const [state, action, pending] = useActionState(closeDispute, {});
  const [outcome, setOutcome] = useState("resolved");
  if (state?.ok) return <Note state={state} />;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="disputeId" value={disputeId} />
      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="sr-only">Outcome</legend>
        {[
          ["resolved", "Resolve", "The creator was right, or it's been fixed."],
          ["rejected", "Reject", "The payout was correct. Tell them why."],
        ].map(([id, label, hint]) => (
          <label key={id} className={clsx("cursor-pointer rounded-xl border p-3 transition-colors", outcome === id ? "border-forest bg-white shadow-[0_0_0_1px_var(--color-forest)]" : "border-forest/12 bg-white hover:border-forest/30")}>
            <input type="radio" name="outcome" value={id} checked={outcome === id} onChange={() => setOutcome(id)} className="sr-only" />
            <span className="block text-[13.5px] font-semibold text-forest">{label}</span>
            <span className="block text-[12px] font-medium text-forest/55">{hint}</span>
          </label>
        ))}
      </fieldset>
      <label className="block text-[13px] font-semibold text-forest">{outcome === "rejected" ? "Reason (required)" : "Closing note (optional)"}
        <textarea name="message" rows={3} maxLength={5000} required={outcome === "rejected"} className={clsx(field, "mt-1.5 resize-y")} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={clsx("inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[13.5px] font-semibold disabled:opacity-60", outcome === "rejected" ? "bg-red-600 text-white hover:bg-red-700" : "bg-orange text-ink hover:bg-forest hover:text-soft")}>
          {pending && <Loader2 className="size-4 animate-spin" />} {outcome === "rejected" ? "Reject dispute" : "Resolve dispute"}
        </button>
        <span className="text-[12px] font-medium text-forest/45">Closes the dispute and emails the creator. No money moves.</span>
        <Note state={state} />
      </div>
    </form>
  );
}

// ---- Campaign brief ------------------------------------------------------------------------

export function BriefEditor({ campaignId, markdown, revisionId, canEdit, max }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(markdown || "");
  const [preview, setPreview] = useState(false);
  const [state, action, pending] = useActionState(async (prev, form) => {
    const result = await saveBriefAction(prev, form);
    if (result?.ok) setEditing(false);
    return result;
  }, {});

  if (!editing) {
    return (
      <div>
        {markdown ? <Markdown text={markdown} /> : <p className="text-[13.5px] font-medium text-muted">No brief yet.{canEdit ? " Add the deliverables, key messages, dos and don'ts, and deadlines creators should follow." : " Your VGA lead adds it here."}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {canEdit && (
            <button type="button" onClick={() => { setText(markdown || ""); setEditing(true); }} className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-[13px] font-semibold text-forest ring-1 ring-forest/15 hover:ring-forest/35">
              <PencilLine className="size-4" aria-hidden="true" /> {markdown ? "Edit brief" : "Write brief"}
            </button>
          )}
          <Note state={state} />
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="campaignId" value={campaignId} />
      <input type="hidden" name="baseRevisionId" value={revisionId || ""} />
      <div className="flex gap-1 rounded-lg bg-forest/[0.04] p-1 text-[12.5px] font-semibold" role="tablist">
        {[["Write", false], ["Preview", true]].map(([label, value]) => (
          <button key={label} type="button" role="tab" aria-selected={preview === value} onClick={() => setPreview(value)} className={clsx("h-8 flex-1 rounded-md", preview === value ? "bg-white text-forest shadow-sm" : "text-forest/55 hover:text-forest")}>{label}</button>
        ))}
      </div>
      {preview ? (
        <div className="min-h-48 rounded-xl border border-forest/10 bg-white p-4">{text.trim() ? <Markdown text={text} /> : <p className="text-[13px] text-muted">Nothing to preview.</p>}</div>
      ) : (
        <textarea name="markdown" rows={14} value={text} onChange={(e) => setText(e.target.value)} placeholder={"## Deliverables\n- 2 TikTok videos, 30–60 seconds\n\n## Key messages\n- …\n\n## Deadlines\n- Drafts by 5 December"} className={clsx(field, "resize-y font-mono text-[13px] leading-6")} />
      )}
      {preview && <input type="hidden" name="markdown" value={text} />}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending || text.length > max} className="inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-[13.5px] font-semibold text-soft hover:bg-orange hover:text-ink disabled:opacity-50">
          {pending && <Loader2 className="size-4 animate-spin" />} Save brief
        </button>
        <button type="button" onClick={() => setEditing(false)} className="h-10 rounded-xl px-3 text-[13.5px] font-semibold text-forest/60 hover:bg-forest/5">Cancel</button>
        <span className={clsx("text-[12px] font-medium", text.length > max ? "text-red-700" : "text-forest/45")}>{text.length.toLocaleString("en-GB")} / {max.toLocaleString("en-GB")} · Markdown: ## heading, - list, **bold**, [link](https://…)</span>
        <Note state={state} />
      </div>
    </form>
  );
}
