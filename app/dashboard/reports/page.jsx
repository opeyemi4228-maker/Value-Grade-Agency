import { Download, FileBarChart2, FileSpreadsheet, FileText } from "lucide-react";
import { requirePortal } from "../guard";
import { campaignsWithCreators, campaignOptions } from "@/lib/workspace";
import { ButtonLink, Card, Empty, GradeUnavailable, PageTitle } from "@/components/portal/ui";
import { inputClass } from "@/components/portal/Workspace";

export const metadata = { title: "Reports" };

const ymd = (d) => d.toISOString().slice(0, 10);

export default async function ReportsPage() {
  const user = await requirePortal("client");
  let all, active;
  try {
    [all, active] = await Promise.all([campaignOptions(user), campaignsWithCreators(user)]);
  } catch (err) {
    console.error("[portal] reports", err);
    return <><PageTitle title="Reports" /><div className="mt-8"><GradeUnavailable /></div></>;
  }
  const end = new Date();
  const start = new Date(end.getTime() - 29 * 86_400_000);
  const button = "inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-5 text-[14px] font-semibold text-soft hover:bg-orange hover:text-ink";
  return (
    <>
      <PageTitle title="Reports" intro="Download payout reports, campaign data and statements for your finance team." />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Creator payout report" subtitle="PDF of everything a creator earned and was paid in a period">
          {active.some((c) => c.creators.length) ? (
            <form action="/api/portal/payout-report" method="get" className="space-y-4">
              <label className="block text-[13px] font-semibold text-forest">Creator
                <select name="target" required className={`${inputClass} mt-1.5`}>
                  {active.map((c) => (
                    <optgroup key={c.id} label={c.name}>
                      {c.creators.map((cr) => <option key={cr.id} value={`${c.id}|${cr.id}`}>{cr.name}</option>)}
                    </optgroup>
                  ))}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-[13px] font-semibold text-forest">From<input type="date" name="start" required defaultValue={ymd(start)} className={`${inputClass} mt-1.5`} /></label>
                <label className="block text-[13px] font-semibold text-forest">To<input type="date" name="end" required defaultValue={ymd(end)} className={`${inputClass} mt-1.5`} /></label>
              </div>
              <button type="submit" className={button}><Download className="size-4" aria-hidden="true" /> Download PDF</button>
            </form>
          ) : (
            <Empty icon={FileBarChart2} title="No creators yet" />
          )}
        </Card>

        <Card title="Campaign data" subtitle="CSV of every creator on a campaign: posts, views, engagement and pending pay">
          {all.length ? (
            <form action="/api/portal/campaign-export" method="get" className="space-y-4">
              <label className="block text-[13px] font-semibold text-forest">Campaign
                <select name="campaign" required className={`${inputClass} mt-1.5`}>
                  {all.map((c) => <option key={c.id} value={c.id}>{c.name}{c.status === "COMPLETED" ? " (completed)" : ""}</option>)}
                </select>
              </label>
              <button type="submit" className={button}><FileSpreadsheet className="size-4" aria-hidden="true" /> Download CSV</button>
            </form>
          ) : (
            <Empty icon={FileSpreadsheet} title="No campaigns yet" />
          )}
        </Card>

        {user.is_staff && (
          <Card title="Wallet statement" subtitle="VGA's Grade wallet transactions for the last 90 days">
            <div className="flex flex-wrap gap-3">
              <a href="/api/portal/transactions?format=csv" className={button}><FileSpreadsheet className="size-4" aria-hidden="true" /> CSV</a>
              <a href="/api/portal/transactions?format=pdf" className={button}><FileText className="size-4" aria-hidden="true" /> PDF</a>
            </div>
          </Card>
        )}

        <Card title="Invoices and receipts" subtitle="Every approved payout's invoice, ready for your records">
          <ButtonLink href="/dashboard/invoices" variant="light"><FileText className="size-4" aria-hidden="true" /> Open documents</ButtonLink>
        </Card>
      </div>
    </>
  );
}
