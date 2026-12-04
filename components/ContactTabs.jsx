"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import clsx from "clsx";
import { CalendarDays, FileText, MessageCircle } from "lucide-react";

// Contact routes as one tabbed panel. Each panel keeps its anchor id (#booking, #proposal,
// #enquiry) so links from every page still land on the right form: the hash picks the tab.
const icons = { booking: CalendarDays, proposal: FileText, enquiry: MessageCircle };

export default function ContactTabs({ panels, initial = "booking" }) {
  const [active, setActive] = useState(initial);
  const rootRef = useRef(null);
  const ids = panels.map((p) => p.id);

  // The panel ids never change after the first render, so the listeners read them from a ref.
  const idsRef = useRef(ids);

  useEffect(() => {
    const valid = idsRef.current;
    const show = (id) => {
      if (!valid.includes(id)) return;
      setActive(id);
      requestAnimationFrame(() => rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    };
    const onHash = () => show(window.location.hash.slice(1));
    // A click on a link to the hash already in the URL fires no hashchange, so catch it here.
    const onClick = (e) => {
      const a = e.target.closest?.("a[href*='#']");
      if (!a || a.pathname !== window.location.pathname) return;
      const id = a.hash.slice(1);
      if (!valid.includes(id)) return;
      e.preventDefault();
      history.replaceState(null, "", `#${id}`);
      show(id);
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, []);

  const select = (id) => {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
  };

  const onKeyDown = (e) => {
    const i = ids.indexOf(active);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? ids.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const id = ids[(next + ids.length) % ids.length];
    select(id);
    document.getElementById(`tab-${id}`)?.focus();
  };

  return (
    <div ref={rootRef} className="scroll-mt-28">
      <div role="tablist" aria-label="Choose how to contact us" onKeyDown={onKeyDown} className="grid gap-2 rounded-[1.75rem] bg-white p-2 ring-1 ring-forest/[0.06] sm:grid-cols-3">
        {panels.map(({ id, tab }, i) => {
          const Icon = icons[id];
          const on = id === active;
          return (
            <button
              key={id}
              id={`tab-${id}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls={id}
              tabIndex={on ? 0 : -1}
              onClick={() => select(id)}
              className={clsx(
                "group relative flex items-center gap-3 rounded-[1.35rem] px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange sm:py-4",
                on ? "text-soft" : "text-forest hover:bg-soft",
              )}
            >
              {on && <motion.span layoutId="contact-tab" className="absolute inset-0 rounded-[1.35rem] bg-forest" transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
              <span className={clsx("relative grid size-10 shrink-0 place-items-center rounded-xl transition-colors", on ? "bg-orange text-ink" : "bg-forest text-orange")}>
                <Icon className="size-[18px]" aria-hidden="true" />
              </span>
              <span className="relative min-w-0">
                <span className={clsx("block font-mono text-[11px]", on ? "text-orange" : "text-forest/40")}>0{i + 1}</span>
                <span className="block text-[15px] leading-tight font-semibold">{tab}</span>
              </span>
            </button>
          );
        })}
      </div>

      {panels.map(({ id, title, body, content }) => (
        <div key={id} id={id} role="tabpanel" aria-labelledby={`tab-${id}`} hidden={id !== active} className="scroll-mt-28">
          <AnimatePresence mode="wait">
            {id === active && (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="grid gap-10 pt-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:pt-16"
              >
                <div className="lg:sticky lg:top-32 lg:self-start">
                  <h2 className="display text-2xl leading-8 text-balance text-forest md:text-3xl md:leading-10">{title}</h2>
                  <p className="mt-4 max-w-md text-lg leading-relaxed font-medium text-forest/70">{body}</p>
                </div>
                <div>{content}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
