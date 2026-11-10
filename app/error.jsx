"use client";

import ErrorPanel from "@/components/ErrorPanel";

// Catches errors on pages outside the site, portal and admin areas (sign-in, sign-up, password reset).
export default function Error({ error, retry, unstable_retry, reset }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-soft px-4">
      <ErrorPanel error={error} retry={retry || unstable_retry || reset} />
    </main>
  );
}
