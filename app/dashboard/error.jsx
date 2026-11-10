"use client";

import ErrorPanel from "@/components/ErrorPanel";

// Keeps the portal sidebar and top bar in place when a page fails, so people can move elsewhere.
export default function PortalError({ error, retry, unstable_retry, reset }) {
  return (
    <ErrorPanel
      error={error}
      retry={retry || unstable_retry || reset}
      title="We couldn't load this page"
      body="Your data is safe. This is usually a temporary problem reaching Grade. Try again in a moment."
      homeHref="/dashboard"
      homeLabel="Back to overview"
    />
  );
}
