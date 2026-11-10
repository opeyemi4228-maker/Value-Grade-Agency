import Link from "next/link";
import { ArrowRight, BarChart3, CheckSquare, ChevronRight, FileBarChart2, Radar, Send, Wallet, Zap } from "lucide-react";
import { requirePortal } from "../guard";
import * as grade from "@/lib/grade/client";
import { campaignCreators, clientApprovals } from "@/lib/portal";
import { balanceCents } from "@/lib/ledger";
import { query } from "@/lib/db";
import { ButtonLink, Card, Checklist, PageTitle } from "@/components/portal/ui";

export const metadata = { title: "Get started" };

const TOOLS = [
  { href: "/dashboard/tracking", icon: Radar, title: "Track creator content", body: "Follow a creator's account or a single post and see views as they come in." },
  { href: "/dashboard/payouts", icon: Send, title: "Pay calculated earnings", body: "Send fixed fees, CPM earnings and bonuses that Grade has calculated." },
  { href: "/dashboard/quick-pay", icon: Zap, title: "Send a one-off payment", body: "Appearance fees, expenses or a bonus outside the contract.", pay: true },
  { href: "/dashboard/approvals", icon: CheckSquare, title: "Approve payouts", body: "Review the payouts waiting for your sign-off." },
  { href: "/dashboard/wallet", icon: Wallet, title: "Manage your balance", body: "See what's available and request a top-up." },
  { href: "/dashboard/analytics", icon: BarChart3, title: "Read your analytics", body: "Daily performance, top posts and the best days to post." },
  { href: "/dashboard/reports", icon: FileBarChart2, title: "Download reports", body: "Payout reports, campaign CSVs and invoices for finance." },
];

export default async function GetStartedPage() {
  const user = await requirePortal("client");
  const ids = user.campaignIds || [];
  const [creators, cents, paid, approved, wallet] = await Promise.all([
    campaignCreators(ids).catch(() => []),
    user.is_staff ? 0 : balanceCents(user.id),
    query("SELECT 1 FROM payments WHERE user_id = $1 AND status = 'paid' LIMIT 1", [user.id]),
    clientApprovals(user, "APPROVED").catch(() => []),
    user.is_staff ? grade.walletBalance().catch(() => null) : null,
  ]);
  const funded = user.is_staff ? (wallet?.balanceValue || 0) > 0 : cents > 0 || (await query("SELECT 1 FROM ledger_entries WHERE user_id = $1 AND kind = 'credit' LIMIT 1", [user.id])).length > 0;

  const raw = [
    { title: "Create your account", done: true, body: user.email },
    { title: "Set up your first campaign", done: ids.length > 0, body: "Create a campaign or ask your VGA lead to link one.", action: user.can_edit ? <ButtonLink href="/dashboard/campaigns/new">Create a campaign <ArrowRight className="size-4" /></ButtonLink> : null },
    { title: "Add creators to track", done: creators.length > 0, body: "Track a creator's social account. Creators don't need an account to be tracked.", action: <ButtonLink href="/dashboard/tracking">Add tracking <ArrowRight className="size-4" /></ButtonLink> },
    { title: user.is_staff ? "Fund VGA's wallet" : "Fund your balance", done: funded, body: user.is_staff ? "Top up the agency wallet in Grade, then credit client balances in the admin." : "Request a top-up. VGA invoices you and credits your balance once paid.", action: <ButtonLink href="/dashboard/wallet">Open wallet <ArrowRight className="size-4" /></ButtonLink> },
    { title: "Send or approve your first payout", done: paid.length > 0 || approved.length > 0, body: user.can_pay ? "Pay creators from Payouts or Quick pay, or approve payouts VGA has prepared." : "Approve the payouts VGA prepares for your creators.", action: <ButtonLink href={user.can_pay ? "/dashboard/payouts" : "/dashboard/approvals"}>{user.can_pay ? "Go to payouts" : "Go to approvals"} <ArrowRight className="size-4" /></ButtonLink> },
  ];
  const firstOpen = raw.findIndex((s) => !s.done);
  const steps = raw.map((s, i) => ({ ...s, state: s.done ? "done" : i === firstOpen ? "current" : "locked" }));
  const done = steps.filter((s) => s.state === "done").length;

  return (
    <>
      <p className="text-[12.5px] font-semibold tracking-wider text-forest/45 uppercase">{done} of {steps.length} steps done</p>
      <div className="mt-1"><PageTitle title={`Welcome to your VGA workspace`} intro="Track creators, set up payments and send your first payout." /></div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl bg-gradient-to-b from-white to-cream/70 p-5 ring-1 ring-forest/[0.06] sm:p-6">
          <Checklist steps={steps} />
          <p className="mt-4 text-[12.5px] font-medium text-forest/45">Progress updates from your account&apos;s activity.</p>
        </div>
        <Card title="Learn the tools" padded={false}>
          <ul className="divide-y divide-forest/[0.05]">
            {TOOLS.filter((t) => !t.pay || user.can_pay).map(({ href, icon: Icon, title, body }) => (
              <li key={href}>
                <Link href={href} className="group flex items-center gap-3 px-5 py-3.5 hover:bg-forest/[0.02]">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-forest/[0.05] text-forest/70"><Icon className="size-4" aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold text-forest">{title}</span>
                    <span className="block text-[12.5px] font-medium text-muted">{body}</span>
                  </span>
                  <ChevronRight className="size-4 text-forest/30 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
