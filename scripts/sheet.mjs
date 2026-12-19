import sharp from "sharp";
import fs from "node:fs";
const [dir, regex, name = "sheet", cols = "4", wide = "220", high = "130"] =
  process.argv.slice(2);
const w = +wide,
  h = +high,
  n = +cols;
const files = fs
  .readdirSync(dir, { recursive: true })
  .filter((f) => new RegExp(regex, "i").test(f))
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
const overlays = [];
for (const [i, f] of files.entries()) {
  const left = (i % n) * w,
    top = Math.floor(i / n) * (h + 20);
  const input = await sharp(dir + "/" + f)
    .resize(w, h, { fit: "contain", background: "#717169" })
    .png()
    .toBuffer();
  overlays.push(
    { input, top, left },
    {
      top: top + h,
      left,
      input: Buffer.from(
        `<svg width="${w}" height="20"><text x="2" y="14" font-family="Arial" font-size="12">${f.replaceAll("&", "&amp;")}</text></svg>`,
      ),
    },
  );
}
await sharp({
  create: {
    width: w * n,
    height: Math.ceil(files.length / n) * (h + 20),
    channels: 3,
    background: "#fff",
  },
})
  .composite(overlays)
  .jpeg()
  .toFile("research/" + name + ".jpg");
