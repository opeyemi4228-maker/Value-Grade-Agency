import { requireAdmin } from "@/lib/admin/auth";
import { ShieldCheck } from "lucide-react";
import { Card, EmptyState } from "@/components/admin/ui";
import { kycRecipients } from "@/lib/grade/client";
import { KycInviteForm, KycRowActions } from "@/components/admin/GradeTools";

export const metadata = { title: "KYC" };

const ALLOWANCE = 10; // Grade's default lifetime allowance of new KYC recipients per agency
const STATUS = {
  complete: ["Verified", "bg-emerald-50 text-[#0b6b45]"],
  in_progress: ["In progress", "bg-orange/10 text-orange-deep"],
  flow_started: ["Started", "bg-orange/10 text-orange-deep"],
  email_verified: ["Email confirmed", "bg-orange/10 text-orange-deep"],
  invited: ["Invited", "bg-soft text-forest/70"],
  error: ["Problem", "bg-red-50 text-red-700"],
  canceled: ["Cancelled", "bg-soft text-forest/50"],
  deleted: ["Removed", "bg-soft text-forest/50"],
};
const STEP = { "id-verification": "ID check", compliance: "tax & compliance", redirect: "finishing" };
const day = (v) => (v ? new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");

async function allRecipients() {
  const out = [];
  for (let page = 1; page <= 20; page++) {
    const { recipients, pagination } = await kycRecipients({ page });
    out.push(...recipients);
    if (!pagination?.hasMore && page >= (pagination?.totalPages || 1)) break;
  }
  return out;
}

export default async function KycPage() {
  await requireAdmin(); // pages render in parallel with the layout, so each checks itself
  let rows;
  try {
    rows = await allRecipients();
  } catch (err) {
    if (err?.digest) throw err; // let Next.js control flow through
    console.error("[admin] kyc list", err);
    return <Card><EmptyState icon={ShieldCheck} title="Couldn't load KYC from Grade">Check the Grade connection in Settings: the API key needs the KYC permission.</EmptyState></Card>;
  }
  const used = rows.length;
  const left = Math.max(ALLOWANCE - used, 0);
  const verified = rows.filter((r) => r.kycStatus === "complete").length;

  return (
    <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
      <Card title="Verification recipients" action={<span className="text-[12.5px] font-semibold text-forest/55">{verified} of {used} verified</span>}>
        {rows.length ? (
          <div className="-mx-5 -mb-5 overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-[13px]">
              <thead className="border-b border-line text-[11.5px] font-bold tracking-wide text-forest/45 uppercase">
                <tr><th className="px-5 py-3">Creator</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Invite</th><th className="px-5 py-3" /></tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {rows.map((r) => {
                  const [label, tone] = STATUS[r.kycStatus] || [r.kycStatus || "—", "bg-soft text-forest/60"];
                  return (
                    <tr key={r.connectionId}>
                      <td className="px-5 py-3.5 font-semibold break-all text-forest">{r.email}</td>
                      <td className="px-3 py-3.5">
                        <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-bold ${tone}`}>{label}</span>
                        {r.kycCurrentStep && r.kycStatus !== "complete" && <span className="mt-1 block text-[11.5px] text-forest/45">At: {STEP[r.kycCurrentStep] || r.kycCurrentStep}</span>}
                      </td>
                      <td className="px-3 py-3.5 text-[12.5px] text-forest/60">
                        {r.inviteStatus || "—"}{r.inviteSentAt ? ` · sent ${day(r.inviteSentAt)}` : ""}{r.inviteExpiresAt && r.inviteStatus === "sent" ? ` · expires ${day(r.inviteExpiresAt)}` : ""}
                      </td>
                      <td className="px-5 py-3.5">{r.kycStatus !== "complete" && r.kycStatus !== "deleted" && <KycRowActions connectionId={r.connectionId} canCancel={r.inviteStatus === "sent"} />}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={ShieldCheck} title="No one invited yet">Creators start verification from their portal, or you can invite them here.</EmptyState>
        )}
      </Card>
      <div className="space-y-6">
        <Card title="Invite allowance">
          <p className="text-[2rem] font-extrabold tracking-tight text-forest tabular-nums">{left}<span className="text-base font-bold text-forest/40"> / {ALLOWANCE} left</span></p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-forest/10"><div className="h-full rounded-full bg-orange" style={{ width: `${Math.min((used / ALLOWANCE) * 100, 100)}%` }} /></div>
          <p className="mt-3 text-[12.5px] text-forest/60">Grade gives each agency {ALLOWANCE} new verification recipients for the life of the account, by default. Removing someone doesn&apos;t give the invite back. Ask Grade support to raise the limit before you run out.</p>
        </Card>
        <Card title="Invite a creator"><KycInviteForm left={left} /></Card>
      </div>
    </div>
  );
}
