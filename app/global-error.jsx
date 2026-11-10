"use client";

// Last-resort boundary for errors in the root layout itself. It replaces the whole document,
// so it can't rely on global CSS or fonts: styles are inline.
export default function GlobalError({ error, retry, unstable_retry, reset }) {
  const again = retry || unstable_retry || reset;
  const digest = error && typeof error === "object" && "digest" in error ? error.digest : null;
  return (
    <html lang="en-GB">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#002F1F", color: "#F4F1EA", fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif", textAlign: "center", padding: 16 }}>
        <title>Something went wrong | Value Grade Agency</title>
        <div style={{ maxWidth: 420 }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", color: "#FF6A00", textTransform: "uppercase" }}>Value Grade Agency</p>
          <h1 style={{ fontSize: 26, margin: "12px 0" }}>Something went wrong</h1>
          <p style={{ opacity: 0.7, lineHeight: 1.6 }}>Please try again. If it keeps happening, email hello@valuegradeagency.com.</p>
          <div style={{ marginTop: 28, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            {again && (
              <button onClick={() => again()} style={{ height: 44, padding: "0 20px", borderRadius: 12, border: 0, background: "#FF6A00", color: "#011C13", fontWeight: 600, fontSize: 15, cursor: "pointer" }}>
                Try again
              </button>
            )}
            {/* A full page load on purpose: client navigation may be what broke. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ height: 44, lineHeight: "44px", padding: "0 20px", borderRadius: 12, border: "1px solid rgba(244,241,234,.3)", color: "#F4F1EA", fontWeight: 600, fontSize: 15, textDecoration: "none" }}>
              Go to home
            </a>
          </div>
          {digest && <p style={{ marginTop: 28, fontFamily: "monospace", fontSize: 11, opacity: 0.35 }}>Reference: {digest}</p>}
        </div>
      </body>
    </html>
  );
}
