import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, CalendarClock, CheckCircle2, CheckSquare, Clock3, Eye, FolderKanban, Heart, Hourglass, PlayCircle, Sparkles, Users, Wallet } from "lucide-react";
import { canSeeData, requireUser } from "@/lib/auth/session";
import * as grade from "@/lib/grade/client";
import { byWeekday, campaignCreators, clientApprovals, clientCampaigns, clientPerformance, compact, creatorEmail, date, dayDrivers, earningsByMonth, filterHref, greeting, money, percent, readFilters, todayLong } from "@/lib/portal";
import AnalyticsFilters, { DayControls, PLATFORM_LABEL, PlatformGlyph } from "@/components/portal/AnalyticsFilters";
import { Avatar, Badge, ButtonLink, Card, Checklist, Empty, Gauge, GradeUnavailable, PageTitle, Progress, RangePicker, Stat, StatStrip, Table } from "@/components/portal/ui";
import { ColumnChart } from "@/components/portal/charts";
import PerformancePanel from "@/components/portal/PerformancePanel";
import { ApprovalButtons, ResendVerification } from "@/components/portal/Actions";
import { site } from "@/lib/site";

export const metadata = { title: "Overview" };

const firstName = (user) => user.name.split(" ")[0];
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const viewAll = (href, label = "View all") => (
  <Link href={href} className="inline-flex items-center gap-1 text-[13px] font-semibold whitespace-nowrap text-[#9A3412] hover:underline">
    {label} <ArrowRight className="size-3.5" aria-hidden="true" />
  </Link>
);

// How far a campaign is through its dates (0–1), or null when it has no end date.
function timeline(c) {
  if (!c.startDate || !c.endDate) return null;
  const start = new Date(c.startDate).getTime();
  const end = new Date(c.endDate).getTime();
  if (end <= start) return 1;
  return Math.min(Math.max((Date.now() - start) / (end - start), 0), 1);
}


// ---- Not linked yet ---------------------------------------------------------------

