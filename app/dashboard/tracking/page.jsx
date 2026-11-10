import { ExternalLink, Radar } from "lucide-react";
import { requirePortal } from "../guard";
import * as grade from "@/lib/grade/client";
import { compact, date } from "@/lib/portal";
import { campaignOptions } from "@/lib/workspace";
import { Badge, Card, Empty, GradeUnavailable, PageTitle, Table } from "@/components/portal/ui";
import { TrackForm } from "@/components/portal/Workspace";

export const metadata = { title: "Tracking" };

const PLATFORM = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube", twitter: "X", x: "X", facebook: "Facebook" };

export default async function TrackingPage({ searchParams }) {
  const user = await requirePortal("client");
  const params = await searchParams;
  let campaigns, media;
  try {
    campaigns = await campaignOptions(user);
    const scope = campaigns.find((c) => c.id === params.campaign) ? [params.campaign] : campaigns.map((c) => c.id);
    const lists = await Promise.all(scope.map((id) => grade.listCampaignMedia(id).then((r) => r.media.map((m) => ({ ...m, campaignId: id }))).catch(() => [])));
    media = lists.flat().sort((a, b) => (b.views || 0) - (a.views || 0));
  } catch (err) {
    console.error("[portal] tracking", err);
    return <><PageTitle title="Tracking" /><div className="mt-8"><GradeUnavailable /></div></>;
  }
  const names = Object.fromEntries(campaigns.map((c) => [c.id, c.name]));
  const active = campaigns.filter((c) => c.status !== "COMPLETED");
  return (
    <>
      <PageTitle title="Tracking" intro="Every post and account Grade tracks for your campaigns. Views, likes and comments refresh automatically." />
      {user.can_edit && active.length > 0 && (
        <div className="mt-8"><Card title="Track a creator's post or account"><TrackForm campaigns={active} defaultCampaign={params.campaign} /></Card></div>
      )}
      <div className="mt-6">
        <Card title="Tracked content" subtitle={`${media.length} item${media.length === 1 ? "" : "s"}`} padded={false}>
          {media.length ? (
            <Table head={["Post", "Campaign", "Platform", "Views", "Likes", "Comments"]} minWidth="48rem">
              {media.slice(0, 200).map((m) => (
                <tr key={m.campaignCreatorMediaId}>
                  <td className="max-w-xs px-5 py-3.5">
                    <a href={m.mediaUrl} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-1.5 font-semibold text-forest hover:text-[#9A3412]">
                      <span className="truncate">{m.title || m.captionText || m.mediaUrl}</span><ExternalLink className="size-3.5 shrink-0 opacity-50" aria-hidden="true" />
                    </a>
                    <span className="flex items-center gap-2 text-[12px] text-forest/45">{m.authorDisplayName || m.authorUsername}{m.uploadedAt && <> · {date(m.uploadedAt)}</>}{m.trackingStatus === "QUEUED" && <Badge status="QUEUED">Queued</Badge>}</span>
                  </td>
                  <td className="px-5 py-3.5 text-forest/65">{names[m.campaignId]}</td>
                  <td className="px-5 py-3.5 text-forest/65">{PLATFORM[String(m.platform).toLowerCase()] || m.platform}{m.mediaType === "account" && " · account"}</td>
                  <td className="px-5 py-3.5 font-semibold tabular-nums">{compact(m.views)}</td>
                  <td className="px-5 py-3.5 font-semibold tabular-nums">{compact(m.likes)}</td>
                  <td className="px-5 py-3.5 text-right font-semibold tabular-nums">{compact(m.comments)}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty icon={Radar} title="Nothing tracked yet" body={user.can_edit ? "Paste a creator's account or post link above to start tracking." : "Your VGA lead adds creator posts and accounts as the campaign runs."} />
          )}
        </Card>
      </div>
    </>
  );
}
