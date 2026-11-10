import Link from "next/link";
import { Wallet, Zap } from "lucide-react";
import { requirePortal } from "../guard";
import * as grade from "@/lib/grade/client";
import { creatorEmail, date, money } from "@/lib/portal";
import { balanceCents, fromCents } from "@/lib/ledger";
import { campaignOptions } from "@/lib/workspace";
import PaymentHistory from "@/components/portal/PaymentHistory";
import { Badge, ButtonLink, Card, Empty, GradeUnavailable, PageTitle, Table } from "@/components/portal/ui";
import { SendPayoutsForm } from "@/components/portal/Workspace";

export const metadata = { title: "Payouts" };

export default async function PayoutsPage({ searchParams }) {
  const user = await requirePortal();
  return user.type === "client" ? <ClientPayouts user={user} params={await searchParams} /> : <CreatorPayouts user={user} />;
}

async function ClientPayouts({ user, params }) {
  let campaigns;
  try {
    campaigns = (await campaignOptions(user)).filter((c) => c.status !== "COMPLETED");
  } catch (err) {
    console.error("[portal] payouts campaigns", err);
    return <><PageTitle title="Payouts" /><div className="mt-8"><GradeUnavailable /></div></>;
  }
  const current = campaigns.find((c) => c.id === params.campaign) || campaigns[0];
  let rows = [];
  let previewError = false;
  if (current) {
    try {
      const { previews } = await grade.payoutPreview(current.id);
      rows = previews
        .map((p) => ({
          id: p.campaignCreatorRecordId, name: p.creatorName || p.creatorEmail, email: p.creatorEmail,
          total: p.payout?.total || 0, currency: p.payout?.currency || "USD",
          ready: Boolean(p.calculation?.readyToPay && p.payout?.total > 0),
          message: p.calculation?.readyToPay ? "Ready to pay" : p.calculation?.message || "Not payable yet",
        }))
        .sort((a, b) => b.ready - a.ready || b.total - a.total);
    } catch (err) {
      console.error("[portal] payout preview", err);
      previewError = true;
    }
  }
  const balance = user.is_staff ? null : fromCents(await balanceCents(user.id));

  return (
    <>
      <PageTitle
        title="Payouts"
        intro={user.is_staff ? "Send calculated creator earnings from VGA's wallet." : `Send calculated creator earnings from your VGA balance (${money(balance, "USD", { exact: true })} available).`}
        action={user.can_pay && <ButtonLink href="/dashboard/quick-pay" variant="orange"><Zap className="size-4" aria-hidden="true" /> Quick pay</ButtonLink>}
      />
      {campaigns.length > 1 && (
        <nav aria-label="Campaign" className="mt-6 flex flex-wrap gap-2">
          {campaigns.map((c) => (
            <Link key={c.id} href={`/dashboard/payouts?campaign=${encodeURIComponent(c.id)}`} aria-current={c.id === current?.id ? "page" : undefined} className={c.id === current?.id ? "rounded-xl bg-forest px-3.5 py-2 text-[13px] font-semibold text-soft" : "rounded-xl bg-white px-3.5 py-2 text-[13px] font-semibold text-forest/70 ring-1 ring-forest/10 hover:text-forest"}>
              {c.name}
            </Link>
          ))}
        </nav>
      )}
      <div className="mt-6">
        <Card title={current ? `Ready to pay · ${current.name}` : "Ready to pay"} subtitle="Fixed fees, performance (CPM) and bonuses, recalculated by Grade before each payment" padded={false}>
          {!current ? (
            <Empty icon={Wallet} title="No active campaigns" body="Payouts can be sent for ongoing campaigns." />
          ) : previewError ? (
            <div className="p-5"><GradeUnavailable /></div>
          ) : !rows.length ? (
            <Empty icon={Wallet} title="No creators to pay yet" body="Earnings appear here once creators post and Grade calculates their pay." />
          ) : user.can_pay ? (
            <SendPayoutsForm campaignId={current.id} rows={rows} staff={user.is_staff} balance={balance} />
          ) : (
            <>
              <Table head={["Creator", "Status", "Amount"]} minWidth="32rem">
                {rows.map((r) => (
                  <tr key={r.id}><td className="px-5 py-3 font-semibold text-forest">{r.name}</td><td className="px-5 py-3 text-[12.5px] text-forest/60">{r.message}</td><td className="px-5 py-3 text-right font-semibold tabular-nums">{money(r.total, r.currency)}</td></tr>
                ))}
              </Table>
              <p className="border-t border-forest/[0.06] px-5 py-3 text-[12.5px] font-medium text-forest/55">Your account can view payouts. VGA sends them and you approve them under Approvals. Ask your VGA lead to enable payments if you&apos;d like to send them yourself.</p>
            </>
          )}
        </Card>
      </div>
      <div className="mt-6"><PaymentHistory user={user} /></div>
    </>
  );
}

async function CreatorPayouts({ user }) {
  let payouts = [], meta;
  try {
    ({ payouts, meta } = await grade.creatorPayouts(creatorEmail(user), { limit: 100 }));
  } catch (err) {
    if (err.status !== 404) {
      console.error("[portal] payouts", err);
      return <><PageTitle title="Payouts" /><div className="mt-8"><GradeUnavailable /></div></>;
    }
  }
  return (
    <>
      <PageTitle title="Payouts" intro={`Every payout to ${creatorEmail(user)}.${meta?.bufferBusinessDays ? ` Bank transfers usually land within ${meta.bufferBusinessDays} business days of approval.` : ""}`} />
      <div className="mt-8">
        <Card padded={false}>
          {payouts.length ? (
            <Table head={["Campaign", "Reference", "Date", "Status", "Amount"]} minWidth="38rem">
              {payouts.map((p) => (
                <tr key={p.payoutId}>
                  <td className="px-5 py-3.5 font-semibold text-forest">{p.campaignName || "Direct payout"}</td>
                  <td className="px-5 py-3.5 font-mono text-[12px] text-forest/50">{p.payoutId}</td>
                  <td className="px-5 py-3.5 text-forest/60">{date(p.createdAt || p.payoutDate)}</td>
                  <td className="px-5 py-3.5"><Badge status={p.status} /></td>
                  <td className="px-5 py-3.5 text-right font-semibold tabular-nums">{p.amount != null ? money(p.amount, p.currency) : "—"}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty icon={Wallet} title="No payouts yet" body="Payouts appear here once your work is verified and approved." />
          )}
        </Card>
      </div>
    </>
  );
}
