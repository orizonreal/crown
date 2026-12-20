import { chromium } from "playwright-core";
import fs from "node:fs";
const b = await chromium.launch({ channel: "chrome" });
const results = [];
for (const [width, height] of [
  [1536, 864],
  [390, 844],
  [320, 640],
  [360, 800],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
]) {
  const p = await b.newPage({
    viewport: { width, height },
    isMobile: width <= 768,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await p.goto("http://127.0.0.1:3125/");
  await p.evaluate(() => document.fonts.ready);
  const info = await p.evaluate(() => ({
    width: innerWidth,
    height: document.body.scrollHeight,
    overflow: document.documentElement.scrollWidth - innerWidth,
    sections: Object.fromEntries(
      [...document.querySelectorAll("section,footer")].map((s) => [
        s.id || s.className,
        s.offsetHeight,
      ]),
    ),
    small: [...document.querySelectorAll("a,button,summary,select,input")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.width &&
          r.height &&
          (r.width < 43.99 || r.height < 43.99) &&
          el.type !== "checkbox" &&
          el.checkVisibility()
        );
      })
      .map((el) => [
        el.className || el.innerText.slice(0, 18),
        el.offsetWidth,
        el.offsetHeight,
      ]),
  }));
  results.push(info);
  console.log(
    width,
    info.height,
    info.overflow,
    JSON.stringify(info.small.slice(0, 6)),
  );
  if (width === 1536) console.log(info.sections);
  if (width === 390 || width === 1536) {
    await p.locator("#amenities").evaluate((el) => el.scrollIntoView());
    await p.waitForTimeout(400);
    await p.screenshot({
      path: "audit/screens/club-" + width + ".jpg",
      quality: 92,
    });
    await p.locator("#residences").evaluate((el) => el.scrollIntoView());
    await p.waitForTimeout(300);
    await p.screenshot({
      path: "audit/screens/prices-" + width + ".jpg",
      quality: 92,
    });
  }
  await p.close();
}
fs.writeFileSync("audit/layout.json", JSON.stringify(results, null, 2));
await b.close();
