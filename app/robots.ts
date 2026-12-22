import type { MetadataRoute } from "next";
import { publicationOrigin } from "@/data/publication";

// Search engines and AI answer engines (ChatGPT, Claude, Perplexity, Gemini)
// may read the site. Only the enquiry API stays private.
const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  const domain = publicationOrigin();
  if (!domain) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: "/api/" },
      { userAgent: aiCrawlers, allow: "/", disallow: "/api/" },
    ],
    sitemap: domain + "/sitemap.xml",
    host: domain,
  };
}
