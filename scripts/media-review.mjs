import { chromium } from "playwright-core";
import fs from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const base = process.argv[2] || "http://127.0.0.1:3125";
const evidence = [];
const filesUsed = new Set([
  "public/share.jpg",
  "public/media/Crown-W-logo.png",
  "public/media/plan-3-2620.webp",
]);
const amenityNames = new Set();
try {
  await Promise.all(
    [390, 1440].map(async (width) => {
      const p = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 900 },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
        hasTouch: width === 390,
        isMobile: width === 390,
      });
      await p.goto(base);
      await p.evaluate(() => document.fonts.ready);
      const record = async (selector, group) => {
        const data = await p.locator(selector).evaluateAll(async (els) =>
          Promise.all(
            els.map(async (i) => {
              i.loading = "eager";
              await i.decode();
              const rect = i.getBoundingClientRect(),
                style = getComputedStyle(i);
              return {
                src: new URL(i.src).pathname,
                selected: new URL(i.currentSrc || i.src).pathname,
                alt: i.alt,
                w: Math.round(rect.width),
                h: Math.round(rect.height),
                fit: style.objectFit,
                natural: i.naturalWidth,
                naturalH: i.naturalHeight,
              };
            }),
          ),
        );
        for (const meta of data) {
          filesUsed.add("public" + meta.src);
          filesUsed.add("public" + meta.selected);
          const size = meta.w / meta.h,
            original = meta.natural / meta.naturalH;
          if (!meta.w || !meta.h) continue;
          const retained =
            meta.fit === "cover"
              ? Math.min(original / size, size / original)
              : 1;
          const stretch =
            meta.fit === "fill" && Math.abs(size / original - 1) > 0.045;
          evidence.push({
            width,
            group,
            ...meta,
            retainedPercent: Math.round(retained * 100),
            stretch,
          });
        }
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
          group,
        );
      };
      await record("img", "initial");
      for (const [id, css] of Object.entries({
        residences: ".resPhoto",
        gallery: ".mosaic",
        amenities: ".clubStage",
        updates: ".progressRow",
        films: ".poster",
      })) {
        const tabs = p.locator(
          "#" + id + (id === "films" ? " .filmStrip button" : " .tabs button"),
        );
        assert((await tabs.count()) > 0, id);
        for (const [n, b] of (await tabs.all()).entries()) {
          await b.click();
          const group =
            id + " / " + (await b.innerText()).replaceAll("\n", " ");
          await record(css + " img", group);
          if (id === "residences") {
            if (n === 2)
              await p
                .locator(".homeVisual")
                .screenshot({ path: "audit/screens/layout-" + width + ".jpg" });
            await p.locator(".photoBar button").click();
            await record(css + " img", group + " alternate");
          }
          if (id === "amenities") {
            await p.locator(".clubList summary").click();
            for (const item of await p.locator(".clubList li").allInnerTexts())
              amenityNames.add(item);
            const next = p.locator(".clubGrid .arrows button").last();
            const count = Number(
              (await p.locator(".clubGrid .arrows span").innerText())
                .match(/\d+/g)
                .at(-1),
            );
            assert(count >= 2);
            for (let j = 1; j < count; j++) {
              await next.click();
              await record(css + " img", group + " " + (j + 1));
            }
          }
          if (id === "updates")
            for (const thumb of await p.locator(".thumbs button").all()) {
              await thumb.click();
              await record(".progressRow .drawing img", group);
            }
        }
      }
      await p.close();
    }),
  );
} finally {
  await browser.close();
}
const drawings = JSON.parse(fs.readFileSync("audit/drawings.json"));
for (const r of drawings) filesUsed.add("public" + r.path);
const external = JSON.parse(fs.readFileSync("audit/external.json"));
const pdf = JSON.parse(fs.readFileSync("audit/booklet.json"));
const rows = JSON.parse(fs.readFileSync("asset-inventory.json"));
const before = JSON.parse(fs.readFileSync("audit/inventory-before.json"));
const project =
  fs.readFileSync("data/project.ts", "utf8") +
  fs.readFileSync("data/editorial.json", "utf8");