function Waiting({ user }) {
  const verified = Boolean(user.email_verified_at);
  const client = user.type === "client";
  const steps = [
    { title: "Create your account", body: user.email, state: "done" },
    {
      title: "Confirm your email",
      body: verified ? "Confirmed" : "We sent a confirmation link to your inbox.",
      state: verified ? "done" : "current",
      action: !verified && <ResendVerification />,
    },
    {
      title: client ? "VGA links your campaigns" : "VGA links your creator record",
      body: client ? "Your campaign lead connects your account to your live campaigns, usually within one business day." : "We match your account to the email we pay you on, usually within one business day.",
      state: verified ? "current" : "locked",
      action: verified && <ButtonLink href="/contact#enquiry" variant="light">Tell your VGA lead you&apos;re ready</ButtonLink>,
    },
  ];
  const done = steps.filter((s) => s.state === "done").length;
  return (
    <>
      <p className="text-[12.5px] font-semibold tracking-wider text-forest/45 uppercase">{done} of {steps.length} steps done</p>
      <div className="mt-1"><PageTitle title={`Welcome to VGA, ${firstName(user)}`} intro={client ? "A few steps and your campaigns, approvals and invoices will be here." : "A few steps and your payouts, receipts and verification will be here."} /></div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl bg-gradient-to-b from-white to-cream/70 p-5 ring-1 ring-forest/[0.06] sm:p-6">
          <Checklist steps={steps} />
        </div>
        <div className="space-y-4">
          <Card title="What you'll see here">
            <ul className="space-y-3 text-[13.5px] font-medium text-forest/70">
              {(client
                ? ["Live views, likes and engagement across your campaigns", "Payouts verified by VGA, ready for your approval", "Invoices and receipts for finance"]
                : ["Every payout, from processing to paid", "Receipts you can download any time", "Your identity and tax verification status"]
              ).map((t) => (
                <li key={t} className="flex gap-2.5"><BadgeCheck className="mt-0.5 size-4 shrink-0 text-orange-deep" aria-hidden="true" />{t}</li>
              ))}
            </ul>
          </Card>
          <Card title="Need it sooner?">
            <p className="text-[13.5px] font-medium text-muted">Contact us and we&apos;ll link your account.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/contact#enquiry">Contact VGA</ButtonLink>
              <ButtonLink href={`mailto:${site.email}`} variant="light">Email us</ButtonLink>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

// ---- Brand / agency ---------------------------------------------------------------

// Header shared by both dashboards: today's date, the greeting, actions on the right.
function Greeting({ user, intro, action }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="text-[13px] font-medium text-muted">{todayLong()}</p>
        <h1 className="display mt-1 text-[1.75rem] leading-9 font-bold text-forest md:text-[2rem] md:leading-10">{greeting()}, {firstName(user)}</h1>
        {intro && <p className="mt-1.5 text-[15px] font-medium text-muted">{intro}</p>}
      </div>
      {action}
    </div>
  );
}

async function ClientOverview({ user, filters }) {
  const { days } = filters;
  const scopeIds = filters.campaign ? [filters.campaign] : user.campaignIds || [];
  let campaigns, approvals, perf, drivers, creators;
  try {
    [campaigns, approvals, perf, drivers, creators] = await Promise.all([
      clientCampaigns(user),
      clientApprovals(user),
      // Analytics is a nice-to-have: if the key lacks analytics:read, the rest still loads.
      clientPerformance(user, filters).catch((err) => {
        console.error("[portal] analytics", err);
        return null;
      }),
      dayDrivers(scopeIds, { day: filters.day, metric: filters.driver, platform: filters.platform }),
      campaignCreators(scopeIds),
    ]);
  } catch (err) {
    console.error("[portal] overview", err);
    return <><PageTitle title="Overview" /><div className="mt-8"><GradeUnavailable /></div></>;
  }

  const totals = campaigns.reduce(
    (t, c) => ({
      creators: t.creators + (c.analytics?.totalCreators || 0),
      views: t.views + (c.analytics?.totalViews || 0),
      likes: t.likes + (c.analytics?.totalLikes || 0),
      comments: t.comments + (c.analytics?.totalComments || 0),
      shares: t.shares + (c.analytics?.totalShares || 0),
    }),
    { creators: 0, views: 0, likes: 0, comments: 0, shares: 0 },
  );
  const engagements = totals.likes + totals.comments + totals.shares;
  const engagementRate = totals.views ? engagements / totals.views : 0;
  const pendingTotal = approvals.reduce((t, a) => t + a.amount, 0);
  const currency = approvals[0]?.currency || "USD";
  const live = campaigns.filter(({ campaign: c }) => ["ONGOING", "ACTIVE"].includes(c.campaignStatus));
  const completed = campaigns.filter(({ campaign: c }) => c.campaignStatus === "COMPLETED");
  const views = perf?.metrics.views;
  const eng = perf?.metrics.engagements;
  const verified = creators.filter((c) => c.isVerified).length;
  const weekdays = views ? byWeekday(views.series) : null;
  const rangeHrefs = Object.fromEntries([7, 30, 90].map((d) => [d, filterHref("/dashboard", filters, { range: d })]));

  return (
    <>
      <Greeting
        user={user}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <RangePicker value={days} hrefs={rangeHrefs} />
            {approvals.length > 0 && <ButtonLink href="/dashboard/approvals" variant="orange">Review {plural(approvals.length, "approval")} <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>}
          </div>
        }
      />

      <div className="mt-5">
        <StatStrip
          items={[
            { icon: Wallet, value: approvals.length, label: approvals.length === 1 ? "payout awaiting you" : "payouts awaiting you" },
            { icon: FolderKanban, value: live.length, label: "live campaigns" },
            { icon: CheckCircle2, value: completed.length, label: "completed" },
            { icon: Users, value: totals.creators, label: "creators" },
          ]}
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat dark icon={Wallet} label="Awaiting your approval" value={money(pendingTotal, currency)} hint={approvals.length ? `${plural(approvals.length, "payout")}, verified by VGA` : "Nothing waiting"} />
        <Stat icon={Eye} label="Views" value={compact(views?.total ?? totals.views)} change={views?.change ?? null} hint={views?.before != null ? `vs ${compact(views.before)} last period` : "All time"} />
        <Stat icon={Heart} label="Engagements" value={compact(eng?.total ?? engagements)} change={eng?.change ?? null} hint={eng?.before != null ? `vs ${compact(eng.before)} last period` : "All time"} />
        <Stat icon={Sparkles} label="Engagement rate" value={percent(engagementRate)} hint="Likes, comments and shares per view" />
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-forest">Analytics</h2>
          <p className="text-[13px] font-medium text-muted">Performance across your campaigns, tracked by Grade.</p>
        </div>
        <AnalyticsFilters path="/dashboard" filters={filters} campaigns={campaigns.map(({ campaign: c }) => ({ id: c.campaignId, name: c.campaignName }))} />
      </div>

      <div className="mt-4">
        {perf?.reported ? (
          <PerformancePanel
            metrics={perf.metrics}
            days={days}
            title={filters.platform ? `Performance on ${PLATFORM_LABEL[filters.platform]}` : "Performance"}
            subtitle={`${filters.campaign ? campaigns.find(({ campaign: c }) => c.campaignId === filters.campaign)?.campaign.campaignName || "Campaign" : "All your campaigns"} · last ${days} days vs the ${days} before`}
            csvName="vga-campaigns"
          />
        ) : (
          <Card title="Performance">
            <Empty icon={Eye} title="Not reported yet" body="Daily performance appears once Grade analytics is enabled for your campaigns and the first posts are tracked." />
          </Card>
        )}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        {/* Main column */}
        <div className="min-w-0 space-y-6">
          <Card title="Waiting for your approval" subtitle="Work verified by VGA. Approving releases the payout." action={approvals.length > 0 && viewAll("/dashboard/approvals")} padded={false}>
            {approvals.length ? (
              <ul className="divide-y divide-forest/[0.05]">
                {approvals.slice(0, 4).map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
                    <Avatar name={a.creatorName} size="size-9" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-semibold text-forest">{a.creatorName}</span>
                      <span className="block truncate text-[12.5px] font-medium text-muted">{a.description || `Requested ${date(a.createdAt)}`}</span>
                    </span>
                    <span className="text-[14px] font-semibold text-forest tabular-nums">{money(a.amount, a.currency)}</span>
                    {(user.can_edit || user.can_pay || user.is_staff) && <ApprovalButtons approvalId={a.id} label={money(a.amount, a.currency)} />}
                  </li>
                ))}
              </ul>
            ) : (
              <Empty icon={CheckSquare} title="All caught up" body="New payout requests appear here once VGA has verified the work." />
            )}
          </Card>

          <Card title="Top creators" subtitle="By lifetime views across your campaigns" padded={false}>
            {creators.length ? (
              <Table head={["#", "Creator", "Posts", "Views", "Pending pay"]} minWidth="34rem">
                {creators.slice(0, 6).map((cr, i) => (
                  <tr key={cr.creatorEmail || cr.campaignCreatorRecordId} className="transition-colors hover:bg-forest/[0.02]">
                    <td className="w-10 px-5 py-3 text-[12px] font-semibold text-forest/35 tabular-nums">{String(i + 1).padStart(2, "0")}</td>
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-3">
                        <Avatar name={cr.creatorName || cr.creatorEmail} />
                        <span className="min-w-0">
                          <span className="flex items-center gap-1 font-semibold text-forest">
                            {cr.creatorName || cr.creatorEmail}
                            {cr.isVerified && <BadgeCheck className="size-3.5 text-[#9A3412]" aria-label="Verified" />}
                          </span>
                          <span className="block text-[12px] text-forest/45">{plural(cr.campaigns, "campaign")}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-5 py-3 font-medium tabular-nums">{cr.totalPosts ?? "—"}</td>
                    <td className="px-5 py-3 font-semibold tabular-nums">{compact(cr.totalViews)}</td>
                    <td className="px-5 py-3 text-right font-semibold tabular-nums">{money(cr.pendingValue, cr.currency || currency)}</td>
                  </tr>
                ))}
              </Table>
            ) : (
              <Empty icon={Users} title="No creators yet" body="Creators appear here once VGA adds them to your campaigns." />
            )}
          </Card>
        </div>

        {/* Side column */}
        <div className="min-w-0 space-y-6">
          {weekdays && (
            <Card title="Most active day" subtitle={`Average daily views, last ${days} days`} divided={false}>
              <ColumnChart bars={weekdays} label={`Average daily views by weekday, last ${days} days`} accent="max" height={150} />
            </Card>
          )}

          <Card title="Creators verified" subtitle="Identity and account checks by VGA" divided={false}>
            {creators.length ? (
              <Gauge value={verified / creators.length} label="Creators verified" sublabel={`${verified} of ${creators.length} creators verified`} />
            ) : (
              <p className="py-8 text-center text-[13px] font-medium text-muted">No creators yet.</p>
            )}
          </Card>

          <Card
            title={`What drove ${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${filters.day}T12:00:00Z`))}`}
            subtitle={`Posts that added the most ${filters.driver} that day`}
            padded={false}
          >
            <div className="border-b border-forest/[0.06] px-5 py-3">
              <DayControls path="/dashboard" filters={filters} />
            </div>
            {drivers?.length ? (
              <ol className="divide-y divide-forest/[0.05]">
                {drivers.map((p, i) => (
                  <li key={p.id} className="flex items-center gap-3 px-5 py-3.5">
                    <span className="w-4 shrink-0 text-[12px] font-semibold text-forest/35 tabular-nums">{i + 1}</span>
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-forest/[0.05] text-forest/70">
                      {PLATFORM_LABEL[p.platform] ? <PlatformGlyph platform={p.platform} /> : <PlayCircle className="size-4" aria-hidden="true" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold text-forest">
                        {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:text-[#9A3412]">{p.title}</a> : p.title}
                      </span>
                      <span className="block truncate text-[12px] font-medium text-muted">{[p.author, PLATFORM_LABEL[p.platform] || p.platform].filter(Boolean).join(" · ")}</span>
                    </span>
                    <span className="text-[13px] font-semibold text-forest tabular-nums">+{compact(p.value)}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <Empty icon={PlayCircle} title="Nothing reported that day" body="Try another day, or a different platform." />
            )}
          </Card>
        </div>
      </div>

      <div className="mt-6">
        <Card title="Campaigns" subtitle={plural(campaigns.length, "campaign")} action={viewAll("/dashboard/campaigns")} padded={false}>
          <Table head={["Campaign", "Status", "Timeline", "Creators", "Views"]} minWidth="44rem">
            {campaigns.map(({ campaign: c, analytics: a }) => {
              const t = timeline(c);
              return (
                <tr key={c.campaignId} className="transition-colors hover:bg-forest/[0.02]">
                  <td className="px-5 py-3.5">
                    <Link href={`/dashboard/campaigns/${encodeURIComponent(c.campaignId)}`} className="font-semibold text-forest hover:text-[#9A3412]">{c.campaignName}</Link>
                    <span className="block text-[12px] text-forest/45">{date(c.startDate)} – {c.endDate ? date(c.endDate) : "ongoing"}</span>
                  </td>
                  <td className="px-5 py-3.5"><Badge status={c.campaignStatus} /></td>
                  <td className="w-48 px-5 py-3.5">{t === null ? <span className="text-[12.5px] text-forest/45">Ongoing</span> : <Progress value={t} label={`${Math.round(t * 100)}% of campaign dates elapsed`} />}</td>
                  <td className="px-5 py-3.5 font-medium tabular-nums">{a?.totalCreators ?? "—"}</td>
                  <td className="px-5 py-3.5 text-right font-semibold tabular-nums">{compact(a?.totalViews)}</td>
                </tr>
              );
            })}
          </Table>
        </Card>
        <p className="mt-3 text-[12px] font-medium text-forest/45">Performance is tracked by Grade and refreshed regularly. Payouts are only requested after VGA verifies the work.</p>
      </div>
    </>
  );
}

// ---- Creator ----------------------------------------------------------------------

function kycSteps(kyc) {
  const status = kyc?.kycStatus;
  const done = new Set(kyc?.kycCompletedSteps || []);
  const complete = status === "complete";
  return [
    { title: "Invite sent", body: "We email you a secure link from Grade.", done: Boolean(kyc) },
    { title: "Email confirmed", body: "Confirm it's you.", done: complete || ["email_verified", "flow_started", "in_progress"].includes(status) },
    { title: "Identity verified", body: "A quick ID check.", done: complete || done.has("id-verification") },
    { title: "Tax details", body: "So payouts are documented correctly.", done: complete || done.has("compliance") },
  ];
}

// A linked creator Grade hasn't paid yet: show what's left before their first payout.
async function NewCreator({ user, email }) {
  const kyc = await grade.kycStatus(email).catch(() => null);
  const verified = kyc?.kycStatus === "complete";
  const raw = [
    { title: "Account linked by VGA", done: true, body: `Payouts go to ${email}.` },
    {
      title: "Verify your identity",
      done: verified,
      body: verified ? "Verified" : "A quick ID and tax check with Grade, VGA's payments partner. You only do it once.",
      action: !verified && <ButtonLink href="/dashboard/verification">Start verification <ArrowRight className="size-4" /></ButtonLink>,
    },
    { title: "Get added to a campaign", done: false, body: "Your VGA lead adds you to a campaign. Your posts, payouts and receipts then appear here." },
  ];
  const firstOpen = raw.findIndex((s) => !s.done);
  const steps = raw.map((s, i) => ({ ...s, state: s.done ? "done" : i === firstOpen ? "current" : "locked" }));
  return (
    <>
      <Greeting user={user} intro="You're all set up. Here's what happens before your first payout." />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl bg-gradient-to-b from-white to-cream/70 p-5 ring-1 ring-forest/[0.06] sm:p-6">
          <Checklist steps={steps} />
        </div>
        <Card><Empty icon={Clock3} title="No payouts yet" body="Once VGA pays you, every payout and receipt shows up here." /></Card>
      </div>
    </>
  );
}

async function CreatorOverview({ user }) {
  const email = creatorEmail(user);
  let total, payouts, receipts, kyc;
  try {
    [total, { payouts }, { receipts }, kyc] = await Promise.all([
      grade.creatorTotalPaid(email),
      grade.creatorPayouts(email, { limit: 5 }),
      grade.creatorReceipts(email, { limit: 100 }),
      grade.kycStatus(email),
    ]);
  } catch (err) {
    if (err.status === 404) return <NewCreator user={user} email={email} />;
    console.error("[portal] creator overview", err);
    return <><PageTitle title="Overview" /><div className="mt-8"><GradeUnavailable /></div></>;
  }

  const inProgress = payouts.filter((p) => p.status !== "completed");
  const inProgressTotal = inProgress.reduce((t, p) => t + Number(p.amount || 0), 0);
  const paid = receipts.filter((r) => r.status === "PAID");
  const lastPaid = paid[0];
  const months = earningsByMonth(receipts);
  // Rolling 30 days vs the 30 before (a calendar month would look like a drop early in the month).
  const since = (from, to) => paid.filter((r) => { const t = Date.now() - new Date(r.payoutDate).getTime(); return t >= from * 86_400_000 && t < to * 86_400_000; }).reduce((t, r) => t + Number(r.earningsValue || 0), 0);
  const last30 = since(0, 30);
  const prev30 = since(30, 60);
  const receiptCurrency = receipts[0]?.currency || "USD";
  const steps = kycSteps(kyc);
  const stepsDone = steps.filter((s) => s.done).length;
  const verified = kyc?.kycStatus === "complete";
  const paidValue = total?.preferredCurrency && total.spentAmountPreferred ? money(total.spentAmountPreferred, total.preferredCurrency) : money(total?.spentAmountUSD, "USD");
  const campaignsPaid = new Set(paid.map((r) => r.campaignName)).size;

  return (
    <>
      <Greeting
        user={user}
        intro="Your campaigns, payouts and verification in one place."
        action={!verified && <ButtonLink href="/dashboard/verification" variant="orange">Continue verification <ArrowRight className="size-4" aria-hidden="true" /></ButtonLink>}
      />

      <div className="mt-5">
        <StatStrip
          items={[
            { icon: Wallet, value: paid.length, label: paid.length === 1 ? "payout received" : "payouts received" },
            { icon: FolderKanban, value: campaignsPaid, label: campaignsPaid === 1 ? "campaign" : "campaigns" },
            { icon: Hourglass, value: inProgress.length, label: "processing" },
          ]}
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat dark icon={Wallet} label="Total paid" value={paidValue} hint={total?.spentAmountUSD ? `${money(total.spentAmountUSD, "USD")} equivalent` : undefined} />
        <Stat icon={CalendarClock} label="Last 30 days" value={money(last30, receiptCurrency)} change={prev30 > 0 ? (last30 - prev30) / prev30 : null} hint={`vs ${money(prev30, receiptCurrency)} the 30 days before`} />
        <Stat icon={Clock3} label="On the way" value={inProgressTotal ? money(inProgressTotal, inProgress[0]?.currency || "USD") : "—"} hint={inProgress.length ? `${plural(inProgress.length, "payout")} processing` : "Nothing processing"} />
        <Stat icon={BadgeCheck} label="Last payout" value={lastPaid ? money(lastPaid.earningsValue, lastPaid.currency) : "—"} hint={lastPaid ? `${date(lastPaid.payoutDate)} · ${lastPaid.campaignName}` : "No payouts yet"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <Card title="Earnings" subtitle="Paid out per month, last 6 months" divided={false}>
          <ColumnChart bars={months} label="Earnings per month, last 6 months" format={`currency:${receiptCurrency}`} accent="max" />
        </Card>
        <Card title="Verification" subtitle={verified ? "Complete. You're ready to be paid." : "Required before your next payout"} action={!verified && viewAll("/dashboard/verification", "Open")} divided={false}>
          <Gauge value={stepsDone / steps.length} label="Verification progress" sublabel={`${stepsDone} of ${steps.length} steps done`} />
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {steps.map((s) => (
              <li key={s.title} className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12.5px] font-medium ${s.done ? "bg-forest/[0.05] text-forest" : "bg-white text-forest/50 ring-1 ring-forest/[0.06]"}`}>
                {s.done ? <BadgeCheck className="size-3.5 shrink-0 text-orange-deep" aria-hidden="true" /> : <span className="size-3.5 shrink-0 rounded-full border border-dashed border-forest/30" aria-hidden="true" />}
                {s.title}<span className="sr-only">{s.done ? " (done)" : " (to do)"}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-6">
        <Card title="Recent payouts" action={viewAll("/dashboard/payouts")} padded={false}>
          {payouts.length ? (
            <Table head={["Campaign", "Date", "Status", "Amount"]} minWidth="30rem">
              {payouts.map((p) => (
                <tr key={p.payoutId} className="transition-colors hover:bg-forest/[0.02]">
                  <td className="px-5 py-3.5 font-semibold text-forest">{p.campaignName || "Direct payout"}</td>
                  <td className="px-5 py-3.5 text-forest/60">{date(p.createdAt || p.payoutDate)}</td>
                  <td className="px-5 py-3.5"><Badge status={p.status} /></td>
                  <td className="px-5 py-3.5 text-right font-semibold tabular-nums">{p.amount != null ? money(p.amount, p.currency) : "—"}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty icon={Sparkles} title="No payouts yet" body="Payouts appear here once your work is verified and approved." />
          )}
        </Card>
        <p className="mt-3 flex items-center gap-1.5 text-[12px] font-medium text-forest/45">
          <ArrowUpRight className="size-3.5" aria-hidden="true" /> Receipts for every payout are on the Receipts page.
        </p>
      </div>
    </>
  );
}

export default async function DashboardPage({ searchParams }) {
  const user = await requireUser();
  if (!canSeeData(user)) return <Waiting user={user} />;
  const params = await searchParams;
  return user.type === "client" ? <ClientOverview user={user} filters={readFilters(params, user.campaignIds || [])} /> : <CreatorOverview user={user} />;
}
