// Sends ONE clearly labelled test lead through the real /api/enquiry route to the live
// Crown Leads Apps Script, using GOOGLE_SHEETS_URL and LEAD_SECRET from .env.local.
// Usage (Windows, project folder):  node scripts/live-lead-test.mjs
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";

const port = 3137, base = "http://localhost:" + port;
const types = ["Enquire now", "Book a private site visit", "Request brochure", "Request price breakup", "Request floor plan"];
const only = process.argv[2]; // optional: run one type only, e.g. "Request brochure"
const app = spawn(process.platform === "win32" ? "npx.cmd" : "npx", ["next", "dev", "-p", String(port)], {
  env: { ...process.env, LEADS_VERIFIED: "true" }, stdio: ["ignore", "pipe", "pipe"], shell: process.platform === "win32",
});
let ready = false;
for (let i = 0; i < 120 && !ready; i++) {
  try { ready = (await fetch(base + "/robots.txt")).ok; } catch { await new Promise((r) => setTimeout(r, 1000)); }
}
if (!ready) { console.error("Dev server did not start"); app.kill(); process.exit(1); }
await fetch(base + "/"); // warm up the route
const stamp = new Date().toISOString().replace("T", " ").slice(0, 16);
let failed = 0;
for (const [i, intent] of types.entries()) {
  if (only && intent !== only) continue;
  const id = randomUUID();
  const body = {
    fullName: "TEST LEAD - please ignore (" + intent + ", " + stamp + ")",
    mobile: "+91 99999 0000" + i, email: "test-lead@example.com",
    configuration: intent === "Request floor plan" ? "T4 · 4 BHK · 3 or 4 toilets" : "",
    plan: intent === "Request floor plan" ? "TEST plan" : undefined,
    intent, consent: "on", id,
    pageUrl: base + "/?utm_source=test&utm_medium=qa&utm_campaign=crown-live-test&utm_content=" + i,
    campaign: { utm_source: "test", utm_medium: "qa", utm_campaign: "crown-live-test", utm_content: String(i) },
  };
  const send = async () => {
    const r = await fetch(base + "/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json", Origin: base }, body: JSON.stringify(body) });
    return r.status + " " + (await r.text());
  };
  const first = await send();
  const retry = await send(); // same lead ID: must succeed without a second row
  console.log(intent.padEnd(28), "| first:", first, "| retry same ID:", retry, "| leadId:", id);
  if (!first.startsWith("200")) failed++;
}
app.kill(); if (process.platform === "win32") spawn("taskkill", ["/pid", String(app.pid), "/T", "/F"]);
console.log(failed ? "\nSOME LEADS FAILED - check LEAD_SECRET matches the Apps Script property." : "\nAll test leads confirmed by Apps Script. Check the 'Crown Leads' tab.");
process.exitCode = failed ? 1 : 0;
