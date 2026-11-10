import { Wallet } from "lucide-react";
import { date, money } from "@/lib/portal";
import { fromCents, paymentsFor } from "@/lib/ledger";
import { PAYMENT_LABEL } from "@/lib/workspace";
import { Badge, Card, Empty, Table } from "./ui";
import { RefreshPayment } from "./Workspace";

// Payment log for the portal: quick pays and campaign payouts sent from here.
export default async function PaymentHistory({ user, campaignIds, title = "Payment history" }) {
  const rows = await paymentsFor(user, { campaignIds, limit: 100 });
  return (
    <Card title={title} subtitle={user.is_staff ? "Every payment sent from the portal" : "Payments sent from your account"} padded={false}>
      {rows.length ? (
        <Table head={["Creator", "Type", user.is_staff ? "Sent by" : "Date", "Status", "Amount"]} minWidth="40rem">
          {rows.map((p) => (
            <tr key={p.id}>
              <td className="px-5 py-3.5"><span className="font-semibold text-forest">{p.creator_name || "Creator"}</span>{p.description && <span className="block max-w-xs truncate text-[12px] text-forest/45">{p.description}</span>}</td>
              <td className="px-5 py-3.5 text-forest/65">{p.kind === "quick_pay" ? "Quick pay" : "Campaign payout"}</td>
              <td className="px-5 py-3.5 text-forest/60">{user.is_staff ? <>{p.by_name}<span className="block text-[12px] text-forest/45">{date(p.created_at)}</span></> : date(p.created_at)}</td>
              <td className="px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge status={p.status}>{PAYMENT_LABEL[p.status]}</Badge>
                  {(p.status === "unknown" || (p.status === "pending_approval" && p.kind === "quick_pay")) && <RefreshPayment paymentId={p.id} />}
                </div>
                {p.status === "failed" && p.error && <span className="mt-1 block max-w-xs text-[12px] text-red-700/80">{p.error}</span>}
              </td>
              <td className="px-5 py-3.5 text-right font-semibold tabular-nums">{money(fromCents(p.amount_cents), p.currency, { exact: true })}</td>
            </tr>
          ))}
        </Table>
      ) : (
        <Empty icon={Wallet} title="No payments yet" body="Payouts and quick pays you send appear here with their status." />
      )}
    </Card>
  );
}

