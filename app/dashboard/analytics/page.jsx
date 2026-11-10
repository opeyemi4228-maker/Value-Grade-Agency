import { BarChart3, Eye } from "lucide-react";
import { requirePortal } from "../guard";
import { byWeekday, clientCampaigns, clientPerformance, compact, readFilters } from "@/lib/portal";
import AnalyticsFilters, { PLATFORM_LABEL } from "@/components/portal/AnalyticsFilters";
import { Card, Empty, GradeUnavailable, PageTitle } from "@/components/portal/ui";
import { ColumnChart } from "@/components/portal/charts";
import PerformancePanel from "@/components/portal/PerformancePanel";

export const metadata = { title: "Analytics" };

export default async function AnalyticsPage({ searchParams }) {
  const user = await requirePortal("client");
  const filters = readFilters(await searchParams, user.campaignIds || []);
  const { days } = filters;
  let campaigns, perf;
  try {
    [campaigns, perf] = await Promise.all([clientCampaigns(user), clientPerformance(user, filters)]);
  } catch (err) {
    console.error("[portal] analytics", err);
    return <><PageTitle title="Analytics" /><div className="mt-8"><GradeUnavailable /></div></>;
  }
  const scopeName = filters.campaign ? campaigns.find(({ campaign: c }) => c.campaignId === filters.campaign)?.campaign.campaignName || "Campaign" : "All campaigns";
  const views = perf.metrics?.views;
  return (
    <>
      <PageTitle title="Analytics" intro="Daily performance across your campaigns, tracked by Grade. Compare periods, filter by platform and download the data." />
      <div className="mt-6"><AnalyticsFilters path="/dashboard/analytics" filters={filters} campaigns={campaigns.map(({ campaign: c }) => ({ id: c.campaignId, name: c.campaignName }))} /></div>
      {perf.reported ? (
        <div className="mt-4 grid gap-6">
          <PerformancePanel
            metrics={perf.metrics}
            days={days}
            title={filters.platform ? `Performance on ${PLATFORM_LABEL[filters.platform]}` : "Performance"}
            subtitle={`${scopeName} · last ${days} days vs the ${days} before`}
            csvName="vga-analytics"
          />
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Top posts" subtitle={`By views, last ${days} days`} padded={false}>
              {perf.top?.length ? (
                <ol className="divide-y divide-forest/[0.05]">
                  {perf.top.map((p, i) => (
                    <li key={p.id} className="flex items-center gap-3 px-5 py-3.5">
                      <span className="w-4 shrink-0 text-[12px] font-semibold text-forest/35 tabular-nums">{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="block truncate text-[13.5px] font-semibold text-forest hover:text-[#9A3412]">{p.title}</a> : <span className="block truncate text-[13.5px] font-semibold text-forest">{p.title}</span>}
                        <span className="block truncate text-[12px] font-medium text-muted">{p.author}{p.platform && ` · ${PLATFORM_LABEL[p.platform] || p.platform}`}</span>
                      </span>
                      <span className="text-[13px] font-semibold tabular-nums">{compact(p.value)}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <Empty icon={Eye} title="No posts tracked yet" />
              )}
            </Card>
            <Card title="Best days to post" subtitle={`Average daily views by weekday, last ${days} days`}>
              {views?.series?.length ? <ColumnChart bars={byWeekday(views.series)} label="Average views by weekday" accent="max" /> : <Empty icon={BarChart3} title="Not enough data yet" />}
            </Card>
          </div>
        </div>
      ) : (
        <div className="mt-4"><Card><Empty icon={Eye} title="Not reported yet" body="Daily performance appears once Grade analytics is enabled and the first posts are tracked." /></Card></div>
      )}
    </>
  );
}
