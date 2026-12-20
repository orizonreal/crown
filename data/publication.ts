import { partner } from "./partner";
import { leadConfig } from "./lead-config";
export function publicationOrigin() {
  const endpoint = leadConfig()?.endpoint;
  if (
    !partner.domain ||
    !endpoint ||
    process.env.ENABLE_INDEXING !== "true" ||
    process.env.NODE_ENV !== "production"
  )
    return undefined;
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production")
    return undefined;
  try {
    const origin = new URL(partner.domain),
      hook = new URL(endpoint);
    if (
      origin.protocol !== "https:" ||
      hook.protocol !== "https:" ||
      origin.origin !== partner.domain ||
      !partner.name
    )
      return undefined;
    if (!partner.email && !partner.phone && !partner.whatsapp) return undefined;
    return origin.origin;
  } catch {
    return undefined;
  }
}
