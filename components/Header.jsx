"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import clsx from "clsx";
import { ArrowRight, ArrowUpRight, Building2, CalendarDays, ChevronDown, Landmark, Layers, Sparkles } from "lucide-react";
import Logo from "./Logo";
import RollText from "./RollText";
import { announcement, links, mainNav } from "@/lib/site";

const ease = [0.625, 0.05, 0, 1];

const isActive = (pathname, href) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

const icons = { "/for-brands": Building2, "/for-agencies": Layers, "/for-creators": Sparkles };

// Hover fills for the dropdown cards, cycled by index. `text` keeps copy readable on the fill.
const tones = [
  { bg: "bg-gradient-to-br from-forest via-emerald to-forest", dots: "rgb(255 106 0 / 0.45)", text: "group-hover/card:text-soft group-focus-visible/card:text-soft" },
  { bg: "bg-gradient-to-br from-orange to-orange-soft", dots: "rgb(1 28 19 / 0.22)", text: "group-hover/card:text-ink group-focus-visible/card:text-ink" },
  { bg: "bg-gradient-to-br from-ink via-forest to-emerald", dots: "rgb(255 106 0 / 0.4)", text: "group-hover/card:text-soft group-focus-visible/card:text-soft" },
];

// One audience card in the desktop "Who We Work With" panel.
function AudienceCard({ item, index, current, onNavigate }) {
  const tone = tones[index % tones.length];
  const Icon = icons[item.href];
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={current ? "page" : undefined}
      className={clsx(
        "group/card relative flex h-full flex-col overflow-hidden rounded-2xl p-7 text-forest ring-1 transition-[color,box-shadow] duration-300",
        current ? "bg-cream ring-orange/50" : "bg-forest/[0.035] ring-forest/[0.06]",
        tone.text,
      )}
    >
      <span className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 group-focus-visible/card:opacity-100" aria-hidden="true">
        <span className={clsx("absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.625,0.05,0,1)] group-hover/card:scale-110", tone.bg)} />
        <span
          className="absolute inset-0 [mask-image:radial-gradient(ellipse_80%_70%_at_100%_0%,black_10%,transparent_70%)]"
          style={{ backgroundImage: `radial-gradient(${tone.dots} 1.3px, transparent 1.6px)`, backgroundSize: "11px 11px" }}
        />
      </span>

      <span className="relative flex items-start justify-between">
        <span className="grid size-12 place-items-center rounded-xl bg-forest text-orange transition-colors duration-300 group-hover/card:bg-soft group-hover/card:text-forest">
          {Icon && <Icon className="size-5" aria-hidden="true" />}
        </span>
        {current ? (
          <span className="rounded-full bg-orange px-2.5 py-1 text-[10px] font-bold tracking-wider text-ink uppercase">You are here</span>
        ) : (
          <span className="text-xs font-semibold tracking-wider tabular-nums opacity-50">{String(index + 1).padStart(2, "0")}</span>
        )}
      </span>

      <span className="display relative mt-8 block text-2xl">{item.label}</span>
      <span className="relative mt-3 block flex-1 text-[15px] leading-snug font-medium opacity-75">{item.blurb}</span>
      <span className="relative mt-6 inline-flex items-center gap-2 text-sm font-semibold">
        {item.cta}
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}

// The header's one action (Website Handbook, Part 4 §1): Book a Strategy Call, linked to the
// booking section of the Contact page.
function BookCall({ className }) {
  return (
    <Link
      href={links.booking}
      className={clsx(
        "group h-10 shrink-0 items-center justify-center rounded-xl bg-forest px-4 text-sm font-medium whitespace-nowrap text-soft transition-colors duration-300 hover:bg-emerald",
        className,
      )}
    >
      <RollText text="Book a Strategy Call" stagger={14} className="leading-[1.5]" />
    </Link>
  );
}

