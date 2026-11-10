import { Wallet } from "lucide-react";
import { Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { AdjustForm, TopUpDecision } from "@/components/admin/WalletForms";
import { fmtDateTime } from "@/components/admin/format";
import { requireAdmin } from "@/lib/admin/auth";
import { query } from "@/lib/db";
import * as grade from "@/lib/grade/client";
import { money } from "@/lib/portal";

export const metadata = { title: "Wallets" };

const usd = (cents) => money(Number(cents || 0) / 100, "USD", { exact: true });

export default async function WalletsPage() {
  await requireAdmin();
  const [requests, clients, wallet] = await Promise.all([
    query(`SELECT t.*, u.name, u.company, u.email FROM topup_requests t JOIN users u ON u.id = t.user_id WHERE t.status = 'pending' ORDER BY t.created_at`),
    query(`SELECT u.id, u.name, u.company, u.email, u.can_pay,
                  COALESCE(SUM(l.amount_cents), 0)::bigint AS balance,
                  COALESCE(SUM(-l.amount_cents) FILTER (WHERE l.kind = 'debit'), 0)::bigint AS spent
           FROM users u LEFT JOIN ledger_entries l ON l.user_id = u.id
           WHERE u.type = 'client' AND NOT u.is_staff AND u.status <> 'disabled'
           GROUP BY u.id ORDER BY balance DESC, u.name`),
    grade.walletBalance().catch(() => null),
  ]);
  const owed = clients.reduce((t, c) => t + Math.max(Number(c.balance), 0), 0);
  const agency = wallet ? Math.round(Number(wallet.balanceValue) * 100) : null;

  return (
    <>
      <PageHeader title="Wallets" description="Clients spend from balances you credit here. Grade has one agency wallet, so make sure it holds at least what you owe clients." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card title="VGA wallet in Grade"><p className="text-2xl font-extrabold tabular-nums text-forest">{wallet ? money(wallet.balanceValue, wallet.currency, { exact: true }) : "Unavailable"}</p></Card>
        <Card title="Owed to clients"><p className="text-2xl font-extrabold tabular-nums text-forest">{usd(owed)}</p><p className="mt-1 text-[12px] text-forest/55">Sum of client balances</p></Card>
        <Card title="Headroom">
          <p className={`text-2xl font-extrabold tabular-nums ${agency != null && agency < owed ? "text-red-700" : "text-forest"}`}>{agency == null ? "—" : usd(agency - owed)}</p>
          <p className="mt-1 text-[12px] text-forest/55">{agency != null && agency < owed ? "Top up Grade: clients could spend more than the wallet holds." : "Wallet minus client balances"}</p>
        </Card>
      </div>

      <Card title={`Top-up requests${requests.length ? ` (${requests.length})` : ""}`} className="mt-6">
        {requests.length ? (
          <ul className="divide-y divide-line">
            {requests.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-[14px] font-bold text-forest">{r.company || r.name} · <span className="tabular-nums">{usd(r.amount_cents)}</span></p>
                  <p className="text-[12.5px] text-forest/55">{r.name} · {r.email} · {fmtDateTime(r.created_at)}{r.note ? ` · “${r.note}”` : ""}</p>
                </div>
                <TopUpDecision id={r.id} label={usd(r.amount_cents)} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Wallet} title="No pending requests">Clients request top-ups from their Wallet page. You&apos;ll also get an email.</EmptyState>
        )}
      </Card>

      <Card title="Adjust a balance" className="mt-6">
        <AdjustForm clients={clients} />
      </Card>

      <Card title="Client balances" className="mt-6" bodyClassName="px-0 pb-2">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-[13.5px]">
            <thead><tr className="border-b border-line text-[12px] text-forest/55"><th className="px-5 py-2 font-semibold">Client</th><th className="px-5 py-2 font-semibold">Payments</th><th className="px-5 py-2 font-semibold">Spent</th><th className="px-5 py-2 text-right font-semibold">Balance</th></tr></thead>
            <tbody className="divide-y divide-line">
              {clients.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-3"><span className="font-semibold text-forest">{c.company || c.name}</span><span className="block text-[12px] text-forest/50">{c.email}</span></td>
                  <td className="px-5 py-3 text-forest/65">{c.can_pay ? "Enabled" : "Off"}</td>
                  <td className="px-5 py-3 tabular-nums">{usd(c.spent)}</td>
                  <td className="px-5 py-3 text-right font-bold tabular-nums">{usd(c.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
