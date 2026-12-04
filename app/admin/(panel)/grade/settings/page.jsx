import { requireAdmin } from "@/lib/admin/auth";
import { ExternalLink } from "lucide-react";
import { Card } from "@/components/admin/ui";
import { gradeSettings, walletBalance } from "@/lib/grade/client";

export const metadata = { title: "Settings" };

export default async function GradeSettingsPage() {
  await requireAdmin(); // pages render in parallel with the layout, so each checks itself
  const [settings, wallet] = await Promise.all([gradeSettings().catch(() => null), walletBalance().catch(() => null)]);
  const countries = settings?.tiktokScrapeCountryOptions || [];
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card title="Grade account settings">
        {settings ? (
          <dl className="space-y-3.5 text-[13.5px]">
            <div className="flex justify-between gap-4"><dt className="font-medium text-forest/55">Preferred currency</dt><dd className="font-semibold text-forest">{settings.preferredCurrency || "—"}</dd></div>
            <div className="flex justify-between gap-4"><dt className="font-medium text-forest/55">Wallet currency</dt><dd className="font-semibold text-forest">{wallet?.currency || "—"}</dd></div>
            <div className="flex justify-between gap-4"><dt className="font-medium text-forest/55">TikTok location tracking</dt><dd className="font-semibold text-forest">{settings.tiktokScrapeLocationEnabled ? "On" : "Off"}</dd></div>
            {countries.length > 0 && <div className="flex justify-between gap-4"><dt className="font-medium text-forest/55">TikTok countries</dt><dd className="text-right font-semibold text-forest">{countries.map((c) => c.label || c.value).join(", ")}</dd></div>}
          </dl>
        ) : (
          <p className="text-[13px] text-forest/60">Couldn&apos;t read settings from Grade right now.</p>
        )}
        <p className="mt-5 border-t border-line pt-4 text-[12.5px] text-forest/55">Grade only lets other apps read these settings. Change them in Grade&apos;s own Settings.</p>
        <a href="https://app.usegrade.com" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold text-forest underline decoration-orange underline-offset-4">Open Grade settings <ExternalLink className="size-3.5" aria-hidden="true" /></a>
      </Card>
      <Card title="How VGA uses them">
        <ul className="space-y-2.5 text-[13px] text-forest/65">
          <li><strong className="text-forest">Currency:</strong> client balances in the portal are kept in VGA&apos;s ledger currency; payouts are sent in the currency Grade calculates.</li>
          <li><strong className="text-forest">TikTok location:</strong> when on, Grade can count TikTok views from a chosen country. VGA&apos;s campaign form doesn&apos;t set it yet; campaigns use Grade&apos;s default.</li>
          <li><strong className="text-forest">Time zone:</strong> campaigns use VGA&apos;s Grade account time zone unless one is set on the campaign in Grade.</li>
        </ul>
      </Card>
    </div>
  );
}
