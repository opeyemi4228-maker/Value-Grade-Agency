"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import clsx from "clsx";
import {
  BadgeCheck, BarChart3, Bell, CheckSquare, CornerDownLeft, FileBarChart2, FileText, FolderKanban, LayoutDashboard,
  LifeBuoy, LogOut, Menu, MessageSquareWarning, PanelLeft, Plus, Radar, Rocket, Search, Send, Settings, Users, Wallet, X, Zap, ChevronDown,
} from "lucide-react";
import Logo, { LogoMark } from "../Logo";
import { logOut } from "@/app/(auth)/actions";

const OVERVIEW = { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true };
const SETTINGS = { href: "/dashboard/settings", label: "Settings", icon: Settings };

// Grouped like a finance tool: setup, what's happening, money, analytics, then records.
// Client tabs depend on what VGA has enabled for the account (can_pay); staff get everything.
function navFor(user) {
  if (user.type === "creator") {
    return [
      { group: "Earnings", items: [OVERVIEW, { href: "/dashboard/payouts", label: "Payouts", icon: Wallet }, { href: "/dashboard/invoices", label: "Receipts", icon: FileText }] },
      { group: "Account", items: [{ href: "/dashboard/verification", label: "Verification", icon: BadgeCheck }] },
    ];
  }
  return [
    { group: null, items: [{ href: "/dashboard/get-started", label: "Get started", icon: Rocket }] },
    { group: "Workspace", items: [OVERVIEW, { href: "/dashboard/campaigns", label: "Campaigns", icon: FolderKanban }, { href: "/dashboard/creators", label: "Creators", icon: Users }] },
    {
      group: "Payments",
      items: [
        { href: "/dashboard/approvals", label: "Approvals", icon: CheckSquare, badge: true },
        { href: "/dashboard/payouts", label: "Payouts", icon: Send },
        ...(user.canPay ? [{ href: "/dashboard/quick-pay", label: "Quick pay", icon: Zap }] : []),
        { href: "/dashboard/disputes", label: "Disputes", icon: MessageSquareWarning },
        { href: "/dashboard/wallet", label: "Wallet", icon: Wallet },
      ],
    },
    { group: "Analytics", items: [{ href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 }, { href: "/dashboard/tracking", label: "Tracking", icon: Radar }] },
    { group: "Financials", items: [{ href: "/dashboard/reports", label: "Reports", icon: FileBarChart2 }, { href: "/dashboard/invoices", label: "Documents", icon: FileText }] },
  ];
}

const isActive = (pathname, { href, exact }) => (exact ? pathname === href : pathname.startsWith(href));

function Nav({ items, pending, collapsed, onNavigate }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const { href, label, icon: Icon, badge } = item;
        const active = isActive(pathname, item);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              title={collapsed ? label : undefined}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "relative flex items-center gap-3 rounded-xl py-2.5 text-[14px] font-medium tracking-[-0.01em] transition-colors",
                collapsed ? "justify-center px-0" : "px-3",
                active ? "bg-forest text-soft" : "text-forest/65 hover:bg-forest/[0.05] hover:text-forest",
              )}
            >
              {active && <span className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-r-full bg-orange" aria-hidden="true" />}
              <Icon className={clsx("size-[18px] shrink-0", active ? "text-orange" : "text-forest/45")} aria-hidden="true" />
              <span className={collapsed ? "sr-only" : "flex-1"}>{label}</span>
              {badge && pending > 0 &&
                (collapsed ? (
                  <span className="absolute top-1.5 right-2 size-2 rounded-full bg-orange ring-2 ring-white" aria-label={`${pending} pending`} />
                ) : (
                  <span className="rounded-full bg-orange px-2 py-0.5 text-[11px] font-semibold text-ink tabular-nums">{pending}<span className="sr-only"> pending</span></span>
                ))}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Close a popover on outside click / Escape.
function useDismiss(open, setOpen, ref) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen, ref]);
}

