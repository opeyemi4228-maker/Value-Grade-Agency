import Link from "next/link";
import { Zap } from "lucide-react";
import { requirePortal } from "../guard";
import { PAY_CURRENCIES } from "@/lib/grade/client";
import { money } from "@/lib/portal";
import { balanceCents, fromCents } from "@/lib/ledger";
import { campaignsWithCreators } from "@/lib/workspace";
import { ButtonLink, Card, Empty, GradeUnavailable, PageTitle } from "@/components/portal/ui";
import { QuickPayForm } from "@/components/portal/Workspace";

export const metadata = { title: "Quick pay" };

export default async function QuickPayPage({ searchParams }) {
  const user = await requirePortal("client");
  const params = await searchParams;
  if (!user.can_pay) {
    return (
      <>
        <PageTitle title="Quick pay" />
        <div className="mt-8"><Card><Empty icon={Zap} title="Payments aren't enabled for your account" body="VGA sends payments for you and you approve them under Approvals. Ask your VGA lead if you'd like to send payments yourself." action={<ButtonLink href="/dashboard/approvals" variant="light">Go to approvals</ButtonLink>} /></Card></div>
      </>
    );
  }
  let campaigns;
  try {
    campaigns = await campaignsWithCreators(user);
  } catch (err) {
    console.error("[portal] quick pay", err);
    return <><PageTitle title="Quick pay" /><div className="mt-8"><GradeUnavailable /></div></>;
  }
  const balance = user.is_staff ? null : fromCents(await balanceCents(user.id));
  return (
    <>
      <PageTitle
        title="Quick pay"
        intro={user.is_staff
          ? "A one-off payment to a creator on a campaign, paid from VGA's wallet. It shows in campaign spend and creates invoices."
          : `A one-off payment to a creator on one of your campaigns, such as an appearance fee or expenses. Paid from your VGA balance: ${money(balance, "USD", { exact: true })} available.`}
      />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card title="New payment">
          {campaigns.length ? (
            <QuickPayForm campaigns={campaigns} staff={user.is_staff} currencies={PAY_CURRENCIES} balance={balance} defaults={{ campaignId: params.campaign, ccrId: params.creator }} />
          ) : (
            <Empty icon={Zap} title="No active campaigns" body="Quick pay works for creators on ongoing campaigns." />
          )}
        </Card>
        <Card title="Good to know" divided={false}>
          <ul className="space-y-3 text-[13.5px] leading-6 font-medium text-forest/70">
            <li>Quick pay doesn&apos;t settle calculated fees, CPM earnings or bonuses. Send those from <Link className="font-semibold text-[#9A3412] hover:underline" href="/dashboard/payouts">Payouts</Link>.</li>
            <li>Payments are made in {user.is_staff ? "USD, GBP, EUR or CAD" : "USD"} and converted to the creator&apos;s wallet currency, such as naira.</li>
            <li>Platform fees follow VGA&apos;s settings, so the creator&apos;s net amount can be slightly lower.</li>
            <li>If VGA requires approval, the payment waits under Approvals until it&apos;s approved.</li>
          </ul>
        </Card>
      </div>
    </>
  );
}
