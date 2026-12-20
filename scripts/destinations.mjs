import { chromium } from "playwright-core";
import fs from "node:fs";
const b = await chromium.launch({ channel: "chrome", args: ["--mute-audio"] });
try {
  const p = await b.newPage({
    viewport: { width: 1280, height: 780 },
    reducedMotion: "reduce",
  });
  await p.goto("http://127.0.0.1:3125/");
  const [tour] = await Promise.all([
    p.waitForEvent("popup"),
    p.locator(".filmControls a").click(),
  ]);
  await p.locator("#location .tabs button").last().click();
  await p.locator("#location iframe").scrollIntoViewIfNeeded();
  await p.waitForTimeout(10500);
  const result = {};
  for (const [name, page] of [
    ["map", p],
    ["tour", tour],
  ]) {
    await page.screenshot({ path: "audit/screens/" + name + ".jpg" });
    result[name] = await Promise.all(
      page.frames().map(async (f) => ({
        url: f.url().split("?")[0].slice(0, 100),
        title: await f.title(),
        canvas: await f.locator("canvas").count(),
        body: (
          await f
            .locator("body")
            .innerText({ timeout: 2000 })
            .catch(() => "")
        ).slice(0, 125),
      })),
    );
  }
  console.log(result);
  fs.writeFileSync("audit/destinations.json", JSON.stringify(result, null, 2));
} finally {
  await b.close();
}
