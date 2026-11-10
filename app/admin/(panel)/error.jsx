"use client";

import ErrorPanel from "@/components/ErrorPanel";

export default function AdminError({ error, retry, unstable_retry, reset }) {
  return (
    <ErrorPanel
      error={error}
      retry={retry || unstable_retry || reset}
      title="This admin page failed to load"
      body="Check the server log for the reference below. If storage is the problem, Settings shows the database status."
      homeHref="/admin"
      homeLabel="Back to dashboard"
    />
  );
}
