import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import ffmpeg from "@ffmpeg-installer/ffmpeg";
import fs from "node:fs";
import sharp from "sharp";
const url = "http://127.0.0.1:3125/";
const b = await chromium.launch({ channel: "chrome" });
const results = {};
for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  const key = width === 390 ? "mobile" : "desktop",
    dir = "research/capture-" + key;
  fs.mkdirSync(dir, { recursive: true });
  const page = await b.newPage({
    viewport: { width, height },
    isMobile: width === 390,
    hasTouch: width === 390,
  });
  const session = await page.context().newCDPSession(page);
  const frames = [];
  session.on("Page.screencastFrame", (frame) => {
    session
      .send("Page.screencastFrameAck", { sessionId: frame.sessionId })
      .catch(() => {});
    frames.push([
      frame.metadata.timestamp * 1000,
      Buffer.from(frame.data, "base64"),
    ]);
  });
  await session.send("Page.startScreencast", {
    format: "jpeg",
    quality: 90,
    everyNthFrame: 1,
    maxWidth: width,
    maxHeight: height,
  });
  await page.addInitScript(() => {
    window.timing = [];
    window.bounds = [];
    document.addEventListener("DOMContentLoaded", () => {
      for (const t of [0, 150, 360, 600, 950, 1300, 1850, 2350])
        setTimeout(() => {
          const a = document
            .querySelector(".scene .peak")
            .getBoundingClientRect();
          window.bounds.push([a.x, a.y, a.width, a.height]);
        }, t);
    });
    for (const type of ["animationstart", "animationend"])
      document.addEventListener(type, (e) => {
        if (e.target.closest(".hero"))
          window.timing.push([
            e.animationName,
            e.target.className?.toString(),
            type,
            Math.round(performance.now()),
          ]);
      });
  });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(3750);
  const result = await page.evaluate(() => ({
    start: performance.timeOrigin,
    paint:
      performance.getEntriesByName("first-contentful-paint")[0]?.startTime || 0,
    timing: window.timing,
    stationary: window.bounds,
    video: document.querySelectorAll(".hero video").length,
  }));
  await session.send("Page.stopScreencast");
  if (
    result.video ||
    new Set(result.stationary.map((v) => v.join(","))).size !== 1
  )
    throw Error("Unexpected hero media or position change");
  const start = result.start + result.paint;
  const valid = frames.filter(
    ([stamp]) => stamp >= start - 24 && stamp < start + 3000,
  );
  if (!valid.length) throw Error("No compositor frames received");
  for (let i = 0; i < 90; i++) {
    const [, data] =
      valid.findLast(([stamp]) => stamp <= start + (i * 1000) / 30) || valid[0];
    fs.writeFileSync(dir + "/" + String(i).padStart(3, "0") + ".jpg", data);
  }
  execFileSync(
    ffmpeg.path,
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-framerate",
      "30",
      "-i",
      dir + "/%03d.jpg",
      "-an",
      "-c:v",
      "libx264",
      "-crf",
      "17",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "audit/hero-" + key + ".mp4",
    ],
    { windowsHide: true },
  );
  const w = width === 390 ? 180 : 370,
    h = Math.round((height * w) / width);
  const stills = [];
  for (const [i, frame] of [3, 13, 22, 32, 44, 61].entries())
    stills.push({
      input: await sharp(dir + "/" + String(frame).padStart(3, "0") + ".jpg")
        .resize(w, h)
        .toBuffer(),
      left: (i % 3) * w,
      top: Math.floor(i / 3) * h,
    });
  await sharp({
    create: { width: w * 3, height: h * 2, channels: 3, background: "white" },
  })
    .composite(stills)
    .jpeg({ quality: 90 })
    .toFile("audit/sequence-" + key + ".jpg");
  results[key] = {
    ...result,
    count: valid.length,
    capturedDuringEntry: valid.filter(([ts]) => ts - start <= 2000).length,
    width,
    height,
  };
  console.log(
    key,
    valid.length,
    result.paint,
    result.timing.filter((t) => t[2] === "animationend"),
  );
  await page.close();
}
await b.close();
fs.writeFileSync("audit/animation.json", JSON.stringify(results, null, 2));
