import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Link2, Paperclip } from "lucide-react";
import { requirePortal } from "../../guard";
import { DISPUTE_REASONS } from "@/lib/grade/client";
import { clientDispute, date, disputesOff } from "@/lib/portal";
import { Badge, Card, GradeUnavailable, PageTitle } from "@/components/portal/ui";
import { DisputeClose, DisputeReply } from "@/components/portal/Collab";

export const metadata = { title: "Dispute" };

const AUTHOR = { creator: "Creator", brand: "You", grade: "Grade" };
const EVENT = { opened: "opened the dispute", reopened: "reopened the dispute", resolved: "resolved the dispute", rejected: "rejected the dispute" };
const when = (v) => (v ? new Date(v).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC" : "");
const size = (b) => (b >= 1_048_576 ? `${(b / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round((b || 0) / 1024))} KB`);
const safeLink = (u) => { try { const x = new URL(u); return x.protocol === "https:" || x.protocol === "http:" ? x.href : null; } catch { return null; } };

export default async function DisputePage({ params }) {
  const user = await requirePortal("client");
  const { id } = await params;
  let disputeId;
  try { disputeId = decodeURIComponent(id); } catch { notFound(); }

  let d;
  try {
    d = await clientDispute(user, disputeId);
  } catch (err) {
    if (disputesOff(err)) notFound();
    console.error("[portal] dispute", err);
    return <><PageTitle title="Dispute" /><div className="mt-8"><GradeUnavailable /></div></>;
  }
  if (!d) notFound();
  const open = d.status === "open";
  const canClose = Boolean(user.can_edit || user.can_pay || user.is_staff);
  const messages = Array.isArray(d.messages) ? d.messages : [];

  return (
    <>
      <Link href="/dashboard/disputes" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-forest/55 hover:text-forest"><ArrowLeft className="size-4" aria-hidden="true" /> All disputes</Link>
      <div className="mt-4">
        <PageTitle
          title={`${d.creatorName || "Creator"}: ${DISPUTE_REASONS[d.reason] || "Payout question"}`}
          intro={`${d.campaignName || "Campaign"} · opened ${date(d.createdAt)}${d.resolvedAt ? ` · closed ${date(d.resolvedAt)}` : ""}`}
          action={<Badge status={d.status}>{{ open: "Open", resolved: "Resolved", rejected: "Rejected" }[d.status] || d.status}</Badge>}
        />
      </div>
      {d.escalatedAt && open && (
        <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-[13.5px] font-semibold text-red-800">This dispute went 14 days without a reply, so Grade&apos;s support team is now involved. Reply below as soon as you can.</p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card title="Conversation" subtitle={`${messages.length} message${messages.length === 1 ? "" : "s"}`}>
          {d.description && (
            <div className="mb-5 rounded-xl bg-forest/[0.03] p-4">
              <p className="text-[12px] font-semibold tracking-wide text-forest/45 uppercase">What the creator said</p>
              <p className="mt-1.5 text-[14px] leading-6 font-medium whitespace-pre-wrap text-forest/80">{d.description}</p>
            </div>
          )}
          <ol className="space-y-4">
            {messages.map((m) => {
              const mine = m.author === "brand";
              return (
                <li key={m.id} className={mine ? "pl-6 sm:pl-12" : "pr-6 sm:pr-12"}>
                  <div className={`rounded-2xl p-4 ${mine ? "bg-forest text-soft" : m.author === "grade" ? "bg-orange/10 text-forest" : "bg-white text-forest ring-1 ring-forest/10"}`}>
                    <p className={`text-[12px] font-semibold ${mine ? "text-soft/70" : "text-forest/50"}`}>
                      {AUTHOR[m.author] || "Someone"}{EVENT[m.event] ? ` ${EVENT[m.event]}` : ""} · {when(m.createdAt)}
                    </p>
                    {m.body && <p className="mt-1.5 text-[14px] leading-6 font-medium whitespace-pre-wrap">{m.body}</p>}
                    {Array.isArray(m.attachments) && m.attachments.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {m.attachments.map((a) => {
                          const href = a.kind === "link" ? safeLink(a.url) : `/api/portal/disputes/${encodeURIComponent(d.id)}/attachments/${encodeURIComponent(a.id)}`;
                          if (!href) return null;
                          return (
                            <li key={a.id}>
                              <a href={href} target={a.kind === "link" ? "_blank" : undefined} rel="noopener noreferrer nofollow" className={`inline-flex max-w-64 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold ${mine ? "bg-white/10 text-soft hover:bg-white/20" : "bg-forest/[0.05] text-forest hover:bg-forest/10"}`}>
                                {a.kind === "link" ? <Link2 className="size-3.5 shrink-0" aria-hidden="true" /> : <Paperclip className="size-3.5 shrink-0" aria-hidden="true" />}
                                <span className="truncate">{a.kind === "link" ? new URL(href).hostname : a.name || "Attachment"}</span>
                                {a.kind === "file" && a.sizeBytes ? <span className="shrink-0 opacity-60">{size(a.sizeBytes)}</span> : null}
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          {open ? (
            <div className="mt-6 border-t border-forest/[0.06] pt-5"><DisputeReply disputeId={d.id} /></div>
          ) : (
            <p className="mt-6 border-t border-forest/[0.06] pt-5 text-[13px] font-medium text-muted">
              This dispute is closed.{d.status === "rejected" && d.canReopen ? " The creator can reopen it once by replying." : ""}
            </p>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Details">
            <dl className="space-y-3 text-[13.5px]">
              {[
                ["Creator", d.creatorName || "—"],
                ["Campaign", d.campaignName || "—"],
                ["Reason", DISPUTE_REASONS[d.reason] || d.reason || "—"],
                ["Payout reference", d.payoutId || "—"],
                ["Last update", when(d.updatedAt) || "—"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="font-medium text-forest/55">{k}</dt>
                  <dd className="text-right font-semibold break-all text-forest">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
          {open && (
            <Card title="Close the dispute">
              {canClose ? <DisputeClose disputeId={d.id} /> : <p className="text-[13px] font-medium text-muted">You can reply, but closing a dispute needs edit or payment access. Ask your VGA lead.</p>}
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
