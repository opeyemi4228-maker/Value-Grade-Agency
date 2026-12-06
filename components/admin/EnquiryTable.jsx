"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { LoaderCircle, UserRound, X } from "lucide-react";
import { bulkAssign, bulkStatus } from "@/app/admin/actions";
import { fmtMoney, followState, priorityMeta } from "@/lib/admin/lead";
import { fmtDateTime, fmtShortDate, timeAgo } from "./format";
import { Avatar, IntentBadge, PriorityFlag, SampleTag, StatusBadge } from "./ui";

const BULK = [
  { id: "contacted", label: "Mark contacted" },
  { id: "qualified", label: "Mark qualified" },
  { id: "converted", label: "Mark converted" },
  { id: "archived", label: "Archive" },
];

export function FollowUpCell({ e, today }) {
  if (!e.followUpOn) return <span className="text-forest/35">—</span>;
  const state = followState(e, today);
  const label = fmtShortDate(`${e.followUpOn}T12:00:00Z`);
  if (state === "overdue") return <span className="rounded-md bg-[#fdecea] px-1.5 py-0.5 text-[12px] font-bold text-[#b42318]">{label} · overdue</span>;
  if (state === "today") return <span className="rounded-md bg-orange/12 px-1.5 py-0.5 text-[12px] font-bold text-orange-deep">Today</span>;
  return <span className={clsx("text-[12.5px]", state ? "text-forest/75" : "text-forest/40 line-through")}>{label}</span>;
}

