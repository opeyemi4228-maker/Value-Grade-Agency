"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ArrowUp, Check, Loader2, MailCheck, RotateCcw, Sparkles, Square, Wand2, X } from "lucide-react";
import { adminKycInvite, adminKycManage, adminReviewPost, adminTestEmail } from "@/app/admin/grade-actions";
import { btn } from "./ui";

function Note({ state }) {
  if (state?.error) return <p role="alert" className="text-[12.5px] font-semibold text-red-700">{state.error}</p>;
  if (state?.message) return <p role="status" className="text-[12.5px] font-semibold text-emerald-700">{state.message}</p>;
  return null;
}

const input = "h-10 w-full rounded-lg border border-line bg-white px-3 text-[13.5px] text-forest outline-none focus:border-forest/50";

// ---- KYC ----------------------------------------------------------------------------------

export function KycInviteForm({ left }) {
  const [state, action, pending] = useActionState(adminKycInvite, {});
  return (
    <form action={action} className="space-y-3">
      <label className="block text-[12.5px] font-bold text-forest">Creator&apos;s email
        <input name="email" type="email" required placeholder="creator@example.com" className={`${input} mt-1`} />
      </label>
      <label className="flex items-start gap-2 text-[12.5px] text-forest/70">
        <input type="checkbox" name="confirm" className="mt-0.5 size-4 accent-[#002F1F]" />
        <span>I understand a new person uses one of Grade&apos;s lifetime invites{typeof left === "number" ? ` (about ${left} left)` : ""}. Resending to someone already listed is free.</span>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={btn("primary")}>{pending && <Loader2 className="size-4 animate-spin" />} Send invite</button>
        <Note state={state} />
      </div>
    </form>
  );
}

export function KycRowActions({ connectionId, canCancel }) {
  const [state, action, pending] = useActionState(adminKycManage, {});
  const [confirm, setConfirm] = useState(null);
  if (state?.ok) return <Note state={state} />;
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {confirm ? (
        <form action={action} className="flex items-center gap-2">
          <input type="hidden" name="connectionId" value={connectionId} />
          <input type="hidden" name="op" value={confirm} />
          <span className="text-[12px] font-semibold text-forest/60">{confirm === "remove" ? "Remove? The invite isn't refunded." : "Cancel invite?"}</span>
          <button type="submit" disabled={pending} className="inline-flex h-8 items-center gap-1 rounded-lg bg-red-600 px-2.5 text-[12px] font-bold text-white">{pending && <Loader2 className="size-3.5 animate-spin" />} Yes</button>
          <button type="button" onClick={() => setConfirm(null)} className="h-8 rounded-lg px-2 text-[12px] font-semibold text-forest/60 hover:bg-soft">No</button>
        </form>
      ) : (
        <>
          {canCancel && <button type="button" onClick={() => setConfirm("cancel")} className="h-8 rounded-lg px-2.5 text-[12px] font-semibold text-forest ring-1 ring-line hover:bg-soft">Cancel invite</button>}
          <button type="button" onClick={() => setConfirm("remove")} className="h-8 rounded-lg px-2.5 text-[12px] font-semibold text-red-700 ring-1 ring-line hover:bg-red-50">Remove</button>
        </>
      )}
      <Note state={state} />
    </div>
  );
}

// ---- Content review -----------------------------------------------------------------------

export function ReviewButtons({ id, status }) {
  const [state, action, pending] = useActionState(adminReviewPost, {});
  const current = state?.ok ? state.status : status;
  return (
    <form action={action} className="flex flex-wrap items-center justify-end gap-1.5">
      <input type="hidden" name="id" value={id} />
      {[
        ["APPROVED", "Approve", Check, "bg-[#0b6b45] text-white"],
        ["REJECTED", "Reject", X, "bg-red-600 text-white"],
        ["UNREVIEWED", "Reset", RotateCcw, "bg-forest/10 text-forest"],
      ].map(([value, label, Icon, on]) => (
        <button key={value} type="submit" name="status" value={value} disabled={pending || current === value} aria-pressed={current === value}
          className={clsx("inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[12px] font-bold disabled:cursor-default", current === value ? on : "text-forest ring-1 ring-line hover:bg-soft")}>
          <Icon className="size-3.5" aria-hidden="true" /> {label}
        </button>
      ))}
      {pending && <Loader2 className="size-4 animate-spin text-forest/50" />}
      <Note state={state} />
    </form>
  );
}

