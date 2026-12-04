import { NextResponse } from "next/server";
import { canSeeData, getUser } from "@/lib/auth/session";
import * as grade from "@/lib/grade/client";

// VGA's agency wallet statement. Staff only: it covers every client.
export async function GET(request) {
  const user = await getUser();
  if (!user?.is_staff || !canSeeData(user)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const format = request.nextUrl.searchParams.get("format") === "pdf" ? "pdf" : "csv";
  const to = new Date();
  const from = new Date(to.getTime() - 90 * 86_400_000);
  try {
    const res = await grade.transactionsExport({ format, from: from.toISOString(), to: to.toISOString() });
    return new Response(res.body, {
      headers: {
        "Content-Type": format === "pdf" ? "application/pdf" : "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="vga-wallet-${to.toISOString().slice(0, 10)}.${format}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    console.error("[portal] transactions export", err);
    return NextResponse.json({ error: "Export unavailable right now." }, { status: 502 });
  }
}
