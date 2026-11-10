"use client";

import { useEffect, useState } from "react";
import { LoadingScreen } from "./LoadingMark";

const KEY = "vga_splash_seen";

// Brand splash on the first page of a visit (once per browser session).
// It is in the server HTML, so it covers the page from the first paint with no flash.
// The inline script hides it before paint on later pages; <noscript> hides it without JS.
// It leaves after the page has loaded and the mark has finished drawing (≈1.3s), never later
// than 2.6s, and the page underneath is fully rendered the whole time (no SEO impact).
export default function SiteSplash() {
  const [state, setState] = useState("show");

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
      sessionStorage.setItem(KEY, "1");
    } catch {}
    if (seen) return setState("gone");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const min = new Promise((r) => setTimeout(r, reduce ? 400 : 1300));
    const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise((r) => window.addEventListener("load", r, { once: true }));
    const max = new Promise((r) => setTimeout(r, 2600));
    let t;
    Promise.race([Promise.all([min, loaded]), max]).then(() => {
      setState("done");
      t = setTimeout(() => setState("gone"), 600);
    });
    return () => clearTimeout(t);
  }, []);

  if (state === "gone") return null;
  return (
    <div className="vga-splash" data-state={state}>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem("${KEY}")==="1")document.documentElement.classList.add("vga-splash-seen")}catch(e){}`,
        }}
      />
      <noscript>
        <style>{`.vga-splash{display:none}`}</style>
      </noscript>
      <LoadingScreen label="Loading Value Grade Agency" />
    </div>
  );
}
