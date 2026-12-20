// Integration test for /api/enquiry against a local mock of the Crown Leads Apps Script.
// Usage: node scripts/check-leads.mjs  (builds must exist: `next build`)
import http from "node:http";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const SECRET = "mock-secret-" + randomUUID();
const rows = [];
let mode = "ok"; // ok | fail | error500 | wrongSecret | hang
let calls = 0;
const mock = http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    calls++;
    const send = (code, obj) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); };
    if (mode === "hang") return; // simulate a timeout
    if (mode === "error500") return send(500, { error: "boom" });
    const data = JSON.parse(body);
    // Mirror of the deployed Apps Script doPost
    if (data.secret !== SECRET || mode === "wrongSecret") return send(200, { success: false, error: "Unauthorized" });
    if (!data.name || !data.phone || data.consent !== true || !data.leadId) return send(200, { success: false, error: "Invalid lead details" });
    if (mode === "fail") return send(200, { success: false, error: "Unable to save lead" });
    if (rows.some((r) => r.leadId === data.leadId)) return send(200, { success: true, duplicate: true });
    rows.push(data);
    send(200, { success: true });
  });
});
await new Promise((r) => mock.listen(0, "127.0.0.1", r));
const mockUrl = "http://127.0.0.1:" + mock.address().port;
const port = 3190;
const app = spawn(process.platform === "win32" ? "npx.cmd" : "npx", ["next", "start", "-p", String(port), "-H", "127.0.0.1"], {
  env: { ...process.env, GOOGLE_SHEETS_URL: mockUrl, LEAD_SECRET: SECRET, LEADS_VERIFIED: "true", CROWN_MOCK_SHEETS: "1", VERCEL: "" },
  stdio: ["ignore", "pipe", "pipe"], shell: process.platform === "win32",
});
const base = "http://127.0.0.1:" + port;
for (let i = 0; i < 60; i++) { try { await fetch(base + "/robots.txt"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }

const post = async (body, headers = {}) => {
  const r = await fetch(base + "/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json", Origin: base, ...headers }, body: JSON.stringify(body) });
  return { status: r.status, ...(await r.json()) };
};
let n = 0;
const phoneFor = () => "98" + String(76500000 + n++).padStart(8, "0");
const lead = (over = {}) => ({
  fullName: "TEST LEAD - Claude QA", mobile: "+91 " + phoneFor(), email: "qa@example.com",
  configuration: "", intent: "Enquire now", consent: "on", id: randomUUID(),
  pageUrl: base + "/?utm_source=qa", campaign: { utm_source: "qa", utm_medium: "test", utm_campaign: "crown-qa", utm_content: "check-leads" }, ...over,
});
const results = [];
const check = async (name, fn) => { try { await fn(); results.push(["PASS", name]); } catch (e) { results.push(["FAIL", name, e.message]); } };

try {
  const html = await (await fetch(base + "/")).text();
  assert(!html.includes(SECRET), "secret leaked into HTML");
  const types = ["Enquire now", "Book a private site visit", "Request brochure", "Request price breakup", "Request floor plan"];
  const configNames = ["T2 · 3 BHK · 2 toilets", "T4 · 4 BHK · 3 or 4 toilets"];
  await check("Exact Apps Script field names", async () => {
    const r = await post(lead());
    assert.equal(r.status, 200);
    assert.deepEqual(Object.keys(rows.at(-1)).sort(), ["configuration","consent","email","enquiryType","leadId","name","pageUrl","phone","secret","utm_campaign","utm_content","utm_medium","utm_source"].sort());
    assert.equal(rows.at(-1).phone.length, 10);
    assert.equal(rows.at(-1).utm_campaign, "crown-qa");
  });
  for (const t of types) await check("Enquiry type saved: " + t, async () => {
    const r = await post(lead({ intent: t }));
    assert.equal(r.status, 200, JSON.stringify(r));
    assert.equal(rows.at(-1).enquiryType, t);
  });
  await check("Same lead ID resubmitted -> one row, still success", async () => {
    const l = lead(); const before = rows.length;
    assert.equal((await post(l)).status, 200);
    assert.equal((await post(l)).status, 200);
    assert.equal(rows.length, before + 1);
  });
  await check("Concurrent double-click -> one row", async () => {
    const l = lead(); const before = rows.length;
    const rs = await Promise.all([post(l), post(l)]);
    assert(rs.some((r) => r.status === 200));
    assert.equal(rows.length, before + 1);
  });
  await check("New ID, same phone+type within a minute -> 409 duplicate", async () => {
    const l = lead(); await post(l);
    const r = await post({ ...l, id: randomUUID() });
    assert.equal(r.status, 409); assert.equal(r.code, "duplicate");
  });
  await check("Apps Script reports failure -> 502, no success", async () => {
    mode = "fail"; const r = await post(lead()); mode = "ok";
    assert.equal(r.status, 502); assert.equal(r.ok, false);
  });
  await check("Apps Script HTTP 500 -> 502", async () => {
    mode = "error500"; const r = await post(lead()); mode = "ok";
    assert.equal(r.status, 502);
  });
  await check("Retry after failure with same ID saves exactly once", async () => {
    const l = lead(); const before = rows.length;
    mode = "fail"; assert.equal((await post(l)).status, 502); mode = "ok";
    assert.equal((await post(l)).status, 200);
    assert.equal((await post(l)).status, 200);
    assert.equal(rows.length, before + 1);
  });
  await check("Wrong secret on Apps Script side -> 502", async () => {
    mode = "wrongSecret"; const r = await post(lead()); mode = "ok";
    assert.equal(r.status, 502);
  });
  await check("Invalid phone rejected", async () => { const r = await post(lead({ mobile: "12345" })); assert.equal(r.code, "phone"); });
  await check("Missing consent rejected", async () => { const r = await post(lead({ consent: undefined })); assert.equal(r.code, "consent"); });
  await check("Honeypot filled rejected", async () => { const r = await post(lead({ website: "spam" })); assert.equal(r.status, 400); });
  await check("Formula injection name rejected", async () => { const r = await post(lead({ fullName: "=HYPERLINK(1)" })); assert.equal(r.status, 400); });
  await check("Cross-origin rejected", async () => { const r = await post(lead(), { Origin: "https://evil.example" }); assert.equal(r.status, 403); });
  await check("Non-UUID id rejected", async () => { const r = await post(lead({ id: "abc" })); assert.equal(r.status, 400); });
  for (const c of configNames) await check("Configuration captured: " + c, async () => {
    const r = await post(lead({ configuration: c }));
    assert.equal(r.status, 200, JSON.stringify(r)); assert.equal(rows.at(-1).configuration, c);
  });
  await check("Floor plan request keeps plan name", async () => {
    const r = await post(lead({ intent: "Request floor plan", configuration: configNames[1], plan: "T4 typical floor" }));
    assert.equal(r.status, 200, JSON.stringify(r)); assert(rows.at(-1).configuration.includes("T4 typical floor"));
  });
} finally {
  app.kill(); if (process.platform === "win32") spawn("taskkill", ["/pid", String(app.pid), "/T", "/F"]);
  mock.close();
  for (const r of results) console.log(r.join("  "));
  console.log("rows written:", rows.length, "mock calls:", calls);
  if (results.some((r) => r[0] === "FAIL")) process.exitCode = 1;
}
