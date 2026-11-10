"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { adjustBalance, decideTopUp } from "@/app/admin/wallet-actions";
import { btn } from "./ui";

const input = "h-10 w-full rounded-lg border border-line bg-white px-3 text-[13.5px] text-forest outline-none focus:border-forest/50";

function Msg({ state }) {
  if (state?.error) return <span role="alert" className="text-[12.5px] font-semibold text-red-700">{state.error}</span>;
  if (state?.message) return <span role="status" className="text-[12.5px] font-semibold text-emerald-700">{state.message}</span>;
  return null;
}

export function TopUpDecision({ id, label }) {
  const [state, action, pending] = useActionState(decideTopUp, {});
  if (state?.ok) return <Msg state={state} />;
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <form action={action}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="decision" value="decline" />
        <button type="submit" disabled={pending} className={btn("ghost")}>Decline</button>
      </form>
      <form action={action}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="decision" value="credit" />
        <button type="submit" disabled={pending} className={btn("primary")} title="Only once the client's payment has arrived and Grade's wallet is funded">
          {pending && <Loader2 className="size-3.5 animate-spin" />} Payment received: credit {label}
        </button>
      </form>
      <Msg state={state} />
    </div>
  );
}

export function AdjustForm({ clients }) {
  const [state, action, pending] = useActionState(adjustBalance, {});
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1.4fr_0.8fr_1.4fr_auto] sm:items-end" key={state?.ok ? state.message : "f"}>
      <label className="text-[12.5px] font-bold text-forest">Client
        <select name="userId" className={`${input} mt-1`} required>
          <option value="">Choose…</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.company ? `${c.company} · ${c.name}` : c.name}</option>)}
        </select>
      </label>
      <label className="text-[12.5px] font-bold text-forest">Amount (USD)
        <input name="amount" type="number" step="0.01" placeholder="500 or -50" className={`${input} mt-1`} required />
      </label>
      <label className="text-[12.5px] font-bold text-forest">Note (client sees this)
        <input name="note" maxLength={300} placeholder="Invoice INV-104 paid" className={`${input} mt-1`} required />
      </label>
      <button type="submit" disabled={pending} className={btn("primary")}>{pending && <Loader2 className="size-3.5 animate-spin" />} Apply</button>
      <div className="sm:col-span-4"><Msg state={state} /></div>
    </form>
  );
}
