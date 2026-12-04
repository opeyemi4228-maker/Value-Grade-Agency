import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Eye, Heart, MessageCircle, Radar, Send, Share2, Users, Zap } from "lucide-react";
import { requirePortal } from "../../guard";
import * as grade from "@/lib/grade/client";
import { compact, date, filterHref, money, ownsCampaign, performance, readFilters } from "@/lib/portal";
import AnalyticsFilters, { PLATFORM_LABEL } from "@/components/portal/AnalyticsFilters";
import { Badge, ButtonLink, Card, GradeUnavailable, PageTitle, RangePicker, Stat, Table } from "@/components/portal/ui";
import { AddCreatorsForm, CampaignLifecycle, TrackForm } from "@/components/portal/Workspace";
import PerformancePanel from "@/components/portal/PerformancePanel";
import { BriefEditor } from "@/components/portal/Collab";

export const metadata = { title: "Campaign" };

export default async function CampaignPage({ params, searchParams }) {
  const user = await requirePortal("client");
  const { id } = await params;
  let campaignId;
  try {
    campaignId = decodeURIComponent(id);
  } catch {
    notFound(); // malformed URL escape
  }
  const filters = readFilters(await searchParams, []);
  const { days } = filters;
  const path = `/dashboard/campaigns/${encodeURIComponent(campaignId)}`;
  if (!ownsCampaign(user, campaignId)) notFound();

  let detail, creators, perf, brief, onboarding;
  try {
    [detail, { creators }, perf, brief, onboarding] = await Promise.all([
      grade.getCampaign(campaignId),
      grade.listCampaignCreators(campaignId),
      performance([campaignId], { days, platform: filters.platform }),
      // Nice-to-haves: if either fails, the rest of the page still loads.
      grade.getBriefing(campaignId).catch((err) => { console.error("[portal] briefing", err); return undefined; }),
      grade.campaignOnboarding(campaignId).catch((err) => (err.code === "ONBOARDING_NOT_ENABLED" ? "off" : (console.error("[portal] onboarding", err), undefined))),
    ]);
  } catch (err) {
    if (err.status === 404) notFound();
    console.error("[portal] campaign", err);
    return <><PageTitle title="Campaign" /><div className="mt-8"><GradeUnavailable /></div></>;
  }
  if (!detail) notFound();
  const { campaign: c, analytics: a } = detail;
  const completed = c.campaignStatus === "COMPLETED";
  const created = (await searchParams).created === "1";
  const pending = creators.reduce((t, cr) => t + (cr.pendingValue || 0), 0);
  const currency = creators.find((cr) => cr.currency)?.currency || "USD";

  return (
    <>
      <Link href="/dashboard/campaigns" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-forest/55 hover:text-forest"><ArrowLeft className="size-4" aria-hidden="true" /> All campaigns</Link>
      <div className="mt-4">
        <PageTitle title={c.campaignName} intro={`${date(c.startDate)} – ${c.endDate ? date(c.endDate) : "ongoing"}${c.campaignDescription ? ` · ${c.campaignDescription}` : ""}`} action={<div className="flex items-center gap-3"><Badge status={c.campaignStatus} /><RangePicker value={days} hrefs={Object.fromEntries([7, 30, 90].map((d) => [d, filterHref(path, filters, { range: d })]))} /></div>} />
      </div>
      {created && <p role="status" className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-[13.5px] font-semibold text-emerald-800">Campaign created. Next, add creators and start tracking their posts.</p>}
      <div className="mt-6 flex flex-wrap gap-2">
        {user.can_pay && !completed && <ButtonLink href={`/dashboard/payouts?campaign=${encodeURIComponent(campaignId)}`} variant="orange"><Send className="size-4" aria-hidden="true" /> Pay creators</ButtonLink>}
        {user.can_pay && !completed && <ButtonLink href={`/dashboard/quick-pay?campaign=${encodeURIComponent(campaignId)}`} variant="light"><Zap className="size-4" aria-hidden="true" /> Quick pay</ButtonLink>}
        <ButtonLink href={`/dashboard/tracking?campaign=${encodeURIComponent(campaignId)}`} variant="light"><Radar className="size-4" aria-hidden="true" /> Tracked posts</ButtonLink>
        {user.can_edit && <div className="ml-auto"><CampaignLifecycle campaignId={campaignId} completed={completed} /></div>}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat dark label="Pending pay" value={money(pending, currency)} hint="Earned, not yet paid" />
        <Stat icon={Users} label="Creators" value={a?.totalCreators ?? creators.length} />
        <Stat icon={Eye} label="Views" value={compact(a?.totalViews)} />
        <Stat icon={Heart} label="Likes" value={compact(a?.totalLikes)} />
        <Stat icon={MessageCircle} label="Comments" value={compact(a?.totalComments)} hint={<span className="inline-flex items-center gap-1"><Share2 className="size-3" /> {compact(a?.totalShares)} shares</span>} />
      </div>
      <div className="mt-8"><AnalyticsFilters path={path} filters={filters} showScope={false} /></div>
      {perf.reported && (
        <div className="mt-4 grid gap-6">
          <PerformancePanel
            metrics={perf.metrics}
            days={days}
            title={filters.platform ? `Performance on ${PLATFORM_LABEL[filters.platform]}` : "Performance"}
            subtitle={`This campaign · last ${days} days vs the ${days} before`}
            csvName={`vga-${campaignId}`}
          />
          <Card title="Top posts" subtitle={`By views, last ${days} days`} padded={false}>
            {perf.top?.length ? (
              <ol className="divide-y divide-forest/[0.05]">
                {perf.top.map((p, i) => (
                  <li key={p.id} className="flex items-center gap-3 px-5 py-3.5">
                    <span className="w-4 shrink-0 text-[12px] font-semibold text-forest/35 tabular-nums">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold text-forest">{p.title}</span>
                      <span className="block truncate text-[12px] font-medium text-muted">{p.author}</span>
                    </span>
                    <span className="text-[13px] font-semibold tabular-nums">{compact(p.value)}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="px-5 py-12 text-center text-[13px] font-medium text-muted">No posts tracked yet.</p>
            )}
          </Card>
        </div>
      )}

      <div className="mt-6">
        <Card title="Creators" subtitle={`${creators.length} on this campaign`} padded={false}>
          <Table head={["Creator", "Pay type", "Posts", "Views", "Likes", "Pending"]} minWidth="44rem">
            {creators.map((cr) => (
              <tr key={cr.campaignCreatorRecordId || cr.creatorEmail}>
                <td className="px-5 py-3.5">
                  <span className="flex items-center gap-1.5 font-semibold text-forest">{cr.creatorName || cr.creatorEmail}{cr.isVerified && <BadgeCheck className="size-4 text-[#9A3412]" aria-label="Verified" />}</span>
                  <span className="block text-[12px] text-forest/45">{cr.creatorEmail}</span>
                </td>
                <td className="px-5 py-3.5 text-forest/65">{cr.payoutType ? cr.payoutType.toLowerCase().replace(/^\w/, (x) => x.toUpperCase()) : "—"}</td>
                <td className="px-5 py-3.5 font-semibold tabular-nums">{cr.totalPosts ?? "—"}</td>
                <td className="px-5 py-3.5 font-semibold tabular-nums">{compact(cr.totalViews)}</td>
                <td className="px-5 py-3.5 font-semibold tabular-nums">{compact(cr.totalLikes)}</td>
                <td className="px-5 py-3.5 text-right font-semibold tabular-nums">{money(cr.pendingValue, cr.currency || currency)}</td>
              </tr>
            ))}
          </Table>
        </Card>
        <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_1fr]">
          <Card title="Campaign brief" subtitle={brief?.updatedAt ? `Updated ${date(brief.updatedAt)}${brief.shownToCreators ? " · shown to creators in Grade" : ""}` : "What creators should make, say and avoid"}>
            {brief === undefined ? (
              <p className="text-[13px] font-medium text-muted">The brief couldn&apos;t be loaded from Grade right now. Refresh to try again.</p>
            ) : (
              <BriefEditor campaignId={campaignId} markdown={brief.markdown || ""} revisionId={brief.revisionId} canEdit={Boolean(user.can_edit) && !completed} max={grade.BRIEF_MAX} />
            )}
          </Card>
          <Card title="Creator onboarding" subtitle="Who's ready to be paid" padded={false}>
            {onboarding === "off" ? (
              <p className="px-5 py-8 text-center text-[13px] font-medium text-muted">Creator onboarding isn&apos;t switched on for this campaign in Grade.</p>
            ) : !onboarding ? (
              <p className="px-5 py-8 text-center text-[13px] font-medium text-muted">{onboarding === undefined ? "Onboarding status couldn't be loaded right now." : ""}</p>
            ) : onboarding.length ? (
              <ul className="divide-y divide-forest/[0.05]">
                {onboarding.map((o) => {
                  const pv = o.paymentVerification || {};
                  const missing = Array.isArray(pv.missing) ? pv.missing : [];
                  const name = creators.find((cr) => cr.creatorEmail && cr.creatorEmail === o.creatorEmail)?.creatorName;
                  return (
                    <li key={o.campaignCreatorRecordId || o.creatorEmail} className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="min-w-0">
                          <span className="block truncate text-[13.5px] font-semibold text-forest">{name || o.creatorEmail || "Creator"}</span>
                          {name && <span className="block truncate text-[12px] text-forest/45">{o.creatorEmail}</span>}
                        </span>
                        {pv.verified ? <Badge status="verified">Ready to pay</Badge> : <Badge status="missing">Needs {missing.length ? missing.map((m) => ({ kyc: "ID check", tax: "tax form", agreement: "agreement" }[m] || m)).join(", ") : "setup"}</Badge>}
                      </div>
                      <p className="mt-1 text-[12px] font-medium text-forest/50">
                        Invite: {{ not_sent: "not sent", sent: `sent${o.onboardingInvite?.lastSentAt ? ` ${date(o.onboardingInvite.lastSentAt)}` : ""}`, signed_up: "signed up" }[o.onboardingInviteStatus] || "—"}
                        {" · "}Documents: {{ signed: `signed${o.campaignDocuments?.signedAt ? ` ${date(o.campaignDocuments.signedAt)}` : ""}`, new_terms: "new terms to sign", to_sign: "waiting for signature", no_terms: "no terms yet" }[o.campaignDocuments?.status] || "—"}
                      </p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-5 py-8 text-center text-[13px] font-medium text-muted">No creators on this campaign yet.</p>
            )}
          </Card>
        </div>
        {user.can_edit && !completed && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card title="Add creators" subtitle="By email, one or many"><AddCreatorsForm campaignId={campaignId} /></Card>
            <Card title="Track a post or account" subtitle="Grade collects views, likes and comments automatically"><TrackForm campaigns={[{ id: campaignId, name: c.campaignName }]} defaultCampaign={campaignId} /></Card>
          </div>
        )}
        <p className="mt-3 text-[12px] font-medium text-forest/45">Figures are tracked by Grade and refreshed regularly. Amounts become payable once VGA verifies the work and you approve the payout.</p>
      </div>
    </>
  );
}
