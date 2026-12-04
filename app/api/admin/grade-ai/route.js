import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/auth";
import * as grade from "@/lib/grade/client";
import { rateLimited, readJsonBody } from "@/lib/forms";

export const dynamic = "force-dynamic";
export const maxDuration = 150; // Grade caps one answer at 2 minutes

// Grade AI for VGA admins only. The assistant can read every campaign in VGA's Grade account, so it
// is never exposed to client or creator portals. Grade runs the model with VGA's own Anthropic key,
// which stays on this server and is passed to Grade for the one turn only.
const END_USER = "vga-admin";
const MODEL = () => process.env.GRADE_AI_MODEL || "claude-sonnet-5-5";
const MAX_BODY = 30_000; // Grade refuses bodies over 32 KB

let cached = null; // { token, expires }
async function token(fresh = false) {
  if (!fresh && cached && cached.expires - Date.now() > 60_000) return cached.token;
  const { token: t, expiresAt } = await grade.agentToken(END_USER);
  cached = { token: t, expires: new Date(expiresAt).getTime() || Date.now() + 14 * 60_000 };
  return t;
}

const REFUSALS = {
  AGENT_DISABLED: "Grade AI is switched off for VGA's Grade account.",
  AGENT_IMPERSONATION_ONLY: "Grade only allows Grade AI through its own app for this account.",
  AGENT_UNCONFIGURED: "Grade AI isn't set up on Grade's side yet. Try again later or ask Grade support.",
  MODEL_KEY_MISSING: "Add ANTHROPIC_API_KEY to the server environment.",
  MODEL_NOT_ALLOWED: "Grade doesn't accept this model. Set GRADE_AI_MODEL to one Grade lists.",
  run_in_progress: "Grade AI is still answering the previous question. Wait for it to finish.",
  refused_access: "Grade refused access. Grade AI is only open to accounts that pay out through Grade.",
  invalid_request: "Grade couldn't read that question. Try rephrasing it.",
};

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!grade.gradeConfigured()) return NextResponse.json({ error: "Grade isn't configured." }, { status: 503 });
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: REFUSALS.MODEL_KEY_MISSING, setup: true }, { status: 503 });
  if (await rateLimited("grade-ai", 30, 60 * 60_000)) return NextResponse.json({ error: "Grade allows 30 questions an hour. Please wait a little." }, { status: 429 });

  const input = await readJsonBody(request, 64_000);
  if (!input || !Array.isArray(input.messages)) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  let messages = input.messages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, m.role === "user" ? 2000 : 8000) }))
    .slice(-400);
  if (!messages.length || messages.at(-1).role !== "user") return NextResponse.json({ error: "Ask a question first." }, { status: 400 });

  const priorRunId = typeof input.prior_run_id === "string" && /^[\w-]{1,100}$/.test(input.prior_run_id) ? input.prior_run_id : null;
  const conversationId = typeof input.conversation_id === "string" && /^[0-9a-f-]{36}$/i.test(input.conversation_id) ? input.conversation_id : undefined;
  let trimmed = false;
  const build = () => JSON.stringify({ messages, app_events: [], prior_run_id: priorRunId, formats: ["text"], conversation_id: conversationId, history_trimmed: trimmed || undefined });
  // Drop the oldest turns until the request fits Grade's size limit.
  while (Buffer.byteLength(build()) > MAX_BODY && messages.length > 1) {
    messages = messages.slice(messages[0].role === "user" && messages[1]?.role === "assistant" ? 2 : 1);
    trimmed = true;
  }

  const ask = async (fresh) =>
    fetch(grade.AGENT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await token(fresh)}`,
        "x-model": MODEL(),
        "x-model-key": process.env.ANTHROPIC_API_KEY,
        ...(process.env.ANTHROPIC_WORKSPACE_ID ? { "x-model-workspace": process.env.ANTHROPIC_WORKSPACE_ID } : {}),
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: build(),
      signal: AbortSignal.timeout(140_000),
    });

  let res;
  try {
    res = await ask(false);
    if (res.status === 401) res = await ask(true); // token expired or revoked: mint once more
  } catch (err) {
    console.error("[grade-ai] request", err);
    const code = err?.code;
    return NextResponse.json({ error: code && REFUSALS[code] ? REFUSALS[code] : "Couldn't reach Grade AI. Please try again." }, { status: 502 });
  }

  if (!res.ok || !String(res.headers.get("content-type")).includes("text/event-stream")) {
    const body = await res.json().catch(() => ({}));
    console.error("[grade-ai] refused", res.status, body?.code);
    return NextResponse.json({ error: REFUSALS[body?.code] || body?.message || `Grade AI answered ${res.status}.` }, { status: res.status >= 400 ? res.status : 502 });
  }
  return new Response(res.body, {
    headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" },
  });
}
