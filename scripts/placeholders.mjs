import sharp from "sharp";
import fs from "node:fs";
const data = JSON.parse(fs.readFileSync("data/media.json"));
const previews = {};
for (const [key, { widths }] of Object.entries(data)) {
  if (key.startsWith("plan-")) continue;
  const input = "public/media/" + key + "-" + widths[0] + ".webp";
  const small = await sharp(input)
    .resize({ width: 26, height: 20, fit: "inside" })
    .webp({ quality: 27 })
    .toBuffer();
  previews[key] = "data:image/webp;base64," + small.toString("base64");
}
fs.writeFileSync("data/previews.json", JSON.stringify(previews, null, 2));
