import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import sharp from "sharp";
import { load } from "cheerio";
const base = "https://crown.sugamhomes.com/";
const download = async (url, target) => {
  if (fs.existsSync(target) && fs.statSync(target).size > 0) return;
  fs.mkdirSync(path.dirname(target), { recursive: true });
  await promisify(execFile)("curl.exe", [
    "-fsSL",
    "--max-time",
    "100",
    "--retry",
    "2",
    url,
    "-o",
    target,
  ]);
};
const code = [
  "css/style.css",
  "css/media.css",
  "js/common.js",
  "css/slick.css",
  "css/fancybox.css",
];
await Promise.all(code.map((f) => download(base + f, "research/" + f)));
const read = (f) => fs.readFileSync(f, "utf8");
const html = read("crown.html");
const $ = load(html);
const corpus = [
  html,
  ...code.map((f) => read("research/" + f)),
  ...["1440", "390"].flatMap((w) => [
    read("research/crown" + w + ".txt"),
    read("research/crown" + w + ".html"),
  ]),
].join("\n");
const paths = new Set([
  "img/Crown-Brochure.pdf",
  "img/Floor_Plan_Crown_Booklet_180425.pdf",
]);
for (const match of corpus.matchAll(
  /(?:img|images)\/[^"'<>?;\n\r]+?\.(?:jpe?g|webp|png|svg|avif|pdf|mp4|gif|ico)\b/gi,
)) {
  const f = decodeURIComponent(match[0]).replaceAll("&amp;", "&");
  if (!f.startsWith("img/") || f.startsWith("img/icons/mweb/")) continue;
  if (!f.includes("..") && !f.includes(":") && f.length < 105) paths.add(f);
}
const rules = [
  [/\.pdf/i, "Brochures", "Enquiry fulfilment"],
  [/\/T\d\/|master/i, "Plans", "Floor plans"],
  [/amenities/i, "Amenity icons", "Amenities"],
  [/Interior/, "Interiors", "Gallery & Sky Club"],
  [/Exterior/, "Exteriors", "Gallery & landscape"],
  [/crown-\w+-\d+|1-0[78]/i, "Site progress", "Construction"],
  [/hero|banner/i, "Banner", "Hero"],
  [
    /logo|purti|diamond|inn[123]|footerimg/i,
    "Identity",
    "Header, team & footer",
  ],
  [/build|view/i, "Architecture", "Overview"],
  [/ani\.|print|dailyhunt/i, "Press", "Media archive"],
];
const rows = [];
const queue = [...paths];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const file = queue.shift();
      const url = new URL(file, base).href;
      const local = "archive/" + file;
      const [, category, section] = rules.find((r) => r[0].test(file)) || [
        null,
        "Supporting graphic",
        "Source archive",
      ];
      const row = { url, local, category, section, status: "OK" };
      try {
        await download(url, local);
        if (file.endsWith(".pdf")) {
          if (!read(local).startsWith("%PDF")) throw Error("invalid PDF");
        } else if (!file.endsWith(".mp4")) {
          const { width, height } = await sharp(local).metadata();
          Object.assign(row, { width, height });
        }
      } catch (e) {
        row.status = "Failed";
        console.log(file, e.message.slice(-120));
      }
      rows.push(row);
    }
  }),
);
for (const el of $(
  '[data-video-src],iframe[data-src],button[onclick*="vr_exterior"]',
).toArray()) {
  const url =
    el.attribs["data-video-src"] ||
    el.attribs["data-src"] ||
    base + "vr_exterior/";
  rows.push({
    url,
    local: null,
    category: "External",
    section:
      el.attribs.title || (url.includes("vr_") ? "Virtual tour" : "Hero film"),
    status: "Embed / link",
  });
}
fs.writeFileSync(
  "assets.json",
  JSON.stringify(
    rows.sort((a, b) => a.url.localeCompare(b.url)),
    null,
    2,
  ),
);
console.log(rows.length);