// ⌘K palette: jump to any page or campaign.
function CommandPalette({ open, onClose, entries }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [index, setIndex] = useState(0);
  const input = useRef(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setIndex(0);
      setTimeout(() => input.current?.focus(), 10);
    }
  }, [open]);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (t ? entries.filter((e) => `${e.label} ${e.group}`.toLowerCase().includes(t)) : entries).slice(0, 9);
  }, [q, entries]);

  if (!open) return null;
  const go = (e) => {
    onClose();
    router.push(e.href);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search">
      <button className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} aria-label="Close search" tabIndex={-1} />
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-[0_30px_80px_-20px_rgb(1_28_19/0.5)] ring-1 ring-forest/10">
        <div className="flex items-center gap-3 border-b border-forest/[0.07] px-4">
          <Search className="size-4 shrink-0 text-forest/40" aria-hidden="true" />
          <input
            ref={input}
            value={q}
            onChange={(e) => { setQ(e.target.value); setIndex(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(i + 1, results.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
              if (e.key === "Enter" && results[index]) go(results[index]);
              if (e.key === "Escape") onClose();
            }}
            placeholder="Search pages and campaigns"
            className="h-13 w-full bg-transparent text-[15px] font-medium text-forest outline-none placeholder:text-forest/35"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results[index] ? `palette-${index}` : undefined}
          />
          <kbd className="rounded-md bg-forest/[0.06] px-1.5 py-0.5 text-[11px] font-medium text-forest/50">Esc</kbd>
        </div>
        <ul id="palette-results" role="listbox" className="max-h-80 overflow-y-auto p-1.5">
          {results.length ? (
            results.map((e, i) => {
              const Icon = e.icon;
              return (
                <li key={e.href} id={`palette-${i}`} role="option" aria-selected={i === index}>
                  <button
                    type="button"
                    onMouseEnter={() => setIndex(i)}
                    onClick={() => go(e)}
                    className={clsx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left", i === index ? "bg-forest/[0.05]" : "")}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-forest/[0.05] text-forest/60"><Icon className="size-4" aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-medium text-forest">{e.label}</span>
                      <span className="block text-[12px] font-medium text-muted">{e.group}</span>
                    </span>
                    {i === index && <CornerDownLeft className="size-3.5 text-forest/35" aria-hidden="true" />}
                  </button>
                </li>
              );
            })
          ) : (
            <li className="px-3 py-8 text-center text-[13px] font-medium text-muted">No matches for &ldquo;{q}&rdquo;</li>
          )}
        </ul>
      </div>
    </div>
  );
}

