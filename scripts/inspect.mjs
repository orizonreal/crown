import { chromium } from "playwright-core";
import fs from "node:fs";
import sharp from "sharp";
fs.mkdirSync("research", { recursive: true });
const b = await chromium.launch({ channel: "chrome", headless: true });
const sites = {
  morya: "https://morya.sugamhomes.com/",
  udyatt: "https://udyatt.com/",
  crown: "https://crown.sugamhomes.com/",
};
await Promise.all(
  Object.entries(sites).map(async ([id, url]) => {
    for (const width of [1440, 390]) {
      const height = width == 390 ? 844 : 900;
      const page = await b.newPage({
        viewport: { width, height },
        isMobile: width == 390,
        hasTouch: width == 390,
      });
      const root = "research/" + id + width;
      const resources = new Set();
      page.on("request", (r) => resources.add(r.url()));
      await page
        .goto(url, { waitUntil: "domcontentloaded", timeout: 45000 })
        .catch(console.log);
      await page.waitForTimeout(4200);
      for (let i of [0, 1, 2, 4, 6]) {
        if (i) await page.mouse.wheel(0, height * (i > 2 ? 2 : 1));
        await page.waitForTimeout(1000);
        await sharp(await page.screenshot({ type: "jpeg" }))
          .resize(width == 390 ? 260 : 760)
          .toFile(root + "-" + i + ".jpg");
      }
      if (id == "crown") {
        await page.evaluate(async () => {
          for (let i = 0; i < document.body.scrollHeight; i += 600) {
            scrollTo(0, i);
            await new Promise((r) => setTimeout(r, 120));
          }
        });
        fs.writeFileSync(root + ".html", await page.content());
      }
      fs.writeFileSync(root + ".txt", [...resources].join("\n"));
      console.log(id, width, resources.size);
      await page.close();
    }
  }),
);
await b.close();
