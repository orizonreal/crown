import { chromium } from "playwright-core";
import sharp from "sharp";
import { serve } from "./serve.mjs";
const local = process.argv[2]
  ? { base: process.argv[2], close: async () => {} }
  : await serve();
const b = await chromium.launch({ channel: "chrome" });
const page = await b.newPage();
page.on("pageerror", (e) => console.log(e.message));
page.on("console", (msg) => {
  if (msg.type() === "error") console.log(msg.text().slice(0, 300));
});
await page.goto(local.base, { timeout: 90000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2600);
for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [768, 1024],
  [1920, 1080],
  [320, 640],
  [1024, 768],
  [1366, 640],
]) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(250);
  console.log(
    width,
    await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.body.scrollHeight,
    ]),
  );
  await sharp(await page.screenshot())
    .resize(Math.min(width, 1050))
    .jpeg({ quality: 92 })
    .toFile("research/screen" + width + ".jpg");
}
await b.close();
await local.close();
process.exit(0);
