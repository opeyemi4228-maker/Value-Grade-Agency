"use client";

import ErrorPanel from "@/components/ErrorPanel";

// Rendered inside the site header and footer, so visitors can still navigate away.
export default function SiteError({ error, retry, unstable_retry, reset }) {
  return (
    <section className="relative grid min-h-[80vh] place-items-center overflow-hidden bg-forest px-4 pt-24">
      <div className="grid-lines fade-mask pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative">
        <ErrorPanel dark error={error} retry={retry || unstable_retry || reset} body="This page didn't load properly. Try again, or contact us and we'll help directly." />
      </div>
    </section>
  );
}