function AssignMenu({ owners, onAssign, disabled }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  if (!open)
    return (
      <button disabled={disabled} onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-soft/85 ring-1 ring-soft/20 hover:bg-soft hover:text-forest disabled:opacity-50">
        <UserRound className="size-3.5" aria-hidden="true" /> Assign owner
      </button>
    );
  return (
    <form
      className="flex items-center gap-1.5"
      onSubmit={(ev) => {
        ev.preventDefault();
        onAssign(name.trim());
        setOpen(false);
        setName("");
      }}
    >
      <input
        autoFocus
        list="bulk-owner-options"
        value={name}
        onChange={(ev) => setName(ev.target.value)}
        maxLength={60}
        placeholder="Name (empty = unassign)"
        aria-label="Owner name"
        className="h-7 w-48 rounded-full bg-soft px-3 text-xs text-forest outline-none placeholder:text-forest/40"
      />
      <datalist id="bulk-owner-options">
        {owners.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
      <button className="rounded-full bg-orange px-3 py-1 text-xs font-bold text-ink">Apply</button>
      <button type="button" onClick={() => setOpen(false)} className="text-xs font-semibold text-soft/70 hover:text-soft">
        Cancel
      </button>
    </form>
  );
}

export default function EnquiryTable({ rows, showIntent = true, creator = false, owners = [], today }) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [selected, setSelected] = useState(() => new Set());
  const [pending, start] = useTransition();
  const all = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggle = (id) =>
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  const run = (fn) =>
    start(async () => {
      await fn([...selected]);
      setSelected(new Set());
      router.refresh();
    });
  const tagHref = (tag) => {
    const sp = new URLSearchParams(search);
    sp.set("tag", tag);
    sp.delete("page");
    return `${pathname}?${sp}`;
  };

  return (
    <div className="relative">
      {selected.size > 0 && (
        <div className="sticky top-16 z-10 flex flex-wrap items-center gap-2 border-b border-line bg-forest px-5 py-2.5 text-soft">
          <span className="text-[13px] font-bold">{selected.size} selected</span>
          <span className="mx-1 h-4 w-px bg-soft/20" aria-hidden="true" />
          {BULK.map((b) => (
            <button key={b.id} disabled={pending} onClick={() => run((ids) => bulkStatus(ids, b.id))} className="rounded-full px-3 py-1 text-xs font-semibold text-soft/85 ring-1 ring-soft/20 hover:bg-soft hover:text-forest disabled:opacity-50">
              {b.label}
            </button>
          ))}
          <AssignMenu owners={owners} disabled={pending} onAssign={(owner) => run((ids) => bulkAssign(ids, owner))} />
          {pending && <LoaderCircle className="size-4 animate-spin" aria-label="Saving" />}
          <button onClick={() => setSelected(new Set())} className="ml-auto grid size-7 place-items-center rounded-full hover:bg-soft/10" aria-label="Clear selection">
            <X className="size-4" />
          </button>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className={clsx("w-full min-w-[1040px] text-left text-[13px] transition-opacity", pending && "opacity-60")}>
          <thead>
            <tr className="text-[10.5px] font-bold tracking-[0.1em] text-forest/45 uppercase">
              <th className="w-12 py-3 pl-5">
                <input
                  type="checkbox"
                  checked={all}
                  onChange={() => setSelected(all ? new Set() : new Set(rows.map((r) => r.id)))}
                  aria-label="Select all on this page"
                  className="size-4 cursor-pointer rounded accent-forest"
                />
              </th>
              <th className="py-3 font-bold">{creator ? "Creator" : "From"}</th>
              {showIntent && <th className="py-3 font-bold">Type</th>}
              <th className="py-3 font-bold">{creator ? "Platform · niche" : "Service"}</th>
              {!creator && <th className="py-3 font-bold">Value / budget</th>}
              <th className="py-3 font-bold">Owner</th>
              <th className="py-3 font-bold">Follow-up</th>
              <th className="py-3 font-bold">Received</th>
              <th className="py-3 pr-5 text-right font-bold">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => {
              const go = () => router.push(`/admin/enquiries/${e.id}`);
              const pr = priorityMeta(e.priority);
              return (
                <tr
                  key={e.id}
                  onClick={(ev) => !ev.target.closest("input,a,button") && go()}
                  className={clsx("cursor-pointer border-t border-line/70 transition-colors hover:bg-soft/70", selected.has(e.id) && "bg-orange/[0.04]", e.status === "new" && "font-semibold")}
                >
                  <td className="relative py-3 pl-5">
                    {(e.priority === "urgent" || e.priority === "high") && <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full" style={{ background: pr.color }} aria-hidden="true" />}
                    <input type="checkbox" checked={selected.has(e.id)} onChange={() => toggle(e.id)} aria-label={`Select ${e.company || e.fullName}`} className="size-4 cursor-pointer rounded accent-forest" />
                  </td>
                  <td className="py-3 pr-4">
                    <a href={`/admin/enquiries/${e.id}`} onClick={(ev) => (ev.preventDefault(), go())} className="flex items-center gap-3">
                      <Avatar name={e.fullName} className="size-8 text-[11px]" />
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 text-forest">
                          {e.status === "new" && <span className="size-1.5 shrink-0 rounded-full bg-orange" aria-label="Unread" />}
                          <span className="max-w-[200px] truncate">{e.company || e.fullName}</span>
                          <PriorityFlag priority={e.priority} />
                          {e.sample && <SampleTag />}
                        </span>
                        <span className="block max-w-[240px] truncate text-xs font-normal text-forest/50">{e.company ? `${e.fullName} · ${e.email}` : e.email}</span>
                      </span>
                    </a>
                    {e.tags?.length > 0 && (
                      <span className="mt-1.5 flex max-w-[280px] flex-wrap gap-1 pl-11">
                        {e.tags.slice(0, 3).map((t) => (
                          <a key={t} href={tagHref(t)} onClick={(ev) => (ev.preventDefault(), router.push(tagHref(t)))} className="rounded-md bg-forest/[0.05] px-1.5 py-px text-[10.5px] font-semibold text-forest/60 hover:bg-forest/10 hover:text-forest">
                            #{t}
                          </a>
                        ))}
                        {e.tags.length > 3 && <span className="text-[10.5px] text-forest/40">+{e.tags.length - 3}</span>}
                      </span>
                    )}
                  </td>
                  {showIntent && (
                    <td className="py-3 pr-4">
                      <IntentBadge intent={e.intent} />
                    </td>
                  )}
                  <td className="max-w-[200px] truncate py-3 pr-4 font-normal text-forest/70">{(creator ? e.role : e.service) || "—"}</td>
                  {!creator && (
                    <td className="py-3 pr-4 whitespace-nowrap">
                      {e.dealValue != null ? (
                        <span className="font-bold text-forest tabular-nums" title="Estimated deal value">
                          {fmtMoney(e.dealValue, e.dealCurrency, { compact: true })}
                        </span>
                      ) : (
                        <span className="font-normal text-forest/60">{e.budget || "—"}</span>
                      )}
                    </td>
                  )}
                  <td className="py-3 pr-4 font-normal whitespace-nowrap">{e.owner ? <span className="text-forest/80">{e.owner}</span> : <span className="text-forest/35">Unassigned</span>}</td>
                  <td className="py-3 pr-4 font-normal whitespace-nowrap">
                    <FollowUpCell e={e} today={today} />
                  </td>
                  <td className="py-3 pr-4 font-normal whitespace-nowrap text-forest/60" title={fmtDateTime(e.createdAt)}>
                    {timeAgo(e.createdAt)}
                  </td>
                  <td className="py-3 pr-5 text-right">
                    <StatusBadge status={e.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
