import { requireAdmin } from "@/lib/admin/auth";
import Link from "next/link";
import { ExternalLink, Film } from "lucide-react";
import clsx from "clsx";
import { Card, EmptyState } from "@/components/admin/ui";
import { REVIEW_STATUSES, contentReview } from "@/lib/grade/client";
import { ReviewButtons } from "@/components/admin/GradeTools";

export const metadata = { title: "Content review" };

const LABEL = { UNREVIEWED: "To review", APPROVED: "Approved", REJECTED: "Rejected" };
const safe = (u) => { try { const x = new URL(u); return x.protocol === "https:" || x.protocol === "http:" ? x.href : null; } catch { return null; } };
const num = (n) => (n == null || Number.isNaN(Number(n)) ? "—" : new Intl.NumberFormat("en-GB", { notation: "compact" }).format(Number(n)));

// Grade doesn't document the row fields, so read the likely names defensively.
function row(r) {
  return {
    id: r.campaignCreatorMediaId || r.id || r.mediaId,
    status: r.contentReviewStatus || r.reviewStatus || "UNREVIEWED",
    url: safe(r.mediaUrl || r.url || r.postUrl),
    title: r.title || r.captionText || r.caption || "Untitled post",
    creator: r.creatorName || r.authorUsername || r.creatorEmail || "Creator",
    campaign: r.campaignName || "",
    platform: r.platform || "",
    views: r.views ?? r.viewCount,
    uploaded: r.uploadDate || r.createdAt,
  };
}

export default async function ContentPage({ searchParams }) {
  await requireAdmin(); // pages render in parallel with the layout, so each checks itself
  const { status: raw, page: rawPage } = await searchParams;
  const status = REVIEW_STATUSES.includes(raw) ? raw : "UNREVIEWED";
  const page = Math.max(1, Math.min(Number.parseInt(rawPage, 10) || 1, 1000));
  let items, pagination;
  try {
    ({ items, pagination } = await contentReview({ reviewStatus: status, page }));
  } catch (err) {
    if (err?.digest) throw err; // let Next.js control flow through
    const off = /disabled/i.test(err.message || "");
    if (!off) console.error("[admin] content review", err);
    return (
      <Card>
        <EmptyState icon={Film} title={off ? "Content review is switched off" : "Couldn't load content review"}>
          {off ? "Grade hasn't enabled content review for VGA's account. Ask Grade support to turn it on; posts to approve then appear here." : "Grade didn't answer. Try again shortly."}
        </EmptyState>
      </Card>
    );
  }
  const rows = items.map(row).filter((r) => r.id);
  const totalPages = pagination?.totalPages || 1;

  return (
    <Card title="Creator posts" action={
      <nav className="flex gap-1" aria-label="Filter by review status">
        {REVIEW_STATUSES.map((s) => (
          <Link key={s} href={`/admin/grade/content?status=${s}`} aria-current={s === status ? "page" : undefined} className={clsx("rounded-full px-3 py-1 text-[12.5px] font-semibold", s === status ? "bg-forest text-soft" : "text-forest/60 ring-1 ring-line hover:bg-soft")}>{LABEL[s]}</Link>
        ))}
      </nav>
    }>
      {rows.length ? (
        <ul className="-mx-5 divide-y divide-line/70">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold text-forest">{r.title}</p>
                <p className="text-[12.5px] text-forest/55">{[r.creator, r.campaign, r.platform && r.platform.toLowerCase(), r.views != null && `${num(r.views)} views`, r.uploaded && new Date(r.uploaded).toLocaleDateString("en-GB", { day: "numeric", month: "short" })].filter(Boolean).join(" · ")}</p>
                {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer nofollow" className="mt-1 inline-flex items-center gap-1 text-[12.5px] font-bold text-forest underline decoration-orange underline-offset-2">Open post <ExternalLink className="size-3" aria-hidden="true" /></a>}
              </div>
              <ReviewButtons id={r.id} status={r.status} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={Film} title={`Nothing ${LABEL[status].toLowerCase()}`}>Posts tracked on your campaigns show up here for review.</EmptyState>
      )}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-[12.5px] font-semibold text-forest/60">
          {page > 1 ? <Link href={`/admin/grade/content?status=${status}&page=${page - 1}`} className="hover:text-forest">← Newer</Link> : <span />}
          <span>Page {page} of {totalPages}</span>
          {page < totalPages ? <Link href={`/admin/grade/content?status=${status}&page=${page + 1}`} className="hover:text-forest">Older →</Link> : <span />}
        </div>
      )}
    </Card>
  );
}
