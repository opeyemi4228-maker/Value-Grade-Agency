"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import clsx from "clsx";
import {
  Bell,
  CalendarClock,
  ExternalLink,
  Plug,
  Inbox,
  LayoutDashboard,
  LogOut,
  MailPlus,
  Menu,
  Search,
  Settings,
  Sparkles,
  UserCog,
  Wallet,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { logout } from "@/app/admin/actions";
import { INTENT_META } from "@/lib/admin/metrics";
import { fmtShortDate, timeAgo } from "./format";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, badge: "total" },
  { href: "/admin/creators", label: "Creator applications", icon: Sparkles, badge: "creators" },
  { href: "/admin/subscribers", label: "Subscribers", icon: MailPlus },
  { href: "/admin/accounts", label: "Portal accounts", icon: UserCog },
  { href: "/admin/wallets", label: "Wallets", icon: Wallet },
  { href: "/admin/grade", label: "Grade", icon: Plug },
];
const NAV_BOTTOM = [{ href: "/admin/settings", label: "Settings", icon: Settings }];

function usePersisted(key, initial) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    try {
      const v = localStorage.getItem(key);
      if (v !== null) setValue(JSON.parse(v));
    } catch {}
  }, [key]);
  const set = (v) => {
    setValue(v);
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {}
  };
  return [value, set];
}

function NavLink({ item, collapsed, counts, onNavigate }) {
  const pathname = usePathname();
  const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
  const count = item.badge ? counts[item.badge] : 0;
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className={clsx(
        "group relative flex h-10 items-center gap-3 rounded-xl text-[13.5px] font-semibold transition-colors",
        collapsed ? "justify-center px-0" : "px-3",
        active ? "bg-forest text-soft shadow-[0_6px_16px_-8px_rgb(0_47_31/0.6)]" : "text-forest/65 hover:bg-forest/[0.05] hover:text-forest",
      )}
    >
      {active && <span className="absolute top-2 bottom-2 -left-3 w-[3px] rounded-r-full bg-orange" aria-hidden="true" />}
      <Icon className="size-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {count > 0 && (
        <span
          className={clsx(
            "rounded-full text-[10.5px] font-bold tabular-nums",
            collapsed ? "absolute top-1 right-1 grid size-4 place-items-center bg-orange text-ink" : "ml-auto px-2 py-0.5",
            !collapsed && (active ? "bg-orange text-ink" : "bg-orange/12 text-orange-deep"),
          )}
          aria-label={`${count} new`}
        >
          {collapsed ? "" : count}
        </span>
      )}
    </Link>
  );
}