function Notifications({ notices }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(open, setOpen, ref);
  const count = notices.length;
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={count ? `Notifications, ${count} new` : "Notifications"}
        className={clsx("relative grid size-10 place-items-center rounded-xl transition-colors", open ? "bg-white text-forest ring-1 ring-forest/10" : "text-forest/60 hover:bg-white hover:text-forest")}
      >
        <Bell className="size-[18px]" aria-hidden="true" />
        {count > 0 && <span className="absolute top-2 right-2.5 size-2 rounded-full bg-orange ring-2 ring-soft" aria-hidden="true" />}
      </button>
      {open && (
        <div className="absolute top-full right-0 z-40 mt-2 w-80 overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_-20px_rgb(1_28_19/0.4)] ring-1 ring-forest/[0.08]">
          <p className="border-b border-forest/[0.06] px-4 py-3 text-[13.5px] font-semibold text-forest">Notifications</p>
          {count ? (
            <ul className="max-h-80 divide-y divide-forest/[0.05] overflow-y-auto">
              {notices.map((n) => (
                <li key={n.id}>
                  <Link href={n.href} onClick={() => setOpen(false)} className="flex gap-3 px-4 py-3 hover:bg-forest/[0.02]">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-orange" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold text-forest">{n.title}</span>
                      {n.body && <span className="block truncate text-[12px] font-medium text-muted">{n.body}</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-8 text-center text-[13px] font-medium text-muted">You&apos;re all caught up.</p>
          )}
        </div>
      )}
    </div>
  );
}

function AccountMenu({ user, initials }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(open, setOpen, ref);
  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="true" aria-label="Account menu" className="flex items-center gap-1 rounded-full p-0.5 pr-1.5 transition-colors hover:bg-white">
        <span className="grid size-9 place-items-center rounded-full bg-orange text-[12px] font-bold text-ink ring-2 ring-white">{initials}</span>
        <ChevronDown className={clsx("size-3.5 text-forest/45 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute top-full right-0 z-40 mt-2 w-64 overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_24px_60px_-20px_rgb(1_28_19/0.4)] ring-1 ring-forest/[0.08]">
          <div className="px-3 py-2.5">
            <p className="truncate text-[13.5px] font-semibold text-forest">{user.name}</p>
            <p className="truncate text-[12px] font-medium text-muted">{user.company || user.email}</p>
          </div>
          <div className="my-1 h-px bg-forest/[0.06]" />
          <Link href="/dashboard/settings" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium text-forest/75 hover:bg-forest/[0.04] hover:text-forest">
            <Settings className="size-4 text-forest/45" aria-hidden="true" /> Settings
          </Link>
          <Link href="/contact#enquiry" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium text-forest/75 hover:bg-forest/[0.04] hover:text-forest">
            <LifeBuoy className="size-4 text-forest/45" aria-hidden="true" /> Help &amp; support
          </Link>
          <form action={logOut}>
            <button type="submit" className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium text-forest/75 hover:bg-forest/[0.04] hover:text-forest">
              <LogOut className="size-4 text-forest/45" aria-hidden="true" /> Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default function PortalShell({ user, linked, pending = 0, demo, campaigns = [], notices = [], children }) {
  const [open, setOpen] = useState(false); // mobile drawer
  const [collapsed, setCollapsed] = useState(false); // desktop rail
  const [palette, setPalette] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    try { setCollapsed(localStorage.getItem("vga_sidebar") === "collapsed"); } catch {}
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const toggleRail = () =>
    setCollapsed((c) => {
      try { localStorage.setItem("vga_sidebar", c ? "open" : "collapsed"); } catch {}
      return !c;
    });

  const groups = useMemo(() => (linked ? navFor(user) : [{ group: "Getting started", items: [OVERVIEW] }]), [linked, user]);
  const initials = user.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const entries = useMemo(
    () => [
      ...groups.flatMap(({ group, items }) => items.map((i) => ({ label: i.label, href: i.href, icon: i.icon, group: `Page${group ? ` · ${group}` : ""}` }))),
      { label: SETTINGS.label, href: SETTINGS.href, icon: SETTINGS.icon, group: "Page · Account" },
      ...campaigns.map((c) => ({ label: c.name, href: `/dashboard/campaigns/${encodeURIComponent(c.id)}`, icon: FolderKanban, group: "Campaign" })),
      { label: "Contact your VGA lead", href: "/contact#enquiry", icon: LifeBuoy, group: "Help" },
    ],
    [groups, campaigns],
  );

  const sidebar = (rail) => (
    <div className="flex h-full flex-col">
      <div className={clsx("flex h-10 items-center", rail ? "justify-center" : "px-1")}>
        {rail ? <Link href="/dashboard" aria-label="Overview"><LogoMark className="h-auto w-11" /></Link> : <Logo tone="dark" />}
      </div>
      {!rail && <p className="mt-6 px-3 text-[12px] font-medium text-forest/45">{user.isStaff ? "VGA staff workspace" : user.type === "client" ? "Client portal" : "Creator portal"}</p>}
      <nav className={clsx("space-y-5", rail ? "mt-8" : "mt-4")} aria-label="Portal">
        {groups.map(({ group, items }) => (
          <div key={group}>
            {group && (rail ? <div className="mx-auto mb-2 h-px w-6 bg-forest/10" aria-hidden="true" /> : <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-forest/40 uppercase">{group}</p>)}
            <Nav items={items} pending={pending} collapsed={rail} onNavigate={() => setOpen(false)} />
          </div>
        ))}
      </nav>
      <div className="mt-auto space-y-1 pt-4">
        {!rail && (
          <Link href="/contact#enquiry" className="mb-3 block rounded-2xl bg-gradient-to-br from-forest to-emerald p-4 text-soft transition-transform hover:-translate-y-0.5">
            <LifeBuoy className="size-5 text-orange" aria-hidden="true" />
            <span className="mt-3 block text-[14px] font-semibold tracking-[-0.01em]">Talk to your VGA lead</span>
            <span className="mt-0.5 block text-[12.5px] font-medium text-soft/60">Questions about a campaign or payout? We reply within one business day.</span>
          </Link>
        )}
        <div className="border-t border-forest/[0.08] pt-3" />
        <Nav items={[SETTINGS]} collapsed={rail} onNavigate={() => setOpen(false)} />
        <form action={logOut}>
          <button type="submit" title={rail ? "Log out" : undefined} className={clsx("flex w-full items-center gap-3 rounded-xl py-2.5 text-[14px] font-medium text-forest/65 hover:bg-forest/[0.05] hover:text-forest", rail ? "justify-center" : "px-3")}>
            <LogOut className="size-[18px] text-forest/45" aria-hidden="true" /> <span className={rail ? "sr-only" : ""}>Log out</span>
          </button>
        </form>
        <div className={clsx("mt-3 flex items-center gap-3 rounded-xl bg-forest/[0.04]", rail ? "justify-center p-2" : "p-3")} title={rail ? user.name : undefined}>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-orange text-[12px] font-bold text-ink">{initials}</span>
          {!rail && (
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold text-forest">{user.name}</span>
              <span className="block truncate text-[11.5px] font-medium text-forest/50">{user.company || user.email}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className={clsx("min-h-dvh bg-soft lg:grid lg:transition-[grid-template-columns] lg:duration-300", collapsed ? "lg:grid-cols-[4.75rem_1fr]" : "lg:grid-cols-[17rem_1fr]")}>
      <a href="#portal-main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-full focus:bg-orange focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>

      <aside className={clsx("no-scrollbar sticky top-0 hidden h-dvh overflow-x-hidden overflow-y-auto border-r border-forest/[0.08] bg-white lg:block", collapsed ? "px-3 py-5" : "p-5")}>{sidebar(collapsed)}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} aria-label="Close menu" />
          <div className="absolute inset-y-0 left-0 w-72 bg-white p-5 shadow-2xl">
            <button onClick={() => setOpen(false)} className="absolute top-4 right-4 grid size-9 place-items-center rounded-lg text-forest/60 hover:bg-forest/5" aria-label="Close menu"><X className="size-5" /></button>
            {sidebar(false)}
          </div>
        </div>
      )}

      <div className="min-w-0">
        {demo && (
          <p className="flex items-center justify-center gap-2 bg-gradient-to-r from-ink via-forest to-ink px-5 py-2 text-center text-[12.5px] font-medium text-soft/75 sm:px-8">
            <span className="size-1.5 shrink-0 animate-pulse-dot rounded-full bg-orange" aria-hidden="true" />
            <span><span className="font-semibold text-soft">Demo mode.</span> Showing sample Grade data. Add the Grade API keys to go live.</span>
          </p>
        )}

        {/* Top bar: stays pinned; gains a hairline and blur once the page scrolls under it. */}
        <header
          className={clsx(
            "sticky top-0 z-30 border-b transition-[background-color,border-color,box-shadow] duration-200",
            scrolled ? "border-forest/[0.08] bg-soft/85 shadow-[0_8px_24px_-20px_rgb(0_47_31/0.35)] backdrop-blur-xl" : "border-transparent bg-soft",
          )}
        >
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-8">
            <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-xl text-forest/70 hover:bg-white hover:text-forest lg:hidden" aria-label="Open menu" aria-expanded={open}>
              <Menu className="size-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={toggleRail} className="hidden size-10 place-items-center rounded-xl text-forest/55 hover:bg-white hover:text-forest lg:grid" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-pressed={collapsed} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
              <PanelLeft className="size-[18px]" aria-hidden="true" />
            </button>
            <Link href="/dashboard" className="lg:hidden" aria-label="Overview"><LogoMark className="h-6 w-auto" /></Link>

            {/* Search sits on the left, as the primary way to move around. */}
            <button
              type="button"
              onClick={() => setPalette(true)}
              className="ml-1 flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-xl bg-white px-3 text-[13px] font-medium text-forest/40 ring-1 ring-forest/[0.08] transition-colors hover:text-forest/60 hover:ring-forest/20 sm:max-w-md"
              aria-label="Search pages and campaigns"
            >
              <Search className="size-4 shrink-0" aria-hidden="true" />
              <span className="hidden flex-1 truncate text-left sm:block">Search or jump to…</span>
              <kbd className="hidden rounded-md bg-forest/[0.06] px-1.5 py-0.5 text-[11px] font-medium text-forest/50 sm:block">⌘K</kbd>
            </button>

            <div className="ml-auto flex items-center gap-1.5">
              <Link
                href={user.type === "client" ? (linked && user.canEdit ? "/dashboard/campaigns/new" : "/contact#proposal") : "/contact#enquiry"}
                className="hidden h-10 items-center gap-1.5 rounded-xl bg-forest px-3.5 text-[13.5px] font-medium text-soft transition-colors hover:bg-emerald md:inline-flex"
              >
                <Plus className="size-4 text-orange" aria-hidden="true" />
                {user.type === "client" ? (linked && user.canEdit ? "New campaign" : "New campaign brief") : "Contact VGA"}
              </Link>
              <Notifications notices={notices} />
              <AccountMenu user={user} initials={initials} />
            </div>
          </div>
        </header>

        <main id="portal-main" className="mx-auto max-w-6xl px-4 pt-4 pb-10 sm:px-8 sm:pt-6">{children}</main>
      </div>

      <CommandPalette open={palette} onClose={() => setPalette(false)} entries={entries} />
    </div>
  );
}
