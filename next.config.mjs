/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Database drivers load native/wasm files at runtime, so keep them out of the bundle.
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  // Account creation moved from /signup to /onboarding. Query strings (e.g. ?as=creator) carry over.
  async redirects() {
    return [
      { source: "/signup", destination: "/onboarding", permanent: true },
      // Page addresses changed to the Website Handbook's sitemap (December 2026).
      { source: "/compliance", destination: "/compliance-and-trust", permanent: true },
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
          // Blocks clickjacking, <base> hijacking, plugins, forms posting to other sites and scripts
          // from any host but this site, Google Analytics and Cloudflare Turnstile. Inline scripts
          // stay allowed for Next's bootstrap (no nonce plumbing); React's dev tooling needs eval.
          {
            key: "Content-Security-Policy",
            value: [
              "frame-ancestors 'self'",
              "base-uri 'self'",
              "object-src 'none'",
              "form-action 'self'",
              `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"} https://www.googletagmanager.com https://challenges.cloudflare.com`,
              ...(process.env.NODE_ENV === "production" ? ["upgrade-insecure-requests"] : []),
            ].join("; "),
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          // Browsers only honour HSTS over HTTPS, so this is harmless in local development.
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      {
        // Signed-in pages and account APIs must never be stored by shared caches.
        source: "/(dashboard|api/portal|api/admin)/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
    ];
  },
};

export default nextConfig;