// ---- Email test ---------------------------------------------------------------------------

export function TestEmailButton() {
  const [state, action, pending] = useActionState(adminTestEmail, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <button type="submit" disabled={pending} className={btn("primary")}>{pending ? <Loader2 className="size-4 animate-spin" /> : <MailCheck className="size-4" />} Send a test email</button>
      <Note state={state} />
    </form>
  );
}

// ---- Grade AI -----------------------------------------------------------------------------

const SUGGESTIONS = [
  "Which payouts are due now, and does the wallet cover them?",
  "What were our top 5 posts in the last 30 days?",
  "Which campaigns still need setting up?",
  "Which creators haven't finished onboarding?",
];

// Parse Grade's server-sent events from a fetch stream.
async function* events(stream) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n\n")) >= 0) {
      const chunk = buf.slice(0, i);
      buf = buf.slice(i + 2);
      let event = "message";
      const data = [];
      for (const line of chunk.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
      }
      try { yield { event, data: data.length ? JSON.parse(data.join("\n")) : {} }; } catch { /* ignore malformed */ }
    }
  }
}

const OUTCOME = {
  refused_access: "Grade refused access.", session_expired: "The session expired. Ask again.", tool_failed: "Grade couldn't fetch some data. Ask again.",
  model_error: "The AI model had a problem. Ask again.", stream_error: "The answer was interrupted. Ask again.", max_tokens: "The answer was too long and got cut off.",
  refusal: "The assistant declined to answer.", step_cap: "The question needed too many steps. Try a narrower question.", budget_exhausted: "Grade AI's budget is used up for now.",
  worker_exception: "Grade had an internal problem. Ask again.",
};

