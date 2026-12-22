import type { NextConfig } from "next";

// Every other address permanently redirects to the official domain,
// so search engines index one URL only.
const official = "https://www.sugam-crown.in";
const aliases = ["sugam-crown.in", "crown-livid.vercel.app"];

// Security policy: the site's own files plus the Google tag, YouTube films
// and the Google Map. Inline scripts are needed by Next.js and the tag.
const google =
  "https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://*.google.com https://*.googleadservices.com https://*.doubleclick.net";
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' " + google + " https://connect.facebook.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' " + google + " https://*.facebook.com",
  "frame-src 'self' https://www.youtube-nocookie.com https://www.youtube.com https://www.google.com https://*.doubleclick.net https://*.facebook.com",
  "media-src 'self' https:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join("; ");

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // Styles arrive with the HTML, so nothing blocks the first paint.
  experimental: { inlineCss: true },
  async redirects() {
    return aliases.map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: official + "/:path*",
      permanent: true,
    }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
      // Images and media: browsers keep them for 30 days.
      ...["/media/:path*", "/share.jpg"].map((source) => ({
        source,
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      })),
    ];
  },
};
export default config;
