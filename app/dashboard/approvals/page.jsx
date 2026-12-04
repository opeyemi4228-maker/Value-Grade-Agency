import { formatCurrencyTotals } from "@/lib/currency-totals";
import { CheckSquare, History } from "lucide-react";
import { requirePortal } from "../guard";
import { clientApprovals, date, money } from "@/lib/portal";
import { Badge, Card, Empty, GradeUnavailable, PageTitle, Table } from "@/components/portal/ui";
import { PendingApprovals } from "@/components/portal/Collab";

export const metadata = { title: "Approvals" };

export default async function ApprovalsPage() {
  const user = await requirePortal("client");
  let pending, history;
  try {
    [pending, history] = await Promise.all([clientApprovals(user, "PENDING"), clientApprovals(user, "APPROVED,REJECTED,CANCELLED")]);
  } catch (err) {
    console.error("[portal] approvals", err);
    return <><PageTitle title="Approvals" /><div className="mt-8"><GradeUnavailable /></div></>;
  }
  const total = formatCurrencyTotals(pending);
  return (
    <>
      <PageTitle title="Payout approvals" intro="VGA has verified each deliverable below. Approving releases the payment to the creator through Grade. Tick several to approve or reject them together." />
      <div className="mt-8 space-y-6">
        <Card title={`Waiting for you${pending.length ? ` · ${total}` : ""}`} padded={false}>
          {pending.length ? (
            <PendingApprovals
              canDecide={Boolean(user.can_edit || user.can_pay || user.is_staff)}
              items={pending.map((a) => ({ id: a.id, creatorName: a.creatorName, description: a.description, amount: a.amount, currency: a.currency, amountText: money(a.amount, a.currency), requested: date(a.createdAt) }))}
            />
          ) : (
            <Empty icon={CheckSquare} title="Nothing to approve" body="New payout requests appear here once VGA has verified the work." />
          )}
        </Card>
        <Card title="History" padded={false}>
          {history.length ? (
            <Table head={["Creator", "Requested", "Decided", "Status", "Amount"]} minWidth="38rem">
              {history.map((a) => (
                <tr key={a.id}>
                  <td className="px-5 py-3.5 font-semibold text-forest">{a.creatorName}</td>
                  <td className="px-5 py-3.5 text-forest/60">{date(a.createdAt)}</td>
                  <td className="px-5 py-3.5 text-forest/60">{date(a.decidedAt)}</td>
                  <td className="px-5 py-3.5"><Badge status={a.status} /></td>
                  <td className="px-5 py-3.5 text-right font-semibold tabular-nums">{money(a.amount, a.currency)}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty icon={History} title="No decisions yet" />
          )}
        </Card>
      </div>
    </>
  );
}