// Quiet entry point for existing portal users.
function LogIn({ className }) {
  return (
    <Link href="/login" className={clsx("h-10 shrink-0 items-center rounded-xl px-3 text-sm font-medium whitespace-nowrap text-forest/70 transition-colors hover:bg-forest/[0.06] hover:text-forest", className)}>
      Log in
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false); // desktop "Who We Work With" panel
  const [mobileGroup, setMobileGroup] = useState(false);
  const closeTimer = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      triggerRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const openMenu = () => {
    clearTimeout(closeTimer.current);
    setMenuOpen(true);
  };
  const closeSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMenuOpen(false), 160);
  };

  const group = mainNav.find((entry) => entry.items);
  const groupActive = group?.items.some((i) => isActive(pathname, i.href));

  // Every public page opens on a light hero, so the bar is always light.
  const light = true;

  return (
    <>
      <header
        className={clsx("fixed inset-x-0 top-0 z-50 transition-colors duration-300", light ? "text-forest" : "text-soft")}
        onPointerLeave={(e) => e.pointerType === "mouse" && menuOpen && closeSoon()}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenuOpen(false)}
      >
        {announcement && (
          <div className={clsx("grid transition-[grid-template-rows] duration-300", scrolled || mobileOpen ? "grid-rows-[0fr]" : "grid-rows-[1fr]")}>
            <div className="overflow-hidden">
              <Link
                href={announcement.href}
                className="gutter group flex items-center justify-center gap-2.5 bg-gradient-to-r from-ink via-forest to-ink py-2.5 text-center text-[13px] leading-5 tracking-[-0.01em] text-soft/70 sm:text-sm"
              >
                <span className="size-1.5 shrink-0 animate-pulse-dot rounded-full bg-orange" aria-hidden="true" />
                <span className="truncate">
                  {announcement.lead && <span className="font-semibold text-soft">{announcement.lead} </span>}
                  <span className="hidden font-normal md:inline">{announcement.text} </span>
                  <span className="font-semibold text-orange-soft underline-offset-4 group-hover:underline">{announcement.cta}</span>
                </span>
                <ArrowRight className="size-3.5 shrink-0 text-orange-soft transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        <div className="relative">
          <div
            className={clsx(
              "absolute inset-0 border-b border-forest/[0.08] transition-[background-color,box-shadow] duration-300",
              scrolled ? "bg-white/90 shadow-[0_8px_24px_-16px_rgb(0_47_31/0.18)] backdrop-blur-xl" : "bg-white",
            )}
            aria-hidden="true"
          />

          <div className="gutter relative flex h-20 items-center gap-6 xl:h-22">
            <Logo tone={light ? "dark" : "light"} />

            <nav aria-label="Main" className="hidden flex-1 justify-center xl:flex">
              <ul className="flex items-center">
                {mainNav.map((entry) => {
                  const itemClass = "flex h-9 items-center rounded-md px-2.5 text-[13.5px] leading-none font-medium whitespace-nowrap text-neutral-950 transition-colors hover:bg-forest/[0.06] 2xl:px-3.5 2xl:text-sm";
                  if (entry.items) {
                    return (
                      <li key={entry.label}>
                        <button
                          ref={triggerRef}
                          type="button"
                          aria-expanded={menuOpen}
                          aria-controls="audience-menu"
                          onPointerEnter={(e) => e.pointerType === "mouse" && openMenu()}
                          onClick={() => setMenuOpen((v) => !v)}
                          className={clsx(itemClass, "gap-1.5", (menuOpen || groupActive) && "bg-forest/[0.06]")}
                        >
                          {entry.label}
                          <ChevronDown className={clsx("size-3.5 transition-transform duration-300", menuOpen && "rotate-180")} aria-hidden="true" />
                        </button>
                      </li>
                    );
                  }
                  const current = isActive(pathname, entry.href);
                  return (
                    <li key={entry.href}>
                      <Link
                        href={entry.href}
                        onPointerEnter={(e) => e.pointerType === "mouse" && menuOpen && closeSoon()}
                        aria-current={current ? "page" : undefined}
                        className={clsx(itemClass, current && "bg-forest/[0.06]")}
                      >
                        {entry.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="ml-auto flex items-center gap-2 xl:ml-0">
              <LogIn className="hidden 2xl:inline-flex" />
              <BookCall className="hidden sm:inline-flex" />
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-menu"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                className="group/menu relative grid size-11 shrink-0 place-items-center bg-current transition-transform duration-300 focus-visible:rounded-none focus-visible:outline-offset-2 active:scale-95 xl:hidden"
              >
                {/* Two offset bars that close into a cross. */}
                <span className="relative block h-3 w-5">
                  <span
                    className={clsx(
                      "absolute top-0 right-0 h-0.5 w-5 transition-transform duration-300 ease-[cubic-bezier(0.625,0.05,0,1)]",
                      light ? "bg-soft" : "bg-ink",
                      mobileOpen && "translate-y-[5px] rotate-45",
                    )}
                  />
                  <span
                    className={clsx(
                      "absolute right-0 bottom-0 h-0.5 transition-all duration-300 ease-[cubic-bezier(0.625,0.05,0,1)]",
                      "bg-orange",
                      mobileOpen ? "w-5 -translate-y-[5px] -rotate-45" : "w-3 group-hover/menu:w-5",
                    )}
                  />
                </span>
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {menuOpen && group && (
              <motion.div
                id="audience-menu"
                key="audience-menu"
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                transition={{ duration: 0.5, ease }}
                onPointerEnter={(e) => e.pointerType === "mouse" && openMenu()}
                className="relative hidden overflow-hidden border-b border-forest/[0.08] bg-white xl:block"
              >
                <div className="gutter grid grid-cols-[17rem_1fr] gap-5 pt-6 pb-9">
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease, delay: 0.1 }}
                    className="relative flex flex-col overflow-hidden rounded-2xl bg-forest p-7 text-soft"
                  >
                    <div className="grid-lines-orange pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_90%_70%_at_0%_100%,black,transparent_75%)]" aria-hidden="true" />
                    <p className="relative text-xs font-bold tracking-wider text-orange uppercase">{group.label}</p>
                    <p className="relative mt-4 text-[15px] leading-relaxed font-medium text-soft/75">
                      The three audience pages give brands, agencies and creators a direct route to the information most relevant to them.
                    </p>
                    <div className="relative mt-auto grid gap-2 pt-8">
                      <Link href={links.booking} onClick={() => setMenuOpen(false)} className="inline-flex items-start gap-2 text-sm leading-snug font-semibold text-soft hover:text-orange">
                        <CalendarDays className="mt-px size-4 shrink-0 text-orange" aria-hidden="true" /> Book a Strategy Call
                      </Link>
                      <Link href={links.enterprise} onClick={() => setMenuOpen(false)} className="inline-flex items-start gap-2 text-sm leading-snug font-semibold text-soft hover:text-orange">
                        <Landmark className="mt-px size-4 shrink-0 text-orange" aria-hidden="true" /> Discuss an Enterprise Programme
                      </Link>
                    </div>
                  </motion.div>

                  <ul className="grid grid-cols-3 gap-5">
                    {group.items.map((item, i) => (
                      <motion.li
                        key={item.href}
                        initial={{ opacity: 0, x: 48 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.55, ease, delay: 0.14 + i * 0.06 }}
                      >
                        <AudienceCard item={item} index={i} current={isActive(pathname, item.href)} onNavigate={() => setMenuOpen(false)} />
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                id="mobile-menu"
                initial={{ height: 0 }}
                animate={{ height: "calc(100dvh - 5rem)" }}
                exit={{ height: 0 }}
                transition={{ duration: 0.45, ease }}
                className="relative overflow-y-auto xl:hidden"
              >
                <nav aria-label="Mobile" className="gutter flex min-h-full flex-col pt-4 pb-8">
                  <ul className="border-t border-forest/10">
                    {mainNav.map((entry) =>
                      entry.items ? (
                        <li key={entry.label} className="border-b border-forest/10">
                          <button
                            type="button"
                            aria-expanded={mobileGroup || groupActive}
                            aria-controls="mobile-audience"
                            onClick={() => setMobileGroup((v) => !(v || groupActive))}
                            className={clsx("flex w-full items-center justify-between py-4 text-left text-lg font-semibold tracking-[-0.02em]", groupActive && "text-orange-deep")}
                          >
                            {entry.label}
                            <ChevronDown className={clsx("size-5 transition-transform duration-300", (mobileGroup || groupActive) && "rotate-180")} aria-hidden="true" />
                          </button>
                          <AnimatePresence initial={false}>
                            {(mobileGroup || groupActive) && (
                              <motion.ul
                                id="mobile-audience"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.4, ease }}
                                className="grid gap-2 overflow-hidden"
                              >
                                {entry.items.map((item, i) => {
                                  const Icon = icons[item.href];
                                  const current = isActive(pathname, item.href);
                                  return (
                                    <li key={item.href} className={clsx(i === entry.items.length - 1 && "pb-4")}>
                                      <Link
                                        href={item.href}
                                        aria-current={current ? "page" : undefined}
                                        className={clsx("flex items-center gap-4 rounded-2xl p-3 transition-colors", current ? "bg-forest text-soft" : "bg-forest/[0.04] active:bg-forest/[0.08]")}
                                      >
                                        <span className={clsx("grid size-11 shrink-0 place-items-center rounded-xl", current ? "bg-orange text-ink" : "bg-forest text-orange")}>
                                          {Icon && <Icon className="size-5" aria-hidden="true" />}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                          <span className="block text-base font-semibold">{item.label}</span>
                                          <span className={clsx("mt-0.5 line-clamp-2 text-[13px] leading-snug font-medium", current ? "text-soft/70" : "text-forest/60")}>{item.blurb}</span>
                                        </span>
                                        <ArrowUpRight className="size-4 shrink-0 opacity-50" aria-hidden="true" />
                                      </Link>
                                    </li>
                                  );
                                })}
                              </motion.ul>
                            )}
                          </AnimatePresence>
                        </li>
                      ) : (
                        <li key={entry.href} className="border-b border-forest/10">
                          <Link
                            href={entry.href}
                            aria-current={isActive(pathname, entry.href) ? "page" : undefined}
                            className="flex items-center justify-between py-4 text-lg font-semibold tracking-[-0.02em] aria-[current=page]:text-orange-deep"
                          >
                            {entry.label}
                          </Link>
                        </li>
                      ),
                    )}
                  </ul>
                  <div className="mt-auto grid gap-3 pt-8">
                    <BookCall className="flex h-12 text-base" />
                    <LogIn className="flex h-12 justify-center border border-forest/15 text-base" />
                  </div>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Dims the page under the open desktop panel; a click outside closes it. */}
      <div
        onClick={() => setMenuOpen(false)}
        className={clsx("fixed inset-0 z-40 hidden bg-ink/40 transition-opacity duration-300 xl:block", menuOpen ? "opacity-100" : "pointer-events-none opacity-0")}
        aria-hidden="true"
      />
    </>
  );
}
