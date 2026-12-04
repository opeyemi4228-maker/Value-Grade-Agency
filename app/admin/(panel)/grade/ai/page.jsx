import { requireAdmin } from "@/lib/admin/auth";
import { Card } from "@/components/admin/ui";
import { GradeAIChat } from "@/components/admin/GradeTools";
import { gradeConfigured } from "@/lib/grade/client";

export const metadata = { title: "Grade AI" };

const code = (s) => <code className="rounded bg-soft px-1.5 py-0.5 text-[12px] font-semibold text-forest ring-1 ring-line">{s}</code>;

export default async function GradeAIPage() {
  await requireAdmin(); // pages render in parallel with the layout, so each checks itself
  const ready = gradeConfigured() && Boolean(process.env.ANTHROPIC_API_KEY);
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
      <Card title="Ask Grade AI"><GradeAIChat ready={ready} /></Card>
      <div className="space-y-6">
        {!ready && (
          <Card title="Finish setting up">
            <ol className="list-decimal space-y-2 pl-4 text-[13px] text-forest/70">
              <li>Create an API key at console.anthropic.com.</li>
              <li>Add {code("ANTHROPIC_API_KEY=…")} to {code(".env.local")} and to your hosting environment.</li>
              <li>Restart or redeploy.</li>
            </ol>
            <p className="mt-3 text-[12.5px] text-forest/55">Grade runs the AI with VGA&apos;s key for each question and never stores it. Usage is billed to VGA&apos;s Anthropic account.</p>
          </Card>
        )}
        <Card title="Good to know">
          <ul className="space-y-2.5 text-[12.5px] text-forest/65">
            <li><strong className="text-forest">Admins only.</strong> Grade AI sees every campaign in VGA&apos;s Grade account, so it is never offered to clients or creators.</li>
            <li><strong className="text-forest">Changes need your click.</strong> It can propose things like adding creators or completing a campaign. Nothing changes until you press Apply.</li>
            <li><strong className="text-forest">It never moves money.</strong> Payouts and approvals stay in the portal and in Grade.</li>
            <li><strong className="text-forest">Limits:</strong> 30 questions an hour and 100 a day. One answer at a time.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
