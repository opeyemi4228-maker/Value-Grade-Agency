import Link from "next/link";
import { ChevronRight, MessageSquareWarning, ShieldQuestion } from "lucide-react";
import { requirePortal } from "../guard";
import { DISPUTE_REASONS } from "@/lib/grade/client";
import { clientDisputes, date, disputesOff } from "@/lib/portal";
import { Badge, Card, Empty, GradeUnavailable, PageTitle } from "@/components/portal/ui";

export const metadata = { title: "Disputes" };

const STATUS = { open: "Open", resolved: "Resolved", rejected: "Rejected" };

// Days a dispute has waited for the brand. Grade escalates to its support team after 14.
const waiting = (d) => (d.status === "open" && d.awaitingBrandSince ? Math.floor((Date.now() - new Date(d.awaitingBrandSince).getTime()) / 86_400_000) : null);

export default async function DisputesPage() {
  const user = await requirePortal("client");
  let disputes;
  try {
    disputes = await clientDisputes(user);
  } catch (err) {
    if (disputesOff(err)) {
      return (
        <>
          <PageTitle title="Payout disputes" intro="When a creator thinks a payout is wrong, they raise a dispute and you answer it here." />
          <div className="mt-8"><Card><Empty icon={ShieldQuestion} title="Disputes aren't switched on yet" body="Grade hasn't enabled payout disputes for VGA's account. Once it does, any dispute on your campaigns appears here automatically." /></Card></div>
        </>
      );
    }
    console.error("[portal] disputes", err);
    return <><PageTitle title="Payout disputes" /><div className="mt-8"><GradeUnavailable /></div></>;
  }
  const open = disputes.filter((d) => d.status === "open");

  return (
    <>
      <PageTitle title="Payout disputes" intro="When a creator thinks a payout is wrong, they raise a dispute and you answer it here. Disputes never hold or move money." />
      {open.length > 0 && (
        <p role="status" className="mt-6 rounded-xl bg-orange/10 px-4 py-3 text-[13.5px] font-semibold text-[#9A3412]">
          {open.length} open dispute{open.length === 1 ? "" : "s"} waiting for a reply. Grade passes a dispute to its support team after 14 days without one.
        </p>
      )}
      <div className="mt-6">
        <Card title="All disputes" subtitle={`${disputes.length} on your campaigns`} padded={false}>
          {disputes.length ? (
            <ul className="divide-y divide-forest/[0.05]">
              {disputes.map((d) => {
                const days = waiting(d);
                return (
                  <li key={d.id}>
                    <Link href={`/dashboard/disputes/${encodeURIComponent(d.id)}`} className="group flex items-center gap-4 px-5 py-4 hover:bg-forest/[0.02]">
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-[15px] font-semibold text-forest">{d.creatorName || "Creator"}</span>
                          <Badge status={d.status}>{STATUS[d.status] || d.status}</Badge>
                          {d.escalatedAt && d.status === "open" && <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700">With Grade support</span>}
                        </span>
                        <span className="mt-0.5 block text-[12.5px] font-medium text-forest/55">
                          {DISPUTE_REASONS[d.reason] || "Payout question"} · {d.campaignName || "Campaign"} · opened {date(d.createdAt)}
                          {days !== null && ` · waiting ${days === 0 ? "since today" : `${days} day${days === 1 ? "" : "s"}`}`}
                        </span>
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-forest/30 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty icon={MessageSquareWarning} title="No disputes" body="If a creator questions a payout on one of your campaigns, it shows up here." />
          )}
        </Card>
      </div>
    </>
  );
}
