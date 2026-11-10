"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

// Shared body for the error.jsx boundaries. Server errors arrive without their message in
// production (only a digest that matches the server log), so we show the digest as a reference.
export default function ErrorPanel({ error, retry, title = "Something went wrong", body, homeHref = "/", homeLabel = "Go to home", dark = false }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error && typeof error === "object" && "digest" in error ? error.digest : null;
  return (
    <div role="alert" className="mx-auto max-w-md py-16 text-center">
      <p className={`text-[11px] font-bold tracking-[0.2em] uppercase ${dark ? "text-orange" : "text-orange-deep"}`}>Error</p>
      <h1 className={`mt-3 text-2xl font-extrabold tracking-[-0.03em] ${dark ? "text-soft" : "text-forest"}`}>{title}</h1>
      <p className={`mt-3 text-[15px] leading-relaxed ${dark ? "text-soft/65" : "text-forest/65"}`}>
        {body || "This is usually temporary. Try again, and if it keeps happening, contact Value Grade Agency."}
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        {retry && (
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-orange px-5 text-[15px] font-semibold text-ink transition-colors hover:bg-forest hover:text-soft"
          >
            <RotateCcw className="size-4" aria-hidden="true" /> Try again
          </button>
        )}
        <Link
          href={homeHref}
          className={`inline-flex h-11 items-center justify-center rounded-xl px-5 text-[15px] font-semibold ring-1 transition-colors ${dark ? "text-soft ring-soft/30 hover:bg-soft hover:text-forest" : "text-forest ring-forest/20 hover:bg-forest hover:text-soft"}`}
        >
          {homeLabel}
        </Link>
      </div>
      {digest && <p className={`mt-8 font-mono text-[11px] ${dark ? "text-soft/35" : "text-forest/35"}`}>Reference: {digest}</p>}
    </div>
  );
}
