import { requireAdmin } from "@/lib/admin/auth";
import { BellRing, CircleAlert, CircleCheck, ExternalLink } from "lucide-react";
import { Card } from "@/components/admin/ui";
import { walletBalance } from "@/lib/grade/client";
import { lastOutboxError, outboxStatus } from "@/lib/outbox";
import { TestEmailButton } from "@/components/admin/GradeTools";

export const metadata = { title: "Notifications" };

const money = (v, c = "USD") => new Intl.NumberFormat("en-GB", { style: "currency", currency: c }).format(Number(v || 0));

// Every email VGA's site sends, so nothing reaches a client or the team by surprise.
const EMAILS = [
  ["Confirm your email", "New portal user", "On sign-up and when they ask for a new link"],
  ["Reset your password", "Portal user", "When they request a reset"],
  ["Your portal is ready", "Portal user", "When you activate their account in Portal accounts"],
  ["New client / creator account", "VGA team inbox", "On every portal sign-up"],
  ["Contact form enquiry", "VGA team inbox", "On every contact form submission"],
  ["Newsletter sign-up", "VGA team inbox", "On every newsletter sign-up"],
  ["Wallet top-up request", "VGA team inbox", "When a client requests a top-up"],
];
// Sent by Grade itself, not by VGA's site.
const GRADE_EMAILS = [
  ["Verification (KYC) invite", "Creator", "When a creator starts verification"],
  ["Campaign onboarding invite", "Creator", "When their first payment terms are saved"],
  ["Dispute replies and outcomes", "Creator", "When you reply to or close a dispute"],
  ["Payout receipts", "Creator", "When a payout is sent"],
  ["Low wallet balance", "VGA (Grade dashboard setting)", "When the wallet drops below your threshold"],
];

function Table({ rows }) {
  return (
    <div className="-mx-5 -mb-5 overflow-x-auto">
      <table className="w-full min-w-[34rem] text-left text-[13px]">
        <thead className="border-b border-line text-[11.5px] font-bold tracking-wide text-forest/45 uppercase"><tr><th className="px-5 py-2.5">Email</th><th className="px-3 py-2.5">Goes to</th><th className="px-5 py-2.5">When</th></tr></thead>
        <tbody className="divide-y divide-line/70">{rows.map(([a, b, c]) => <tr key={a}><td className="px-5 py-3 font-semibold text-forest">{a}</td><td className="px-3 py-3 text-forest/70">{b}</td><td className="px-5 py-3 text-forest/55">{c}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

export default async function NotificationsPage() {
  await requireAdmin(); // pages render in parallel with the layout, so each checks itself
  const env = process.env;
  const configured = Boolean(env.RESEND_API_KEY && env.FORMS_FROM_EMAIL && env.FORMS_TO_EMAIL);
  const [outbox, lastError, wallet] = await Promise.all([outboxStatus().catch(() => ({})), lastOutboxError().catch(() => null), walletBalance().catch(() => null)]);
  const alert = wallet?.lowBalanceAlert;

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card title="Email delivery">
        <ul className="space-y-3 text-[13px]">
          <li className="flex gap-2.5">{configured ? <CircleCheck className="size-[18px] shrink-0 text-[#0b6b45]" /> : <CircleAlert className="size-[18px] shrink-0 text-orange-deep" />}<span><strong className="text-forest">Resend</strong> <span className="text-forest/60">{configured ? `sends from ${env.FORMS_FROM_EMAIL}; team emails go to ${env.FORMS_TO_EMAIL}.` : "isn't fully configured (RESEND_API_KEY, FORMS_FROM_EMAIL, FORMS_TO_EMAIL)."}</span></span></li>
          <li className="text-forest/60">Last 7 days: <strong className="text-forest">{outbox.sent || 0}</strong> retried and delivered, <strong className="text-forest">{outbox.pending || 0}</strong> waiting to retry, <strong className={outbox.failed ? "text-red-700" : "text-forest"}>{outbox.failed || 0}</strong> failed.</li>
          {lastError && <li className="rounded-lg bg-red-50 px-3 py-2 text-[12.5px] text-red-800">Last error: {String(lastError.last_error).slice(0, 240)}</li>}
        </ul>
        <div className="mt-4 border-t border-line pt-4">
          <p className="mb-3 text-[12.5px] text-forest/60">Sends a branded test to the team inbox and shows Resend&apos;s exact answer. Use it after verifying your domain in Resend.</p>
          <TestEmailButton />
        </div>
      </Card>

      <Card title="Grade wallet alert">
        {wallet ? (
          <div className="space-y-3 text-[13px]">
            <p className="text-forest/70">Balance <strong className="text-forest">{money(wallet.balanceValue, wallet.currency)}</strong> · pending <strong className="text-forest">{money(wallet.pendingValue, wallet.currency)}</strong></p>
            <p className="flex items-start gap-2.5">
              <BellRing className={alert?.enabled ? "size-[18px] shrink-0 text-[#0b6b45]" : "size-[18px] shrink-0 text-forest/35"} aria-hidden="true" />
              <span className="text-forest/70">
                {alert?.enabled ? <>Low-balance alert is <strong className="text-forest">on</strong> below {money(alert.thresholdValue, alert.thresholdCurrency || wallet.currency)}.{alert.triggered ? " It is triggered now: top up the wallet." : ""}{alert.lastNotifiedAt ? ` Last sent ${new Date(alert.lastNotifiedAt).toLocaleDateString("en-GB")}.` : ""}</> : <>Low-balance alert is <strong className="text-forest">off</strong>. Turn it on so payouts never fail for lack of funds.</>}
              </span>
            </p>
            <p className="text-[12.5px] text-forest/55">Grade only lets you change this alert in its own dashboard (Settings → Notifications).</p>
            <a href="https://app.usegrade.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[13px] font-bold text-forest underline decoration-orange underline-offset-4">Open Grade <ExternalLink className="size-3.5" aria-hidden="true" /></a>
          </div>
        ) : (
          <p className="text-[13px] text-forest/60">Couldn&apos;t read the wallet from Grade right now.</p>
        )}
      </Card>

      <Card title="Emails VGA's site sends"><Table rows={EMAILS} /></Card>
      <Card title="Emails Grade sends"><Table rows={GRADE_EMAILS} /></Card>
      <Card title="In-portal notifications" className="xl:col-span-2">
        <p className="text-[13px] text-forest/65">The bell in each client&apos;s portal shows payouts waiting for their approval and open disputes on their campaigns. Creators see a reminder until their verification is complete. Grade has no notification API for other apps, so these are built by VGA from Grade&apos;s live data.</p>
      </Card>
    </div>
  );
}
