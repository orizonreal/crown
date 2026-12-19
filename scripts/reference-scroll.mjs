import { chromium } from "playwright-core";
import sharp from "sharp";
const b = await chromium.launch({ channel: "chrome" });
await Promise.all(
  ["morya", "udyatt", "crown"].map(async (id) => {
    for (const width of [1440, 390]) {
      const height = width === 390 ? 844 : 900;
      const name =
        id + "-" + (width === 390 ? "mobile" : "desktop") + "-scroll";
      const p = await b.newPage({
        viewport: { width, height },
        isMobile: width === 390,
        hasTouch: width === 390,
      });
      await p.goto(
        "https://" + id + (id === "udyatt" ? "" : ".sugamhomes") + ".com/",
        { waitUntil: "domcontentloaded", timeout: 90000 },
      );
      await p.waitForTimeout(5000);
      let top = 0,
        images = [],
        total = 0;
      for (let n = 0; n < 34; n++) {
        if (n) {
          await p.mouse.wheel(0, Math.round(height * 0.7));
          await p.waitForTimeout(1850);
        }
        const state = await p.evaluate(() => ({
          offset: Math.round(scrollY),
          total: document.documentElement.scrollHeight,
        }));
        total = state.total;
        const y = state.offset;
        const end = Math.min(
          total,
          y + height - (y + height >= total - 1 ? 0 : 90),
        );
        if (top >= end) break;
        const shot = await p.screenshot({
          type: "jpeg",
          quality: 94,
          timeout: 20000,
        });
        const actual = await p.evaluate(() => Math.round(scrollY));
        const crop = Math.max(0, top - actual);
        const part = Math.min(end - top, height - crop);
        if (part <= 0) break;
        images.push({
          input: await sharp(shot)
            .extract({ top: crop, left: 0, width, height: part })
            .png()
            .toBuffer(),
          top: actual + crop,
          left: 0,
        });
        top = actual + crop + part;
        if (top >= total - 1) break;
      }
      if (images.length > 1) {
        const file = "audit/screens/" + name + ".jpg";
        await sharp({
          create: { width, height: top, channels: 3, background: "white" },
        })
          .composite(images)
          .jpeg({ quality: 92 })
          .toFile(file);
        await sharp(file)
          .resize({ height: 1700 })
          .toFile("research/" + name + ".jpg");
      }
      console.log(name, top, total);
      await p.close();
    }
  }),
);
await b.close();
