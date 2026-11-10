import { NextResponse } from "next/server";
import { canSeeData, getUser } from "@/lib/auth/session";
import * as grade from "@/lib/grade/client";
import { ownsCampaign } from "@/lib/portal";
import { rateLimited } from "@/lib/forms";

// CSV-safe cell: quoted, with formula-leading characters neutralised (spreadsheet injection).
const cell = (v) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(request) {
  const user = await getUser();
  if (!user || user.type !== "client" || !canSeeData(user)) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const campaignId = String(request.nextUrl.searchParams.get("campaign") || "");
  if (!/^[\w-]{1,100}$/.test(campaignId) || !ownsCampaign(user, campaignId)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (await rateLimited(`report:${user.id}`, 30, 10 * 60_000)) return NextResponse.json({ error: "Too many downloads. Please wait a moment." }, { status: 429 });
  try {
    const [detail, { creators }] = await Promise.all([grade.getCampaign(campaignId), grade.listCampaignCreators(campaignId)]);
    const head = ["Creator", "Email", "Verified", "Pay type", "Posts", "Views", "Likes", "Comments", "Shares", "Pending pay", "Currency"];
    const rows = creators.map((c) => [c.creatorName, c.creatorEmail, c.isVerified ? "Yes" : "No", c.payoutType, c.totalPosts, c.totalViews, c.totalLikes, c.totalComments, c.totalShares, c.pendingValue, c.currency]);
    const csv = [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
    const slug = String(detail?.campaign?.campaignName || campaignId).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60);
    return new Response(`﻿${csv}`, {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="vga-${slug}-creators.csv"`, "Cache-Control": "private, no-store" },
    });
  } catch (err) {
    console.error("[portal] campaign export", err);
    return NextResponse.json({ error: "Export unavailable right now." }, { status: 502 });
  }
}
