import { requireAdmin } from "@/lib/admin/auth";
import { Card } from "@/components/admin/ui";
import { userEmailHtml } from "@/lib/email";
import { site } from "@/lib/site";

export const metadata = { title: "Email branding" };

const SAMPLES = [
  { key: "verify", label: "Confirm email", subject: "Confirm your email for Value Grade Agency", lead: "Confirm your email to finish setting up your Value Grade Agency account.", button: "Confirm email", note: "This link expires in 48 hours.", path: "/verify-email?token=example" },
  { key: "reset", label: "Password reset", subject: "Reset your Value Grade Agency password", lead: "We received a request to reset your password. If it wasn't you, you can ignore this email.", button: "Reset password", note: "This link expires in 1 hour and can be used once.", path: "/reset-password?token=example" },
  { key: "ready", label: "Portal ready", subject: "Your Value Grade Agency portal is ready", lead: "Your account is now linked to your campaigns. You can log in to see live performance, approve creator payouts and download invoices.", button: "Open your dashboard", path: "/dashboard" },
];

export default async function BrandingPage({ searchParams }) {
  await requireAdmin(); // pages render in parallel with the layout, so each checks itself
  const { email } = await searchParams;
  const sample = SAMPLES.find((s) => s.key === email) || SAMPLES[0];
  const html = userEmailHtml({ name: "Ada", lead: sample.lead, button: sample.button, url: `${site.url}${sample.path}`, note: sample.note });
  const from = process.env.FORMS_FROM_EMAIL || "not set";

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <Card title="Preview" action={
        <nav className="flex flex-wrap gap-1" aria-label="Choose an email">
          {SAMPLES.map((s) => <a key={s.key} href={`/admin/grade/branding?email=${s.key}`} aria-current={s.key === sample.key ? "page" : undefined} className={s.key === sample.key ? "rounded-full bg-forest px-3 py-1 text-[12.5px] font-semibold text-soft" : "rounded-full px-3 py-1 text-[12.5px] font-semibold text-forest/60 ring-1 ring-line hover:bg-soft"}>{s.label}</a>)}
        </nav>
      }>
        <div className="overflow-hidden rounded-xl ring-1 ring-line">
          <div className="space-y-0.5 border-b border-line bg-soft px-4 py-3 text-[12.5px] text-forest/70">
            <p><span className="font-semibold text-forest">From:</span> {from}</p>
            <p><span className="font-semibold text-forest">Subject:</span> {sample.subject}</p>
          </div>
          <iframe title={`${sample.label} email preview`} srcDoc={`<!doctype html><meta charset="utf-8"><body style="margin:0;padding:24px;background:#fff">${html}</body>`} sandbox="" className="h-[26rem] w-full bg-white" />
        </div>
      </Card>
      <div className="space-y-6">
        <Card title="VGA's emails">
          <p className="text-[13px] text-forest/65">Every email from VGA&apos;s site uses the VGA name and colours: forest green text and an orange button. They are sent from <strong className="text-forest">{from}</strong>.</p>
          <p className="mt-3 text-[12.5px] text-forest/55">To change the sender, set FORMS_FROM_EMAIL. The domain must be verified in Resend.</p>
        </Card>
        <Card title="Grade's emails">
          <p className="text-[13px] text-forest/65">Emails Grade sends to creators (verification invites, receipts, dispute replies) use the branding set in your Grade account (Email branding). Grade doesn&apos;t let other apps change it, so set your logo and colours there.</p>
          <a href="https://app.usegrade.com" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-[13px] font-bold text-forest underline decoration-orange underline-offset-4">Open Grade</a>
        </Card>
      </div>
    </div>
  );
}
