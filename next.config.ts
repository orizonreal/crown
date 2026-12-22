import type { NextConfig } from "next";

// Every other address permanently redirects to the official domain,
// so search engines index one URL only.
const official = "https://www.sugam-crown.in";
const aliases = ["sugam-crown.in", "crown-livid.vercel.app"];

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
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
        ],
      },
    ];
  },
};
export default config;
