"use client";

// Forms for the workspace tabs: campaigns, creators, tracking, payments and wallet.
// Money forms always show a confirm step with the exact total before anything is sent.
import { useActionState, useMemo, useState } from "react";
import clsx from "clsx";
import { Check, Loader2, Plus, RefreshCw, Send, Trash2 } from "lucide-react";
import {
  addCreatorsAction, campaignLifecycleAction, createCampaignAction, quickPayAction, refreshPaymentAction,
  requestTopUpAction, sendPayoutsAction, trackMediaAction,
} from "@/app/dashboard/workspace-actions";

export const inputClass = "h-11 w-full rounded-xl border border-forest/15 bg-white px-4 text-[14.5px] font-medium text-forest outline-none focus:border-forest/50 focus:ring-4 focus:ring-forest/[0.07]";
const labelClass = "block text-[13px] font-semibold text-forest";
const primary = "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-[14px] font-semibold text-soft transition-colors hover:bg-orange hover:text-ink disabled:opacity-60";

const fmt = (n, currency = "USD") => {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n || 0);
  } catch {
    return `${currency} ${Number(n || 0).toFixed(2)}`;
  }
};

export function Note({ state }) {
  if (state?.error) return <p role="alert" className="text-[13px] font-semibold text-red-700">{state.error}</p>;
  if (state?.message) return <p role="status" className="text-[13px] font-semibold text-emerald-700">{state.message}</p>;
  return null;
}

function FieldError({ msg }) {
  return msg ? <span className="mt-1 block text-[12px] font-medium text-red-700">{msg}</span> : null;
}

function Submit({ pending, children, disabled, className }) {
  return (
    <button type="submit" disabled={pending || disabled} className={clsx(primary, className)}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

// ---- Campaigns --------------------------------------------------------------------------

export function NewCampaignForm() {
  const [state, action, pending] = useActionState(createCampaignAction, {});
  const e = state?.errors || {};
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2">
      <label className={clsx(labelClass, "sm:col-span-2")}>Campaign name
        <input name="name" required maxLength={120} placeholder="e.g. Q1 Savings Push" className={clsx(inputClass, "mt-1.5")} />
        <FieldError msg={e.name} />
      </label>
      <label className={labelClass}>Start date
        <input name="startDate" type="date" required defaultValue={today} className={clsx(inputClass, "mt-1.5")} />
        <FieldError msg={e.startDate} />
      </label>
      <label className={labelClass}>End date <span className="font-medium text-forest/45">(optional)</span>
        <input name="endDate" type="date" className={clsx(inputClass, "mt-1.5")} />
        <FieldError msg={e.endDate} />
      </label>
      <label className={clsx(labelClass, "sm:col-span-2")}>Brief <span className="font-medium text-forest/45">(optional)</span>
        <textarea name="description" rows={4} maxLength={1000} placeholder="Goal, audience, deliverables and anything creators must know." className={clsx(inputClass, "mt-1.5 h-auto py-3")} />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Submit pending={pending}><Plus className="size-4" aria-hidden="true" /> Create campaign</Submit>
        <Note state={state} />
      </div>
    </form>
  );
}

export function CampaignLifecycle({ campaignId, completed }) {
  const [state, action, pending] = useActionState(campaignLifecycleAction, {});
  const [confirm, setConfirm] = useState(false);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="campaignId" value={campaignId} />
      <input type="hidden" name="action" value={completed ? "reopen" : "complete"} />
      {confirm || completed ? (
        <>
          {!completed && <span className="text-[12.5px] font-semibold text-forest/60">Completed campaigns are read-only.</span>}
          <button type="submit" disabled={pending} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white px-3.5 text-[13px] font-semibold text-forest ring-1 ring-forest/15 hover:ring-forest/40">
            {pending && <Loader2 className="size-3.5 animate-spin" />} {completed ? "Reopen campaign" : "Confirm complete"}
          </button>
          {!completed && <button type="button" onClick={() => setConfirm(false)} className="h-10 rounded-xl px-3 text-[13px] font-semibold text-forest/55 hover:bg-forest/5">Cancel</button>}
        </>
      ) : (
        <button type="button" onClick={() => setConfirm(true)} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white px-3.5 text-[13px] font-semibold text-forest ring-1 ring-forest/15 hover:ring-forest/40">
          <Check className="size-4" aria-hidden="true" /> Mark complete
        </button>
      )}
      <Note state={state} />
    </form>
  );
}

