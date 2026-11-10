import { NextResponse } from "next/server";
import { canSeeData, getUser } from "@/lib/auth/session";
import * as grade from "@/lib/grade/client";
import { ownsCampaign } from "@/lib/portal";
import { rateLimited } from "@/lib/forms";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[\w-]{1,100}$/;

// Creator payout report PDF. ?target=<campaignId>|<campaignCreatorRecordId>&start=&end=
export async function GET(request) {
  const user = await getUser();
  if (!user || user.type !== "client" || !canSeeData(user)) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const params = request.nextUrl.searchParams;
  const [campaignId, ccrId] = String(params.get("target") || "").split("|");
  const start = params.get("start");
  const end = params.get("end");
  if (!ID.test(campaignId || "") || !ID.test(ccrId || "") || !DATE.test(start || "") || !DATE.test(end || "") || end < start) {
    return NextResponse.json({ error: "Choose a creator and a valid date range." }, { status: 400 });
  }
  if (!ownsCampaign(user, campaignId)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (await rateLimited(`report:${user.id}`, 30, 10 * 60_000)) return NextResponse.json({ error: "Too many downloads. Please wait a moment." }, { status: 429 });
  try {
    const { creators } = await grade.listCampaignCreators(campaignId);
    if (!creators.some((c) => c.campaignCreatorRecordId === ccrId)) return NextResponse.json({ error: "Not found." }, { status: 404 });
    const res = await grade.payoutReportPdf(ccrId, { startDate: start, endDate: end });
    return new Response(res.body, {
      headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="vga-payout-report-${start}-to-${end}.pdf"`, "Cache-Control": "private, no-store" },
    });
  } catch (err) {
    console.error("[portal] payout report", err);
    return NextResponse.json({ error: err.status === 413 ? "That range is too large. Choose a shorter period." : "Report unavailable right now." }, { status: err.status === 413 ? 413 : 502 });
  }
}