function Sidebar({ collapsed, counts, onNavigate, mobile }) {
  return (
    <div className="flex h-full flex-col">
      <div className={clsx("flex h-16 items-center", collapsed ? "justify-center" : "justify-between px-5")}>
        <Link href="/admin" onClick={onNavigate} className="flex items-center gap-2.5" aria-label="VGA Admin, dashboard">
          <LogoMark className="h-6 w-auto" />
          {!collapsed && (
            <span className="flex items-baseline gap-1.5">
              <span className="text-[15px] font-extrabold tracking-[0.08em] text-forest">VGA</span>
              <span className="text-[11px] font-bold tracking-[0.18em] text-orange-deep uppercase">Admin</span>
            </span>
          )}
        </Link>
        {mobile && (
          <button onClick={onNavigate} className="grid size-8 place-items-center rounded-lg text-forest/60 hover:bg-forest/5" aria-label="Close menu">
            <X className="size-4" />
          </button>
        )}
      </div>

      <nav aria-label="Admin" className={clsx("flex flex-1 flex-col gap-1 pt-3", collapsed ? "px-2.5" : "px-4")}>
        {!collapsed && <p className="px-3 pb-1.5 text-[10.5px] font-bold tracking-[0.14em] text-forest/40 uppercase">Workspace</p>}
        {NAV.map((item) => (
          <NavLink key={item.href} item={item} collapsed={collapsed} counts={counts} onNavigate={onNavigate} />
        ))}
        <div className="my-4 h-px bg-line" />
        {NAV_BOTTOM.map((item) => (
          <NavLink key={item.href} item={item} collapsed={collapsed} counts={counts} onNavigate={onNavigate} />
        ))}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          title={collapsed ? "View website" : undefined}
          className={clsx("flex h-10 items-center gap-3 rounded-xl text-[13.5px] font-semibold text-forest/65 hover:bg-forest/[0.05] hover:text-forest", collapsed ? "justify-center" : "px-3")}
        >
          <ExternalLink className="size-[18px]" aria-hidden="true" />
          {!collapsed && "View website"}
        </a>

        <div className="mt-auto pb-4">
          {collapsed ? null : (
            <div className="relative mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-forest to-ink p-4 text-soft">
              <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
              <div className="relative">
                <span className="grid size-8 place-items-center rounded-lg bg-orange text-ink">
                  <Inbox className="size-4" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-bold">Reply within 24 hours</p>
                <p className="mt-1 text-xs leading-relaxed text-soft/65">
                  {counts.total > 0 ? `${counts.total} ${counts.total === 1 ? "enquiry is" : "enquiries are"} waiting for a first reply.` : "Every enquiry has a reply logged. Nice work."}
                </p>
                {counts.due > 0 && (
                  <Link href="/admin/enquiries?follow=due&sort=followup" onClick={onNavigate} className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-orange-soft hover:underline">
                    <CalendarClock className="size-3.5" aria-hidden="true" />
                    {counts.due} {counts.due === 1 ? "follow-up is" : "follow-ups are"} due
                  </Link>
                )}
                <Link
                  href="/admin/enquiries?status=new"
                  onClick={onNavigate}
                  className="mt-3 flex h-9 items-center justify-center rounded-full bg-soft/10 text-xs font-bold ring-1 ring-soft/20 transition-colors hover:bg-orange hover:text-ink hover:ring-orange"
                >
                  Open the inbox
                </Link>
              </div>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
}

// Slim tab on the sidebar edge, vertically centred. The arrow turns to show which way the
// sidebar will move; a label slides out on hover or keyboard focus.
function SidebarToggle({ collapsed, onToggle }) {
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";
  return (
    <button
      onClick={onToggle}
      aria-label={label}
      aria-expanded={!collapsed}
      className="group/edge absolute top-1/2 -right-3 z-40 flex h-14 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-forest text-soft shadow-[0_10px_24px_-8px_rgb(1_28_19/0.6),inset_0_1px_0_rgb(255_255_255/0.12)] ring-[3px] ring-[#f3f4f1] transition-[background-color,width,right,box-shadow] duration-200 ease-out hover:-right-4 hover:w-8 hover:bg-orange hover:text-ink focus-visible:-right-4 focus-visible:w-8 focus-visible:bg-orange focus-visible:text-ink focus-visible:outline-none active:scale-95"
    >
      <svg viewBox="0 0 24 24" className={clsx("size-4 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]", collapsed ? "rotate-0" : "rotate-180")} aria-hidden="true">
        <path d="M9 5.5 15.5 12 9 18.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="pointer-events-none absolute left-full ml-3 flex translate-x-[-6px] items-center gap-2 rounded-lg bg-ink px-2.5 py-1.5 text-[12px] font-semibold whitespace-nowrap text-soft opacity-0 shadow-lg transition-all duration-150 group-hover/edge:translate-x-0 group-hover/edge:opacity-100 group-focus-visible/edge:translate-x-0 group-focus-visible/edge:opacity-100">
        {label}
        <kbd className="rounded border border-soft/20 bg-soft/10 px-1 font-sans text-[10.5px] text-soft/75">⌘B</kbd>
      </span>
    </button>
  );
}

function useClickAway(open, setOpen) {
  const ref = useRef(null);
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
  }, [open, setOpen]);
  return ref;
}

function NotificationRow({ e, detail, onClick }) {
  return (
    <li>
      <Link href={`/admin/enquiries/${e.id}`} onClick={onClick} className="flex gap-3 px-4 py-3 hover:bg-soft">
        <span className="mt-1.5 size-2 shrink-0 rounded-[3px]" style={{ background: INTENT_META[e.intent]?.color }} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold text-forest">{e.company || e.fullName}</span>
          <span className="block truncate text-xs text-forest/55">{detail}</span>
        </span>
      </Link>
    </li>
  );
}

function Notifications({ items, dueItems, total, due, today }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("new");
  const ref = useClickAway(open, setOpen);
  const close = () => setOpen(false);
  const all = total + due;
  const tabs = [
    { id: "new", label: "Awaiting reply", count: total },
    { id: "due", label: "Follow-ups due", count: due },
  ];
  const list = tab === "new" ? items : dueItems;
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative grid size-10 place-items-center rounded-full border border-line bg-white text-forest/70 transition-colors hover:text-forest"
        aria-label={`Notifications: ${total} awaiting reply, ${due} follow-ups due`}
        aria-expanded={open}
      >
        <Bell className="size-[18px]" />
        {all > 0 && <span className={clsx("absolute top-2 right-2.5 size-2 rounded-full ring-2 ring-white", due > 0 ? "bg-[#b42318]" : "bg-orange")} aria-hidden="true" />}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_48px_-16px_rgb(1_28_19/0.25)]">
          <div className="flex gap-1 border-b border-line p-1.5" role="tablist" aria-label="Notifications">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={clsx("flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[12.5px] font-bold", tab === t.id ? "bg-forest text-soft" : "text-forest/60 hover:bg-soft")}
              >
                {t.label}
                <span className={clsx("rounded-full px-1.5 text-[10.5px] tabular-nums", tab === t.id ? "bg-orange text-ink" : "bg-forest/[0.07]")}>{t.count}</span>
              </button>
            ))}
          </div>
          {list.length ? (
            <ul className="max-h-80 overflow-y-auto">
              {list.map((e) =>
                tab === "new" ? (
                  <NotificationRow key={e.id} e={e} onClick={close} detail={`${INTENT_META[e.intent]?.label} · ${timeAgo(e.createdAt)}`} />
                ) : (
                  <NotificationRow
                    key={e.id}
                    e={e}
                    onClick={close}
                    detail={
                      <>
                        <span className={e.followUpOn < today ? "font-semibold text-[#b42318]" : "font-semibold text-orange-deep"}>
                          {e.followUpOn < today ? `Overdue since ${fmtShortDate(`${e.followUpOn}T12:00:00Z`)}` : "Due today"}
                        </span>
                        {e.owner ? ` · ${e.owner}` : " · Unassigned"}
                      </>
                    }
                  />
                ),
              )}
            </ul>
          ) : (
            <p className="px-4 py-8 text-center text-sm text-forest/55">{tab === "new" ? "You're all caught up." : "No follow-ups due today."}</p>
          )}
          <Link
            href={tab === "new" ? "/admin/enquiries?status=new" : "/admin/enquiries?follow=due&sort=followup"}
            onClick={close}
            className="block border-t border-line px-4 py-3 text-center text-[13px] font-bold text-forest hover:bg-soft"
          >
            {tab === "new" ? "View all new enquiries" : "View all follow-ups due"}
          </Link>
        </div>
      )}
    </div>
  );
}

