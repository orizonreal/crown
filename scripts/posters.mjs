import { execFileSync } from "node:child_process";
import fs from "node:fs";
import sharp from "sharp";
const rows = JSON.parse(fs.readFileSync("assets.json"));
const dir = "archive/posters/";
fs.mkdirSync(dir, { recursive: true });
for (const row of rows.filter((r) => r.url.includes("youtube-nocookie.com"))) {
  const id = new URL(row.url).pathname.split("/").at(-1);
  const endpoint =
    "https://www.youtube.com/oembed?format=json&url=" +
    encodeURIComponent("https://www.youtube.com/watch?v=" + id);
  const data = JSON.parse(
    execFileSync("curl.exe", ["-fsSL", "--max-time", "12", endpoint]),
  );
  if (data.author_name !== "Sugam Homes") throw Error("Unexpected publisher");
  const url = data.thumbnail_url;
  const local = dir + id + ".jpg";
  execFileSync("curl.exe", ["-fsSL", "--max-time", "12", url, "-o", local]);
  const { width, height } = await sharp(local).metadata();
  console.log(id, width, height);
  row.title = data.title;
  if (!rows.some((r) => r.url === url))
    rows.push({
      url,
      local,
      width,
      height,
      category: "Film thumbnail",
      section: "Film archive",
      status: "OK",
    });
}
fs.writeFileSync("assets.json", JSON.stringify(rows, null, 2));
