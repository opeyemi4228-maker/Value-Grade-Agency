import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Download, Landmark, Wallet } from "lucide-react";
import { requirePortal } from "../guard";
import * as grade from "@/lib/grade/client";
import { date, money } from "@/lib/portal";
import { balanceCents, fromCents, ledgerEntries, topupRequests } from "@/lib/ledger";
import { Badge, Card, Empty, GradeUnavailable, PageTitle, Stat, Table } from "@/components/portal/ui";
import { TopUpForm } from "@/components/portal/Workspace";

export const metadata = { title: "Wallet" };

const KIND = { credit: "Top-up", debit: "Payment", release: "Returned", adjustment: "Adjustment" };
const TXN = { TOP_UP: "Top-up", TOP_UP_CREDIT: "Top-up credit", CREATOR_PAYMENT: "Creator payment", AGENCY_PAY_OUT: "Withdrawal" };

export default async function WalletPage() {
  const user = await requirePortal("client");
  return user.is_staff ? <AgencyWallet /> : <ClientWallet user={user} />;
}

async function ClientWallet({ user }) {
  const [cents, entries, requests] = await Promise.all([balanceCents(user.id), ledgerEntries(user.id, 100), topupRequests(user.id)]);
  const spent = entries.filter((e) => e.kind === "debit").reduce((t, e) => t - Number(e.amount_cents), 0) - entries.filter((e) => e.kind === "release").reduce((t, e) => t + Number(e.amount_cents), 0);
  const pending = requests.filter((r) => r.status === "pending");
  return (
    <>
      <PageTitle title="Wallet" intro="Your balance with VGA. Payments you send to creators are taken from it." />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat dark label="Available balance" value={money(fromCents(cents), "USD", { exact: true })} hint="Ready to pay creators" icon={Wallet} />
        <Stat label="Paid out" value={money(fromCents(spent), "USD", { exact: true })} hint="Last 100 entries" icon={ArrowUpRight} />
        <Stat label="Top-ups requested" value={pending.length ? money(fromCents(pending.reduce((t, r) => t + Number(r.amount_cents), 0)), "USD") : "None"} hint={pending.length ? "Waiting for payment to VGA" : "Request one below"} icon={Landmark} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card title="Activity" padded={false}>
          {entries.length ? (
            <Table head={["Date", "Type", "Details", "Amount"]} minWidth="34rem">
              {entries.map((e) => (
                <tr key={e.id}>
                  <td className="px-5 py-3.5 text-forest/60">{date(e.created_at)}</td>
                  <td className="px-5 py-3.5"><span className="inline-flex items-center gap-1.5 font-semibold text-forest">{Number(e.amount_cents) >= 0 ? <ArrowDownLeft className="size-3.5 text-emerald-600" aria-hidden="true" /> : <ArrowUpRight className="size-3.5 text-[#9A3412]" aria-hidden="true" />}{KIND[e.kind]}</span></td>
                  <td className="max-w-xs truncate px-5 py-3.5 text-forest/60">{e.note || "—"}</td>
                  <td className={`px-5 py-3.5 text-right font-semibold tabular-nums ${Number(e.amount_cents) >= 0 ? "text-emerald-700" : "text-forest"}`}>{Number(e.amount_cents) >= 0 ? "+" : "−"}{money(Math.abs(fromCents(e.amount_cents)), e.currency, { exact: true })}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty icon={Wallet} title="No activity yet" body="Request a top-up to start paying creators from the portal." />
          )}
        </Card>
        <div className="space-y-6">
          <Card title="Request a top-up" subtitle="VGA invoices you, then credits your balance once paid">
            <TopUpForm />
          </Card>
          {requests.length > 0 && (
            <Card title="Your requests" padded={false}>
              <ul className="divide-y divide-forest/[0.05]">
                {requests.slice(0, 6).map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <span><span className="block text-[13.5px] font-semibold tabular-nums text-forest">{money(fromCents(r.amount_cents), r.currency, { exact: true })}</span><span className="text-[12px] text-forest/45">{date(r.created_at)}</span></span>
                    <Badge status={r.status === "pending" ? "pending" : r.status} />
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

// Staff see VGA's real Grade wallet and its transactions.
async function AgencyWallet() {
  let wallet, transactions;
  try {
    [wallet, { transactions }] = await Promise.all([grade.walletBalance(), grade.listTransactions({ limit: 50 })]);
  } catch (err) {
    console.error("[portal] wallet", err);
    return <><PageTitle title="Wallet" /><div className="mt-8"><GradeUnavailable /></div></>;
  }
  const cur = wallet?.currency || "USD";
  return (
    <>
      <PageTitle
        title="VGA wallet"
        intro="The agency wallet in Grade that every client payment is paid from. Top it up in Grade, then credit client balances in the admin."
        action={<Link href="/admin/wallets" className="inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-[13.5px] font-medium text-soft hover:bg-emerald">Client balances</Link>}
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat dark label="Balance" value={money(wallet?.balanceValue, cur, { exact: true })} icon={Wallet} />
        <Stat label="Spent" value={money(wallet?.spendValue, cur)} icon={ArrowUpRight} />
        <Stat label="Pending" value={money(wallet?.pendingValue, cur)} icon={Landmark} />
      </div>
      <div className="mt-6">
        <Card
          title="Transactions"
          subtitle="Latest 50"
          padded={false}
          action={
            <div className="flex gap-2">
              {["csv", "pdf"].map((f) => (
                <a key={f} href={`/api/portal/transactions?format=${f}`} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-forest ring-1 ring-forest/15 hover:bg-forest hover:text-soft">
                  <Download className="size-3.5" aria-hidden="true" /> {f.toUpperCase()}
                </a>
              ))}
            </div>
          }
        >
          {transactions.length ? (
            <Table head={["Date", "Type", "Status", "Fee", "Amount"]} minWidth="36rem">
              {transactions.map((t) => (
                <tr key={t.transactionId}>
                  <td className="px-5 py-3.5 text-forest/60">{date(t.transactionTime)}</td>
                  <td className="px-5 py-3.5 font-semibold text-forest">{TXN[t.transactionType] || t.transactionType}</td>
                  <td className="px-5 py-3.5"><Badge status={t.transactionStatus} /></td>
                  <td className="px-5 py-3.5 tabular-nums text-forest/60">{t.feeDisplayValue ? money(t.feeDisplayValue, t.displayCurrency) : "—"}</td>
                  <td className="px-5 py-3.5 text-right font-semibold tabular-nums">{money(t.displayValue, t.displayCurrency)}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty icon={Wallet} title="No transactions yet" />
          )}
        </Card>
      </div>
    </>
  );
}
