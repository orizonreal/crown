import { chromium } from "playwright-core";
import fs from "node:fs";
const b = await chromium.launch({ channel: "chrome", args: ["--mute-audio"] });
const refs = JSON.parse(fs.readFileSync("audit/external.json"));
const page = await b.newPage({ reducedMotion: "reduce" });
page.setDefaultTimeout(12000);
const result = [];
try {
  await page.goto("http://127.0.0.1:3125/");
  for (const tab of await page.locator(".filmStrip button").all()) {
    await tab.click();
    await page.locator(".poster .play").click();
    const frame = page.locator(".videoDialog iframe");
    const url = await frame.getAttribute("src");
    const row = {
      url,
      film: await tab.innerText(),
      publisherTitle: await tab.getAttribute("title"),
    };
    result.push(row);
    try {
      const player = page.frameLocator(".videoDialog iframe");
      await player
        .locator("video")
        .first()
        .waitFor({ state: "attached", timeout: 10000 });
      const video = player.locator("video").first();
      for (let i = 0; i < 9; i++) {
        const t = await video.evaluate((v) => ({
          position: v.currentTime,
          paused: v.paused,
          mute: v.muted || v.volume === 0,
        }));
        row.observed = t;
        if (t.position > 0.35 && !t.paused) break;
        if (i === 4 && t.paused)
          await player
            .locator(".ytp-large-play-button")
            .first()
            .click({ timeout: 1500 })
            .catch(() => {});
        await page.waitForTimeout(700);
      }
    } catch (e) {
      row.error = e.message.split("\n")[0];
    }
    row.played =
      !!row.observed && row.observed.position > 0.35 && !row.observed.paused;
    if (!row.played)
      row.message = await page
        .frameLocator(".videoDialog iframe")
        .locator("body")
        .innerText({ timeout: 1500 })
        .then((s) => s.slice(0, 220))
        .catch(() => "Unavailable");
    await page.locator("dialog .close").click();
    row.closed = (await frame.count()) === 0;
    console.log(row.film, row.played, row.closed, row.message?.slice(0, 70));
    fs.writeFileSync("audit/playback.json", JSON.stringify(result, null, 2));
  }
  await page.locator("#location .tabs button").last().click();
  const map = page.locator("#location iframe");
  await map.scrollIntoViewIfNeeded();
  const m = await page
    .frameLocator("#location iframe")
    .locator("body")
    .innerText({ timeout: 15000 })
    .catch(() => "");
  const tour = page.locator(".filmControls a");
  const link = await tour.getAttribute("href");
  if (
    link !==
    refs.find(
      (x) => x.section === "Virtual tour" || x.url.includes("vr_exterior"),
    ).url
  )
    throw Error("Tour mismatch");
  const [next] = await Promise.all([page.waitForEvent("popup"), tour.click()]);
  await next.waitForLoadState("domcontentloaded");
  await next.waitForTimeout(3000);
  result.push({
    mapURL: await map.getAttribute("src"),
    mapBody: m.slice(0, 120),
    tour: next.url(),
    title: await next.title(),
    canvas: await next.locator("canvas").count(),
  });
} finally {
  fs.writeFileSync("audit/playback.json", JSON.stringify(result, null, 2));
  await b.close();
}
