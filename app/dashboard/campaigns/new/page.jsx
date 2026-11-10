import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePortal } from "../../guard";
import { Card, PageTitle } from "@/components/portal/ui";
import { NewCampaignForm } from "@/components/portal/Workspace";

export const metadata = { title: "New campaign" };

export default async function NewCampaignPage() {
  const user = await requirePortal("client");
  if (!user.can_edit) notFound();
  return (
    <>
      <Link href="/dashboard/campaigns" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-forest/55 hover:text-forest"><ArrowLeft className="size-4" aria-hidden="true" /> All campaigns</Link>
      <div className="mt-4"><PageTitle title="New campaign" intro="Create the campaign, then add creators and start tracking their posts." /></div>
      <div className="mt-8 max-w-2xl"><Card><NewCampaignForm /></Card></div>
    </>
  );
}
