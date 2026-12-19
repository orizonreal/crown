import sharp from "sharp";
import fs from "node:fs";
const rows = JSON.parse(fs.readFileSync("assets.json")).filter(
  (r) => r.status !== "Failed",
);
const dir = "public/media/";
fs.mkdirSync(dir, { recursive: true });
fs.mkdirSync("data", { recursive: true });
const sizes = {};
const records = [];
const official = "https://crown.sugamhomes.com/";
for (const folder of ["Crown-Brochure", "Crown_Brochure_AW_120525_"]) {
  for (const file of fs.readdirSync("archive/" + folder)) {
    const page = parseInt(file);
    const local = "archive/" + folder + "/" + file;
    rows.push({
      local,
      url: official + "img/" + folder + ".pdf#page=" + page,
      category: "Embedded artwork",
      section: "Brochure archive",
      status: "Extracted",
    });
  }
}
for (const id of ["DKwPbTzRzFX", "DLM3N8RPPHW", "DKZGkpPy5MT"])
  rows.push({
    url: "https://www.instagram.com/reel/" + id + "/",
    category: "External",
    local: null,
    section: "Collaborations",
    status: "Link",
  });
for (let i = 3; i <= 45; i++) {
  const row = {
    local: "research/plans/" + i + ".png",
    url:
      official +
      "img/Floor%20Plan%20Crown%20Booklet%207.0-compressed.pdf#page=" +
      i,
    category: "Plan",
    section: i === 3 ? "Location" : "Floor plans",
    status: "Rendered",
  };
  rows.push(row);
  records.push(["plan-" + i, row]);
}
const artwork = {
  hero: "25-506",
  locality: "20-560",
  wetlands: "31-388",
  panorama: "17-537",
  arrival: "22-482",
  basketball: "39-367",
  fitness: "41-304",
  play: "42-310",
  seniors: "45-331",
  lawn: "46-265",
  skywalk: "49-282",
  terrace: "52-226",
  lounge: "54-241",
  garden: "29-443",
  walk: "47-271",
};
for (const [key, name] of Object.entries(artwork)) {
  const r = rows.find((a) => a.local?.endsWith("/" + name + ".jpeg"));
  r.section =
    {
      hero: "Hero",
      locality: "Location",
      wetlands: "Wetlands",
      panorama: "Film and gallery",
      arrival: "Architecture",
    }[key] || "Gallery & amenities";
  records.push([key, r]);
}
const names = {
  ELEVATION_TWILIGHT: "elevation",
  "WATERBODY DAWN": "dawn",
  BBQ_PAVILION: "bbq",
  EXERCISE_PLAZA_DAWN: "exercise",
  KIDSPLAY_AREA_TREETOP_WALK: "kids",
  PICKLEBALL_COURT: "pickleball",
  SWIMMING_POOL: "pool",
  TOTAL_TREETOP_WALK: "treetop",
  VOLLEYBALL_COURT: "volleyball",
  BANQUET: "banquet",
  BUSINESS_CENTRE: "business",
  CAFE_AREA: "cafe",
  GAMES_ROOM_CAM: "games",
  GYM: "gym",
  KITCHEN: "kitchen",
  "LIBRARY & KIDS_PLAY_AREA": "library",
  LIVING_ROOM: "living",
  YOGA: "yoga",
};
for (const r of rows) {
  if (!r.local) continue;
  const file = r.local.split("/").pop();
  if (
    /^(footerimg|inn[123])\.svg$/.test(file) ||
    r.category === "Film thumbnail"
  ) {
    fs.copyFileSync(r.local, dir + file);
    r.optimized = [dir + file];
    r.section =
      file === "footerimg.svg"
        ? "Hero, header and footer"
        : file.endsWith("svg")
          ? "Development partners"
          : "Film selection";
  }
  if (/^(popup-logo|head-logo0[123]|Crown-W-logo|Teej-Logo)\.png$/.test(file)) {
    fs.copyFileSync(r.local, dir + file);
    r.optimized = [dir + file];
  }
  if (r.local.includes("terior/") && file.endsWith("webp"))
    records.push([names[file.replace(/(_LG)?\.webp/, "")], r]);
  if (file === "hero-crown-1280.webp") {
    fs.copyFileSync(r.local, dir + "sky.webp");
    r.optimized = [dir + "sky.webp"];
  }
  if (file === "banner-img.png") records.push(["banner", r]);
  if (r.category === "Site progress") {
    const m = r.local.match(/crown-(\w+)-\d+\/(?:crown \()?(\d)/);
    records.push([m ? m[1] + m[2] : "Aug" + (file[3] - 6), r]);
  }
}
await Promise.all(
  Array.from({ length: 3 }, async () => {
    while (records.length) {
      const [key, r] = records.shift();
      if (!key) throw Error(r.local);
      const { width, height } = await sharp(r.local).metadata();
      const plan = key.startsWith("plan-");
      const widths = [
        ...new Set(
          [640, 1280, plan ? 2620 : 1920].map((w) => Math.min(w, width)),
        ),
      ];
      sizes[key] = { width, height, widths };
      r.optimized = [];
      for (const w of widths) {
        const out = dir + key + "-" + w + ".webp";
        if (!fs.existsSync(out))
          await sharp(r.local)
            .resize(w)
            .webp({ quality: plan ? 91 : key === "hero" ? 94 : 85, effort: 4 })
            .toFile(out);
        r.optimized.push(out);
      }
      if (key === "panorama") {
        await sharp(r.local)
          .resize(1200, 630)
          .jpeg({ quality: 90 })
          .toFile("public/share.jpg");
        r.optimized.push("public/share.jpg");
      }
      if (plan) r.local = r.optimized.at(-1);
    }
  }),
);
fs.writeFileSync(
  "data/media.json",
  JSON.stringify(Object.fromEntries(Object.entries(sizes).sort()), null, 2),
);
fs.writeFileSync("asset-inventory.json", JSON.stringify(rows, null, 2));
console.log(Object.keys(sizes).length, rows.length);
