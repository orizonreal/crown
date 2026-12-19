import { leadConfig } from "@/data/partner";
import { name, configNames, intents, price } from "@/data/project";
import { createHash } from "node:crypto";

const active = new Map<string, number>();
function reply(status: number) {
  return Response.json(
    { ok: status === 200 },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(req: Request) {
  const { endpoint, token } = leadConfig();
  if (!endpoint) return reply(503);
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return reply(403);
  if (Number(req.headers.get("content-length")) > 8192) return reply(413);
  const raw = await req.text();
  if (raw.length > 8192) return reply(413);
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return reply(400);
  }
  if (!input || typeof input !== "object") return reply(400);
  const field = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const fullName = field(input.fullName),
    mobile = field(input.mobile),
    email = field(input.email),
    configuration = field(input.configuration),
    intent = input.intent,
    plan = field(input.plan),
    id = field(input.id);
  if (
    !/^[\da-f-]{36}$/i.test(id) ||
    input.website ||
    input.consent !== "on" ||
    !intents.includes(intent) ||
    plan.length > 140 ||
    fullName.length < 2 ||
    fullName.length > 90 ||
    !/^\+?\d{10,15}$/.test(mobile) ||
    email.length > 160 ||
    (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
    (configuration && !configNames.includes(configuration))
  )
    return reply(400);
  const campaign = Object.fromEntries(
    [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "gclid",
      "fbclid",
    ]
      .filter((k) => field(input.campaign?.[k]))
      .map((k) => [k, field(input.campaign[k]).slice(0, 200)]),
  );
  const payload = {
    id,
    project: name,
    from: price,
    fullName,
    mobile,
    email,
    configuration,
    intent,
    plan,
    consent: true,
    submittedAt: new Date().toISOString(),
    campaign,
  };
  const key = createHash("sha256")
    .update(
      JSON.stringify([mobile.replace(/^\+/, ""), intent, configuration, plan]),
    )
    .digest("hex");
  for (const [k, expiry] of active) if (Date.now() > expiry) active.delete(k);
  if (active.has(key)) return reply(409);
  if (active.size > 2000) return reply(429);
  active.set(key, Date.now() + 60000);
  try {
    const url = new URL(endpoint);
    if (
      url.protocol !== "https:" &&
      !(url.hostname === "127.0.0.1" && url.protocol === "http:")
    )
      throw Error();
    const res = await fetch(url, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": id,
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok || (await res.json()).ok !== true) throw Error();
    return reply(200);
  } catch {
    active.delete(key);
    return reply(502);
  }
}
