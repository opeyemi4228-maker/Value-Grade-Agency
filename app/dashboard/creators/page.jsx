import Link from "next/link";
import { BadgeCheck, Users, Zap } from "lucide-react";
import { requirePortal } from "../guard";
import { campaignCreators, compact, money } from "@/lib/portal";
import { Card, Empty, GradeUnavailable, PageTitle, Table } from "@/components/portal/ui";

export const metadata = { title: "Creators" };

export default async function CreatorsPage({ searchParams }) {
  const user = await requirePortal("client");
  const q = String((await searchParams).q || "").trim().toLowerCase().slice(0, 100);
  let creators;
  try {
    creators = await campaignCreators(user.campaignIds || []);
  } catch (err) {
    console.error("[portal] creators", err);
    return <><PageTitle title="Creators" /><div className="mt-8"><GradeUnavailable /></div></>;
  }
  const rows = q ? creators.filter((c) => `${c.creatorName} ${c.creatorEmail}`.toLowerCase().includes(q)) : creators;
  const verified = creators.filter((c) => c.isVerified).length;
  return (
    <>
      <PageTitle title="Creators" intro={`${creators.length} creator${creators.length === 1 ? "" : "s"} across your campaigns · ${verified} verified.`} />
      <form className="mt-6" role="search">
        <label className="sr-only" htmlFor="creator-q">Search creators</label>
        <input id="creator-q" name="q" defaultValue={q} placeholder="Search by name or email" className="h-10 w-full max-w-sm rounded-xl bg-white px-4 text-[13.5px] font-medium text-forest ring-1 ring-forest/[0.08] outline-none focus:ring-forest/30" />
      </form>
      <div className="mt-4">
        <Card padded={false}>
          {rows.length ? (
            <Table head={["Creator", "Campaigns", "Posts", "Views", "Pending pay", ""]} minWidth="44rem">
              {rows.map((c) => (
                <tr key={c.creatorEmail || c.campaignCreatorRecordId}>
                  <td className="px-5 py-3.5">
                    <span className="flex items-center gap-1.5 font-semibold text-forest">{c.creatorName || c.creatorEmail}{c.isVerified && <BadgeCheck className="size-4 text-[#9A3412]" aria-label="Verified" />}</span>
                    <span className="block text-[12px] text-forest/45">{c.creatorEmail}</span>
                  </td>
                  <td className="px-5 py-3.5 tabular-nums">{c.campaigns}</td>
                  <td className="px-5 py-3.5 font-semibold tabular-nums">{c.totalPosts ?? "—"}</td>
                  <td className="px-5 py-3.5 font-semibold tabular-nums">{compact(c.totalViews)}</td>
                  <td className="px-5 py-3.5 font-semibold tabular-nums">{money(c.pendingValue, c.currency || "USD")}</td>
                  <td className="px-5 py-3.5 text-right">
                    {user.can_pay && c.campaigns === 1 && c.campaignCreatorRecordId && (
                      <Link href={`/dashboard/quick-pay?campaign=${encodeURIComponent(c.campaignId)}&creator=${encodeURIComponent(c.campaignCreatorRecordId)}`} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-forest ring-1 ring-forest/15 hover:bg-forest hover:text-soft">
                        <Zap className="size-3.5" aria-hidden="true" /> Pay
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty icon={Users} title={q ? `No creators match “${q}”` : "No creators yet"} body={q ? undefined : "Add creators from a campaign page or start tracking a creator's account."} />
          )}
        </Card>
      </div>
    </>
  );
}
