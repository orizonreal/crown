import "server-only";

// Read on the server only. Never copy credentials into the public partner object.
export function leadConfig() {
  const endpoint = process.env.GOOGLE_SHEETS_URL?.trim();
  const secret = process.env.LEAD_SECRET;
  if (!endpoint || !secret?.trim()) return null;
  const google = /^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(endpoint);
  const localTest = !process.env.VERCEL && process.env.CROWN_MOCK_SHEETS === "1" &&
    /^http:\/\/127\.0\.0\.1:\d+$/.test(endpoint);
  if (!(google || localTest) || process.env.LEADS_VERIFIED !== "true") return null;
  return {endpoint,secret};
}

