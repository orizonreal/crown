// The official public address. Search engines, canonical links, the sitemap,
// structured data and social previews all point here.
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.sugam-crown.in"
).replace(/\/+$/, "");

// Indexing is on for the live production site only. Vercel preview builds and
// local builds stay "noindex". Set ENABLE_INDEXING=false to switch it off.
export function publicationOrigin() {
  if (process.env.ENABLE_INDEXING === "false") return undefined;
  if (process.env.NODE_ENV !== "production") return undefined;
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production")
    return undefined;
  if (!process.env.VERCEL && process.env.ENABLE_INDEXING !== "true")
    return undefined;
  try {
    const origin = new URL(siteUrl);
    return origin.protocol === "https:" ? origin.origin : undefined;
  } catch {
    return undefined;
  }
}
