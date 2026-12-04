import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/auth";
import { recordActivity } from "@/lib/admin/store";
import * as grade from "@/lib/grade/client";
import { rateLimited, readJsonBody } from "@/lib/forms";

export const dynamic = "force-dynamic";

// Apply a change Grade AI proposed (e.g. add creators, complete a campaign). Grade replays a
// repeated commit of the same proposal instead of writing twice. Money is never moved this way.
export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (await rateLimited("grade-ai-commit", 30, 60_000)) return NextResponse.json({ error: "Too many changes at once. Please wait." }, { status: 429 });
  const input = await readJsonBody(request, 70_000);
  const proposal = input?.proposal_token;
  if (typeof proposal !== "string" || proposal.length > 65_536 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(proposal)) return NextResponse.json({ error: "Invalid proposal." }, { status: 400 });
  try {
    const receipt = await grade.agentCommit(proposal);
    await recordActivity("account", `Grade AI change applied: ${String(receipt.action || "action")} (${receipt.status})`).catch(() => {});
    return NextResponse.json({ ok: true, status: receipt.status, action: receipt.action, rows: Array.isArray(receipt.rows) ? receipt.rows.length : 0 });
  } catch (err) {
    const messages = {
      PROPOSAL_EXPIRED: "This proposal is more than 24 hours old. Ask Grade AI again.",
      BUSINESS_VERIFICATION_REQUIRED: "Grade needs to finish verifying your business before this change.",
      SCOPE_MISSING: "The API key doesn't have the permission this change needs.",
      COMMIT_OUTCOME_UNKNOWN: "Grade didn't confirm the result. Check in Grade before trying again.",
    };
    console.error("[grade-ai] commit", err);
    return NextResponse.json({ error: messages[err.code] || (err.status < 500 && err.message) || "Grade couldn't apply that change." }, { status: err.status || 502 });
  }
}
