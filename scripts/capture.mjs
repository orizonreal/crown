import { chromium } from "playwright-core";
import fs from "node:fs";
import sharp from "sharp";
const mode = process.argv[2] || "before";
const sites = { [mode]: process.argv[3] || "http://127.0.0.1:3125/" };
if (mode === "before")
  Object.assign(sites, {
    morya: "https://morya.sugamhomes.com/",
    udyatt: "https://udyatt.com/",
    crown: "https://crown.sugamhomes.com/",
  });
const out = "audit/screens/";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
await Promise.all(
  Object.entries(sites).map(async ([site, url]) => {
    for (const width of [1440, 390]) {
      const height = width === 390 ? 844 : 900;
      const p = await browser.newPage({
        viewport: { width, height },
        isMobile: width === 390,
        hasTouch: width === 390,
      });
      const filename = site + "-" + (width === 390 ? "mobile" : "desktop");
      const root = out + filename;
      try {
        const res = await p.goto(url, {
          waitUntil: "domcontentloaded",
          timeout: 60000,
        });
        if (!res.ok()) throw Error(String(res.status()));
        const log = { url, width, height, frames: [] };
        for (const delay of [180, 480, 920, 3700]) {
          await p.waitForTimeout(delay);
          if (site !== "crown") {
            const shot = await p.screenshot({
              caret: "initial",
              type: "jpeg",
              quality: 92,
              timeout: 15000,
            });
            await sharp(shot)
              .resize(width === 390 ? 225 : 520)
              .toFile("research/" + filename + delay + ".jpg");
            log.frames.push(
              await p.evaluate(() => ({
                time: Math.round(performance.now()),
                animations: document
                  .getAnimations()
                  .map((a) => [
                    a.animationName || a.transitionProperty || "web",
                    a.effect?.target?.className?.toString().slice(0, 80),
                    a.effect?.getTiming().duration,
                  ])
                  .slice(0, 30),
              })),
            );
          }
        }
        await p.screenshot({
          caret: "initial",
          path: root + "-hero.jpg",
          quality: 95,
        });
        const total = await p.evaluate(
          () => document.documentElement.scrollHeight,
        );
        for (let i = 0; i < total + height; i += Math.round(height * 0.72)) {
          await p.evaluate(
            (y) => window.scrollTo({ top: y, behavior: "instant" }),
            i,
          );
          await p.waitForTimeout(site === mode ? 125 : 370);
        }
        if (site === mode)
          await p.evaluate(() =>
            Promise.all(
              [...document.images].map((i) => {
                i.loading = "eager";
                i.decoding = "sync";
                return i.decode();
              }),
            ),
          );
        await p.waitForTimeout(1200);
        await p.evaluate(() =>
          window.scrollTo({ top: 0, behavior: "instant" }),
        );
        if (site === mode)
          await p.waitForFunction(
            () =>
              window.scrollY === 0 && !document.querySelector("header.solid"),
            undefined,
            { timeout: 5000 },
          );
        await p.waitForTimeout(2100);
        log.final = await p.evaluate(() => ({
          height: document.documentElement.scrollHeight,
          width: document.documentElement.scrollWidth,
          images: document.images.length,
          missing: [...document.images]
            .filter((i) => i.currentSrc && !i.naturalWidth)
            .map((i) => i.currentSrc.split("?")[0])
            .slice(0, 25),
        }));
        if (site === mode) {
          await p.screenshot({ caret: "initial", fullPage: true });
          await p.waitForTimeout(700);
        }
        const image = await p.screenshot({
          caret: "initial",
          path: root + ".jpg",
          fullPage: true,
          quality: 93,
          timeout: 40000,
        });
        await sharp(image)
          .resize({ height: 2400, withoutEnlargement: true })
          .toFile("research/" + filename + "-all.jpg");
        fs.writeFileSync(root + ".json", JSON.stringify(log, null, 2));
        console.log(filename, log.final.height, log.final.missing.length);
      } catch (e) {
        console.error(filename, e.message);
        process.exitCode = 1;
      }
      await p.close();
    }
  }),
);
await browser.close();