export function AddCreatorsForm({ campaignId }) {
  const [state, action, pending] = useActionState(addCreatorsAction, {});
  return (
    <form action={action} className="space-y-3" key={state?.ok ? state.message : "form"}>
      <input type="hidden" name="campaignId" value={campaignId} />
      <label className={labelClass}>Creator emails
        <textarea name="emails" rows={3} placeholder={"ada@example.com\ntobi@example.com"} className={clsx(inputClass, "mt-1.5 h-auto py-3")} />
        <span className="mt-1 block text-[12px] font-medium text-forest/50">One per line or comma separated, up to 100. Creators don&apos;t need an account to be tracked.</span>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Submit pending={pending}><Plus className="size-4" aria-hidden="true" /> Add creators</Submit>
        <Note state={state} />
      </div>
    </form>
  );
}

// ---- Tracking ---------------------------------------------------------------------------

export function TrackForm({ campaigns, defaultCampaign }) {
  const [state, action, pending] = useActionState(trackMediaAction, {});
  const e = state?.errors || {};
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2" key={state?.ok ? state.message : "form"}>
      <label className={labelClass}>Campaign
        <select name="campaignId" defaultValue={defaultCampaign || campaigns[0]?.id} className={clsx(inputClass, "mt-1.5")}>
          {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <FieldError msg={e.campaignId} />
      </label>
      <label className={labelClass}>Creator email
        <input name="email" type="email" required placeholder="creator@example.com" className={clsx(inputClass, "mt-1.5")} />
        <FieldError msg={e.email} />
      </label>
      <label className={clsx(labelClass, "sm:col-span-2")}>Post or account link
        <input name="url" type="url" required placeholder="https://www.tiktok.com/@creator  or a single post link" className={clsx(inputClass, "mt-1.5")} />
        <span className={clsx("mt-1 block text-[12px] font-medium", e.url ? "text-red-700" : "text-forest/50")}>{e.url || "Paste an account to track every new post automatically, or one post link."}</span>
      </label>
      <label className={labelClass}>Count views for <span className="font-medium text-forest/45">(per post)</span>
        <div className="mt-1.5 flex gap-2">
          <select name="window" defaultValue="" className={inputClass}>
            <option value="">Campaign default</option>
            {[7, 14, 30, 60, 90].map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select name="unit" defaultValue="DAYS" className={clsx(inputClass, "w-32")}>
            <option value="DAYS">days</option>
            <option value="MONTHS">months</option>
          </select>
        </div>
        <FieldError msg={e.window} />
      </label>
      <label className={labelClass}>Start tracking from <span className="font-medium text-forest/45">(optional)</span>
        <input name="startDate" type="date" className={clsx(inputClass, "mt-1.5")} />
        <FieldError msg={e.startDate} />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Submit pending={pending}><Plus className="size-4" aria-hidden="true" /> Start tracking</Submit>
        <Note state={state} />
      </div>
    </form>
  );
}

// ---- Quick pay --------------------------------------------------------------------------

// campaigns: [{ id, name, creators: [{ id, name, email }] }]
export function QuickPayForm({ campaigns, staff, currencies = ["USD"], balance, defaults = {} }) {
  const [state, action, pending] = useActionState(quickPayAction, {});
  const [campaignId, setCampaignId] = useState(defaults.campaignId || campaigns[0]?.id || "");
  const [ccrId, setCcrId] = useState(defaults.ccrId || "");
  const [currency, setCurrency] = useState("USD");
  const [items, setItems] = useState([{ key: 1, description: "", amount: "" }]);
  const [review, setReview] = useState(false);

  const creators = useMemo(() => campaigns.find((c) => c.id === campaignId)?.creators || [], [campaigns, campaignId]);
  const creator = creators.find((c) => c.id === ccrId);
  const total = items.reduce((t, i) => t + (Number(i.amount) > 0 ? Number(i.amount) : 0), 0);
  const overBalance = !staff && balance != null && total > balance;
  const valid = campaignId && creator && total > 0 && items.every((i) => i.amount === "" || Number(i.amount) > 0);

  if (state?.ok) {
    return (
      <div className="space-y-4">
        <Note state={state} />
        <button type="button" onClick={() => window.location.reload()} className={primary}>Make another payment</button>
      </div>
    );
  }

  const update = (key, field, value) => setItems((list) => list.map((i) => (i.key === key ? { ...i, [field]: value } : i)));

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>Campaign
          <select name="campaignId" value={campaignId} onChange={(e) => { setCampaignId(e.target.value); setCcrId(""); setReview(false); }} className={clsx(inputClass, "mt-1.5")}>
            {campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className={labelClass}>Creator
          <select name="ccrId" value={ccrId} onChange={(e) => { setCcrId(e.target.value); setReview(false); }} className={clsx(inputClass, "mt-1.5")} required>
            <option value="">{creators.length ? "Choose a creator" : "No creators on this campaign yet"}</option>
            {creators.map((c) => <option key={c.id} value={c.id}>{c.name}{c.email && c.name !== c.email ? ` · ${c.email}` : ""}</option>)}
          </select>
        </label>
      </div>

      <fieldset>
        <legend className={labelClass}>Line items</legend>
        <div className="mt-1.5 space-y-2">
          {items.map((i, n) => (
            <div key={i.key} className="flex gap-2">
              <input name="description" value={i.description} onChange={(e) => update(i.key, "description", e.target.value)} maxLength={255} placeholder={n === 0 ? "e.g. Event appearance fee" : "Description"} aria-label={`Line ${n + 1} description`} className={clsx(inputClass, "flex-1")} />
              <input name="amount" value={i.amount} onChange={(e) => { update(i.key, "amount", e.target.value); setReview(false); }} inputMode="decimal" type="number" min="0.01" step="0.01" placeholder="0.00" aria-label={`Line ${n + 1} amount`} className={clsx(inputClass, "w-32 text-right tabular-nums")} />
              {items.length > 1 && (
                <button type="button" onClick={() => setItems((l) => l.filter((x) => x.key !== i.key))} className="grid size-11 shrink-0 place-items-center rounded-xl text-forest/45 hover:bg-red-50 hover:text-red-700" aria-label={`Remove line ${n + 1}`}>
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          ))}
        </div>
        {items.length < 20 && (
          <button type="button" onClick={() => setItems((l) => [...l, { key: Date.now(), description: "", amount: "" }])} className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#9A3412] hover:underline">
            <Plus className="size-3.5" aria-hidden="true" /> Add line
          </button>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl bg-forest/[0.03] px-4 py-3">
        {staff ? (
          <label className="flex items-center gap-2 text-[13px] font-semibold text-forest">Currency
            <select name="currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className="h-9 rounded-lg border border-forest/15 bg-white px-2 text-[13px]">
              {currencies.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        ) : (
          <input type="hidden" name="currency" value="USD" />
        )}
        {staff && (
          <label className="flex items-center gap-2 text-[13px] font-medium text-forest/75">
            <input type="checkbox" name="requireApproval" className="size-4 accent-[#002F1F]" /> Send for approval first
          </label>
        )}
        <label className="flex items-center gap-2 text-[13px] font-medium text-forest/75">
          <input type="checkbox" name="confirmHigh" defaultChecked={state?.needsConfirm} className="size-4 accent-[#002F1F]" /> Confirm high-value payment
        </label>
        <p className="ml-auto text-[14px] font-semibold text-forest">Total <span className="ml-1 text-[1.15rem] tabular-nums">{fmt(total, currency)}</span></p>
      </div>
      {overBalance && <p className="text-[13px] font-semibold text-red-700">This is more than your balance of {fmt(balance)}. Request a top-up from the Wallet page.</p>}

      {review ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-orange/40 bg-orange/[0.06] p-4">
          <p className="text-[14px] font-semibold text-forest">Pay {fmt(total, currency)} to {creator?.name}? {staff ? "This is paid from VGA's wallet." : "This is taken from your VGA balance."}</p>
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={() => setReview(false)} className="h-11 rounded-xl px-4 text-[13.5px] font-semibold text-forest/60 hover:bg-forest/5">Back</button>
            <Submit pending={pending}><Send className="size-4" aria-hidden="true" /> Confirm and pay</Submit>
          </div>
        </div>
      ) : (
        <button type="button" disabled={!valid || overBalance} onClick={() => setReview(true)} className={primary}>Review payment</button>
      )}
      <Note state={state} />
    </form>
  );
}

// ---- Send calculated payouts ------------------------------------------------------------

// rows: [{ id, name, email, total, currency, ready, message }]
export function SendPayoutsForm({ campaignId, rows, staff, balance }) {
  const [state, action, pending] = useActionState(sendPayoutsAction, {});
  const readyRows = rows.filter((r) => r.ready);
  const [selected, setSelected] = useState(() => new Set(readyRows.map((r) => r.id)));
  const [review, setReview] = useState(false);
  const chosen = readyRows.filter((r) => selected.has(r.id));
  const total = chosen.reduce((t, r) => t + r.total, 0);
  const currency = chosen[0]?.currency || "USD";
  const overBalance = !staff && balance != null && total > balance;
  const toggle = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  if (state?.ok && !state.error) return <Note state={state} />;

  return (
    <form action={action}>
      <input type="hidden" name="campaignId" value={campaignId} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-forest/[0.06] bg-forest/[0.015] text-[12px] font-medium text-muted">
              <th className="w-10 px-5 py-2.5"><span className="sr-only">Select</span></th>
              <th className="px-2 py-2.5 font-medium">Creator</th>
              <th className="px-5 py-2.5 font-medium">Status</th>
              <th className="px-5 py-2.5 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-forest/[0.05]">
            {rows.map((r) => (
              <tr key={r.id} className={r.ready ? "" : "text-forest/45"}>
                <td className="px-5 py-3">
                  <input type="checkbox" name="ccr" value={r.id} disabled={!r.ready} checked={r.ready && selected.has(r.id)} onChange={() => { toggle(r.id); setReview(false); }} className="size-4 accent-[#002F1F]" aria-label={`Pay ${r.name}`} />
                </td>
                <td className="px-2 py-3"><span className="font-semibold text-forest">{r.name}</span>{r.email && r.email !== r.name && <span className="block text-[12px] text-forest/45">{r.email}</span>}</td>
                <td className="px-5 py-3 text-[12.5px]">{r.message}</td>
                <td className="px-5 py-3 text-right font-semibold tabular-nums">{fmt(r.total, r.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-forest/[0.06] px-5 py-4">
        <label className="flex items-center gap-2 text-[13px] font-medium text-forest/75">
          <input type="checkbox" name="confirmHigh" className="size-4 accent-[#002F1F]" /> Confirm high-value payouts
        </label>
        <p className="ml-auto text-[14px] font-semibold text-forest">{chosen.length} selected · <span className="tabular-nums">{fmt(total, currency)}</span></p>
        {review ? (
          <>
            <button type="button" onClick={() => setReview(false)} className="h-11 rounded-xl px-4 text-[13.5px] font-semibold text-forest/60 hover:bg-forest/5">Back</button>
            <Submit pending={pending}><Send className="size-4" aria-hidden="true" /> Confirm: pay {fmt(total, currency)}</Submit>
          </>
        ) : (
          <button type="button" disabled={!chosen.length || overBalance} onClick={() => setReview(true)} className={primary}>Review payouts</button>
        )}
      </div>
      <div className="px-5 pb-4">
        {overBalance && <p className="text-[13px] font-semibold text-red-700">This is more than your balance of {fmt(balance)}. Request a top-up from the Wallet page.</p>}
        <Note state={state} />
      </div>
    </form>
  );
}

export function RefreshPayment({ paymentId }) {
  const [state, action, pending] = useActionState(refreshPaymentAction, {});
  return (
    <form action={action} className="inline-flex flex-col items-end gap-1">
      <input type="hidden" name="paymentId" value={paymentId} />
      <button type="submit" disabled={pending} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-forest ring-1 ring-forest/15 hover:bg-forest hover:text-soft">
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />} Check status
      </button>
      <Note state={state} />
    </form>
  );
}

// ---- Wallet -----------------------------------------------------------------------------

export function TopUpForm() {
  const [state, action, pending] = useActionState(requestTopUpAction, {});
  return (
    <form action={action} className="space-y-4" key={state?.ok ? state.message : "form"}>
      <label className={labelClass}>Amount (USD)
        <input name="amount" type="number" min="10" step="0.01" required placeholder="5000" className={clsx(inputClass, "mt-1.5 tabular-nums")} />
      </label>
      <label className={labelClass}>Note <span className="font-medium text-forest/45">(optional)</span>
        <textarea name="note" rows={2} maxLength={500} placeholder="PO number, campaign, or billing contact" className={clsx(inputClass, "mt-1.5 h-auto py-3")} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Submit pending={pending}>Request top-up</Submit>
        <Note state={state} />
      </div>
    </form>
  );
}
