import { chromium } from "playwright-core";
import fs from "node:fs";
import { load } from "cheerio";
const b = await chromium.launch({ channel: "chrome" });
const page = await b.newPage({ viewport: { width: 1536, height: 864 } });
await page.goto("https://crown-livid.vercel.app/", {
  waitUntil: "domcontentloaded",
});
console.log(await page.title());
const info = await page.evaluate(() => ({
  robots: document.querySelector("meta[name=robots]")?.content,
  canonical: document.querySelector("link[rel=canonical]")?.href ?? null,
  disabled: document.querySelector(".lead button")?.disabled,
}));
await page.evaluate(() => document.fonts.ready);
info.heights = await page
  .locator("section,footer")
  .evaluateAll((els) => els.map((s) => [s.id || s.className, s.offsetHeight]));
info.height = await page.evaluate(() => document.body.scrollHeight);
const $ = load(fs.readFileSync("crown.html"));
const urls = $(".brands-img a")
  .toArray()
  .map((a) => ({ label: $(a).find("img").attr("alt"), url: $(a).attr("href") }))
  .filter((r) => !["Jio News", "Google News"].includes(r.label));
info.press = await Promise.all(
  urls.map(async (r) => {
    const tab = await b.newPage();
    try {
      r.status = (
        await tab.goto(r.url, { waitUntil: "domcontentloaded", timeout: 24000 })
      ).status();
      r.title = await tab.title();
    } catch {
      r.status = "timeout";
    }
    await tab.close();
    return r;
  }),
);
console.log(info);
fs.writeFileSync("audit/live.json", JSON.stringify(info, null, 2));
await b.close();