export function GradeAIChat({ ready }) {
  const [messages, setMessages] = useState([]); // { role, content, steps?, actions?, error? }
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [runId, setRunId] = useState(null);
  const [conversationId] = useState(() => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : undefined));
  const abort = useRef(null);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages]);

  const update = (fn) => setMessages((m) => { const copy = m.slice(); copy[copy.length - 1] = fn({ ...copy[copy.length - 1] }); return copy; });

  async function ask(question) {
    const q = question.trim().slice(0, 2000);
    if (!q || busy) return;
    const history = [...messages.filter((m) => !m.error && m.content).map(({ role, content }) => ({ role, content })), { role: "user", content: q }];
    setMessages((m) => [...m, { role: "user", content: q }, { role: "assistant", content: "", steps: [], actions: [] }]);
    setText("");
    setBusy(true);
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      const res = await fetch("/api/admin/grade-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, prior_run_id: runId, conversation_id: conversationId }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => ({}));
        update((m) => ({ ...m, error: body.error || "Grade AI isn't available right now." }));
        return;
      }
      let completed = false;
      for await (const { event, data } of events(res.body)) {
        if (event === "run_started" && data.run_id) setRunId(data.run_id);
        else if (event === "step_started") update((m) => ({ ...m, steps: [...(m.steps || []), String(data.tool || "").replace(/_/g, " ")] }));
        else if (event === "text") update((m) => ({ ...m, content: m.content + (data.delta || "") }));
        else if (event === "action" && data.proposal_token) update((m) => ({ ...m, actions: [...(m.actions || []), { id: data.action_id, label: data.text || String(data.action || "Change").replace(/^prepare_/, "").replace(/_/g, " "), token: data.proposal_token }] }));
        else if (event === "turn_completed") { completed = true; if (data.run_outcome && data.run_outcome !== "answered") update((m) => ({ ...m, error: OUTCOME[data.run_outcome] || "Grade AI couldn't finish that answer." })); }
        else if (event === "error") update((m) => ({ ...m, error: "The answer was interrupted. Ask again." }));
      }
      if (!completed) update((m) => (m.error ? m : { ...m, error: m.content ? "The answer may be incomplete." : "The answer was interrupted. Ask again." }));
    } catch (err) {
      update((m) => ({ ...m, error: err.name === "AbortError" ? "Stopped." : "Couldn't reach Grade AI. Check your connection." }));
    } finally {
      setBusy(false);
      abort.current = null;
    }
  }

  return (
    <div className="flex min-h-[32rem] flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto pb-4" aria-live="polite">
        {messages.length === 0 && (
          <div className="py-6 text-center">
            <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-orange/15 text-orange-deep"><Sparkles className="size-5" aria-hidden="true" /></span>
            <p className="mt-3 text-[15px] font-bold text-forest">Ask about VGA&apos;s campaigns, creators and payouts</p>
            <p className="mt-1 text-[12.5px] text-forest/55">Answers come from VGA&apos;s live Grade data. Grade AI can propose changes, which you apply with a click. It never moves money.</p>
            <div className="mx-auto mt-5 grid max-w-2xl gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" disabled={!ready || busy} onClick={() => ask(s)} className="rounded-xl bg-white px-3.5 py-3 text-left text-[13px] font-semibold text-forest ring-1 ring-line hover:ring-forest/30 disabled:opacity-50">{s}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            {m.role === "user" ? (
              <p className="max-w-[85%] rounded-2xl rounded-br-md bg-forest px-4 py-2.5 text-[14px] whitespace-pre-wrap text-soft">{m.content}</p>
            ) : (
              <div className="max-w-[92%] space-y-2">
                {m.steps?.length > 0 && <p className="text-[11.5px] font-semibold text-forest/45">Checked: {[...new Set(m.steps)].join(" · ")}</p>}
                {(m.content || (busy && i === messages.length - 1)) && (
                  <div className="rounded-2xl rounded-bl-md bg-white px-4 py-3 text-[14px] leading-6 whitespace-pre-wrap text-forest ring-1 ring-line">
                    {m.content || <span className="inline-flex items-center gap-2 text-forest/50"><Loader2 className="size-4 animate-spin" /> Looking at Grade…</span>}
                  </div>
                )}
                {m.actions?.map((a) => <ApplyAction key={a.id || a.token.slice(-12)} action={a} />)}
                {m.error && <p role="alert" className="text-[12.5px] font-semibold text-red-700">{m.error}</p>}
              </div>
            )}
          </div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="sticky bottom-0 flex items-end gap-2 rounded-2xl bg-white p-2 ring-1 ring-line">
        <textarea value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(text); } }}
          rows={1} maxLength={2000} disabled={!ready} placeholder={ready ? "Ask Grade AI…" : "Add ANTHROPIC_API_KEY to enable Grade AI"} aria-label="Question for Grade AI"
          className="max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-[14px] text-forest outline-none disabled:opacity-60" />
        {busy ? (
          <button type="button" onClick={() => abort.current?.abort()} className="grid size-10 place-items-center rounded-xl bg-forest/10 text-forest" aria-label="Stop"><Square className="size-4" /></button>
        ) : (
          <button type="submit" disabled={!ready || !text.trim()} className="grid size-10 place-items-center rounded-xl bg-forest text-soft disabled:opacity-40" aria-label="Send"><ArrowUp className="size-4" /></button>
        )}
      </form>
      {messages.length > 0 && !busy && (
        <button type="button" onClick={() => { setMessages([]); setRunId(null); }} className="mt-2 self-start text-[12px] font-semibold text-forest/50 hover:text-forest">Start a new conversation</button>
      )}
    </div>
  );
}

function ApplyAction({ action }) {
  const [state, setState] = useState({ step: "idle" });
  async function apply() {
    setState({ step: "busy" });
    try {
      const res = await fetch("/api/admin/grade-ai/commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ proposal_token: action.token }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) return setState({ step: "error", message: body.error || "Couldn't apply this change." });
      setState({ step: "done", message: body.status === "saved" ? "Applied in Grade." : body.status === "partial" ? "Partly applied. Check the details in Grade." : "Grade refused this change." });
    } catch {
      setState({ step: "error", message: "Couldn't reach the server." });
    }
  }
  return (
    <div className="rounded-xl bg-orange/10 p-3">
      <p className="flex items-start gap-2 text-[13px] font-semibold whitespace-pre-wrap text-forest"><Wand2 className="mt-0.5 size-4 shrink-0 text-orange-deep" aria-hidden="true" />{action.label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {state.step !== "done" && <button type="button" onClick={apply} disabled={state.step === "busy"} className={btn("primary")}>{state.step === "busy" && <Loader2 className="size-4 animate-spin" />} Apply in Grade</button>}
        {state.message && <p role={state.step === "error" ? "alert" : "status"} className={clsx("text-[12.5px] font-semibold", state.step === "error" ? "text-red-700" : "text-emerald-700")}>{state.message}</p>}
      </div>
    </div>
  );
}
