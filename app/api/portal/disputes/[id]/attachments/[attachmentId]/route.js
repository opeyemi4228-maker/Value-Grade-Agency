import { NextResponse } from "next/server";
import { canSeeData, getUser } from "@/lib/auth/session";
import * as grade from "@/lib/grade/client";
import { clientDispute } from "@/lib/portal";
import { rateLimited } from "@/lib/forms";

const ID = /^[\w-]{1,100}$/;
// Grade only accepts JPEG, PNG and WebP uploads; anything else is served as a plain download.
const INLINE = new Set(["image/jpeg", "image/png", "image/webp"]);

// A file a creator attached to a dispute. Only the client who owns the campaign may fetch it.
export async function GET(_request, { params }) {
  const user = await getUser();
  if (!user || user.type !== "client" || !canSeeData(user)) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const { id, attachmentId } = await params;
  if (!ID.test(id) || !ID.test(attachmentId)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (await rateLimited(`dispute-file:${user.id}`, 60, 10 * 60_000)) return NextResponse.json({ error: "Too many downloads. Please wait a moment." }, { status: 429 });

  try {
    const dispute = await clientDispute(user, id);
    const attachment = dispute?.messages?.flatMap((m) => m.attachments || []).find((a) => a.id === attachmentId && a.kind === "file");
    if (!attachment) return NextResponse.json({ error: "Not found." }, { status: 404 });
    const res = await grade.disputeAttachment(id, attachmentId);
    const type = String(res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    const name = String(attachment.name || "attachment").replace(/[^\w.\- ]+/g, "_").slice(0, 120) || "attachment";
    return new Response(res.body, {
      headers: {
        "Content-Type": INLINE.has(type) ? type : "application/octet-stream",
        "Content-Disposition": `${INLINE.has(type) ? "inline" : "attachment"}; filename="${name}"`,
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; sandbox",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    if (err.status === 404) return NextResponse.json({ error: "Not found." }, { status: 404 });
    console.error("[portal] dispute attachment", err);
    return NextResponse.json({ error: "Attachment unavailable right now." }, { status: 502 });
  }
}
