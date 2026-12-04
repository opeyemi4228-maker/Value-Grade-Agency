import { requireAdmin } from "@/lib/admin/auth";
import Link from "next/link";
import { UserCog, Users } from "lucide-react";
import { Card, EmptyState } from "@/components/admin/ui";
import { query } from "@/lib/db";

export const metadata = { title: "Team" };

const day = (v) => (v ? new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "never");

// VGA's team in the portal: staff accounts act for VGA across every campaign. Grade's own team
// and roles can't be read or changed through its API, so they're managed in Grade.
export default async function TeamPage() {
  await requireAdmin(); // pages render in parallel with the layout, so each checks itself
  const [staff, counts] = await Promise.all([
    query("SELECT id, name, email, status, last_login_at FROM users WHERE is_staff = true ORDER BY name"),
    query(`SELECT type, status, count(*)::int AS n FROM users GROUP BY type, status`),
  ]);
  const total = (type, status) => counts.filter((c) => (!type || c.type === type) && (!status || c.status === status)).reduce((t, c) => t + c.n, 0);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <Card title="VGA staff in the portal" action={<Link href="/admin/accounts?filter=client" className="text-[12.5px] font-bold text-forest underline decoration-orange underline-offset-4">Manage accounts</Link>}>
        {staff.length ? (
          <ul className="-mx-5 -mb-5 divide-y divide-line/70">
            {staff.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
                <span className="min-w-0">
                  <span className="block font-semibold text-forest">{s.name}</span>
                  <span className="block text-[12.5px] break-all text-forest/55">{s.email}</span>
                </span>
                <span className="text-right text-[12px] text-forest/55">
                  <span className={s.status === "active" ? "font-bold text-[#0b6b45]" : "font-bold text-orange-deep"}>{s.status}</span>
                  <span className="block">last login {day(s.last_login_at)}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={UserCog} title="No staff accounts yet">
            A team member signs up as a brand at /onboarding, then you tick &ldquo;VGA staff&rdquo; on their account in Portal accounts. Staff see every campaign, can pay from VGA&apos;s Grade wallet and act for any client.
          </EmptyState>
        )}
      </Card>
      <div className="space-y-6">
        <Card title="Portal accounts">
          <dl className="grid grid-cols-2 gap-4 text-[13px]">
            {[["Brands", total("client")], ["Creators", total("creator")], ["Active", total(null, "active")], ["Waiting to be linked", total(null, "pending")]].map(([k, v]) => (
              <div key={k}><dt className="text-forest/55">{k}</dt><dd className="text-[1.4rem] font-extrabold text-forest tabular-nums">{v}</dd></div>
            ))}
          </dl>
        </Card>
        <Card title="Who can do what">
          <ul className="space-y-2.5 text-[12.5px] text-forest/65">
            <li className="flex gap-2"><Users className="mt-0.5 size-4 shrink-0 text-forest/40" aria-hidden="true" /><span><strong className="text-forest">This admin</strong> opens with the admin password (ADMIN_PASSWORD). Anyone with it has full access, so share it only with people who run VGA.</span></li>
            <li><strong className="text-forest">Staff accounts</strong> use the client portal with every permission and every campaign.</li>
            <li><strong className="text-forest">Grade&apos;s own team</strong> (who can log in to Grade, and their roles) is managed in Grade. Its API doesn&apos;t expose members.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