function AccountMenu() {
  const [open, setOpen] = useState(false);
  const ref = useClickAway(open, setOpen);
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="grid size-10 place-items-center rounded-full bg-forest text-xs font-extrabold tracking-wider text-soft ring-2 ring-orange/70 ring-offset-2 ring-offset-soft"
        aria-label="Account menu"
        aria-expanded={open}
      >
        VG
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-[0_24px_48px_-16px_rgb(1_28_19/0.25)]">
          <div className="px-3 py-2.5">
            <p className="text-sm font-bold text-forest">VGA team</p>
            <p className="text-xs text-forest/55">Signed in as admin</p>
          </div>
          <Link href="/admin/settings" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-forest/80 hover:bg-soft">
            <Settings className="size-4" aria-hidden="true" /> Settings
          </Link>
          <form action={logout}>
            <button className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-[#b42318] hover:bg-[#fdecea]">
              <LogOut className="size-4" aria-hidden="true" /> Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function SearchBox() {
  const router = useRouter();
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = new FormData(e.currentTarget).get("q")?.toString().trim();
        router.push(q ? `/admin/enquiries?status=all&q=${encodeURIComponent(q)}` : "/admin/enquiries");
      }}
      className="group relative w-full max-w-sm"
    >
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-forest/40" aria-hidden="true" />
      <input
        ref={ref}
        name="q"
        type="search"
        placeholder="Search enquiries, owners, tags…"
        aria-label="Search enquiries by name, company, email, owner or tag"
        className="h-10 w-full rounded-full border border-line bg-white pr-14 pl-10 text-[13px] text-forest outline-none placeholder:text-forest/40 focus:border-forest/30 focus:ring-4 focus:ring-forest/[0.06]"
      />
      <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-line bg-soft px-1.5 py-0.5 font-sans text-[10.5px] font-semibold text-forest/45 sm:block">
        ⌘K
      </kbd>
    </form>
  );
}

export default function AdminShell({ counts, newItems, dueItems = [], today, children }) {
  const [collapsed, setCollapsed] = usePersisted("vga-admin:sidebar-collapsed", false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setMobileOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b" && !e.target.closest?.("input,textarea,select,[contenteditable]")) {
        e.preventDefault();
        setCollapsed(!collapsed);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [collapsed, setCollapsed]);

  return (
    <div className="min-h-dvh bg-[#f3f4f1] text-forest">
      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-line/80 bg-white transition-[width] duration-200 lg:block",
          collapsed ? "w-[76px]" : "w-[264px]",
        )}
      >
        <Sidebar collapsed={collapsed} counts={counts} />
        <SidebarToggle collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[280px] bg-white shadow-2xl">
            <Sidebar collapsed={false} counts={counts} mobile onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className={clsx("transition-[padding] duration-200", collapsed ? "lg:pl-[76px]" : "lg:pl-[264px]")}>
        <header className="sticky top-0 z-20 border-b border-line/70 bg-[#f3f4f1]/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button onClick={() => setMobileOpen(true)} className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-white lg:hidden" aria-label="Open menu">
              <Menu className="size-[18px]" />
            </button>
            <SearchBox />
            <div className="ml-auto flex items-center gap-2.5">
              <Notifications items={newItems} dueItems={dueItems} total={counts.total} due={counts.due || 0} today={today} />
              <AccountMenu />
            </div>
          </div>
        </header>
        <main id="admin-main" className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