assert.equal(rows.length, 326);
assert.deepEqual(
  rows.map((a) => a.url),
  before.map((a) => a.url),
);
let checked = 0;
const checks = new Map();
async function inspect(path) {
  if (checks.has(path)) return checks.get(path);
  const bytes = fs.readFileSync(path);
  let result = {
    path,
    bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex"),
  };
  if (path.endsWith(".pdf")) {
    result.pages = pdf.files[path.split("/").pop()];
    assert(result.pages);
  } else {
    const image = sharp(bytes);
    const { width, height } = await image.metadata();
    assert(width > 0 && height > 0);
    const pixels = await image.greyscale().raw().toBuffer();
    assert(pixels.length > 0);
    Object.assign(result, { width, height });
  }
  checks.set(path, result);
  checked++;
  return result;
}
function classify(r, rendered) {
  const local = r.local || "";
  if (r.category === "External") {
    const x = external.find((e) => e.url === r.url);
    assert(x);
    const video = r.url.includes("youtube-nocookie");
    const included = video
      ? project.includes(new URL(r.url).pathname.split("/").pop())
      : project.includes(r.url);
    return [
      included ? "External link / embed" : "Archive link",
      x.method + " " + x.status + (x.publisher ? " · " + x.publisher : ""),
    ];
  }
  if (rendered) return ["In use", r.section];
  if (r.category === "Brochures")
    return [
      "Source PDF",
      "Retained privately for artwork, plans or edition comparison",
    ];
  if (r.category === "Plans")
    return [
      "Alternate sheet",
      "Low-resolution JPEG superseded by official 7.0 booklet drawings",
    ];
  if (r.category === "Amenity icons")
    return ["Archive icon", "Facility names retained as text"];
  if (r.category === "Embedded artwork")
    return [
      "Archive artwork",
      "Alternate edition, duplicate scene or illustrative brochure material",
    ];
  if (local.includes("BUSINESS_CENTRE"))
    return [
      "Superseded",
      "Larger 916 px brochure rendering of the same room replaces the 469 px version",
    ];
  if (local.includes("popup-logo") || local.includes("head-logo"))
    return ["Superseded", "Vector identity used"];
  if (local.includes("hero-crown"))
    return [
      "Alternate banner",
      "Twilight elevation and wetlands sky used in hero",
    ];
  if (local.includes("view.png"))
    return ["Archive tour tile", "Only the confirmed exterior tour is linked"];
  if (local.endsWith(".jpg") && /terior\//.test(local))
    return ["Thumbnail", "Larger WebP used"];
  if (local.includes("build_img"))
    return [
      "Alternate elevation",
      "Full-width 1828 px and 1836 px project renders used",
    ];
  return [
    "Archive only",
    "Supporting graphic, social or press mark, legacy treatment or duplicate logo",
  ];
}
const report = [];
// An entry counts as in use when its image family, embed or source link is referenced by the site.
for (const [i, r] of rows.entries()) {
  const paths = [...new Set([r.local, ...(r.optimized || [])].filter(Boolean))];
  const media = [];
  for (const f of paths) media.push(await inspect(f));
  if (r.category === "Plan") {
    const page = Number(r.url.split("#page=")[1]);
    const [webp, reference] = await Promise.all(
      [r.local, "research/plans/" + page + ".png"].map((path) =>
        sharp(path).greyscale().raw().toBuffer(),
      ),
    );
    assert.equal(webp.length, reference.length);
    let diff = 0;
    for (let j = 0; j < webp.length; j++)
      diff += Math.abs(webp[j] - reference[j]);
    const mean = diff / webp.length;
    assert(mean < 2, "Drawing mismatch on page " + page);
    media[0].meanLuminanceError = Number(mean.toFixed(4));
  }
  const pathsInPage = paths.filter((f) => filesUsed.has(f));
  const [status, note] = classify(r, pathsInPage.length);
  report.push({
    index: i + 1,
    url: r.url,
    category: r.category,
    section: r.section,
    status,
    note,
    original: r.local,
    pathsInPage,
    media,
  });
}
const counts = {};
for (const line of report) counts[line.status] = (counts[line.status] || 0) + 1;
const result = {
  checked,
  entries: report.length,
  counts,
  amenities: [...amenityNames],
  images: evidence.length,
  distorted: evidence.filter((r) => r.stretch),
};
console.log(JSON.stringify(result).slice(0, 1800));
fs.writeFileSync("audit/media-summary.json", JSON.stringify(result, null, 2));
fs.writeFileSync("audit/images.json", JSON.stringify(evidence, null, 2));
fs.writeFileSync("audit/assets.json", JSON.stringify(report, null, 2));
const keys = [
  "index",
  "category",
  "section",
  "status",
  "note",
  "url",
  "original",
  "pathsInPage",
];
fs.writeFileSync(
  "audit/assets.csv",
  "\uFEFF" +
    [
      keys.join(","),
      ...report.map((r) =>
        keys
          .map((k) => '"' + String(r[k] ?? "").replaceAll('"', '""') + '"')
          .join(","),
      ),
    ].join("\r\n"),
);
assert.equal(result.distorted.length, 0);
