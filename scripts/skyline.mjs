import sharp from "sharp";
import fs from "node:fs";
// Work in the coordinate system of p. 25. Sample the boundary only, leaving all photo pixels intact.
const src = "archive/Crown_Brochure_AW_120525_/25-506.jpeg";
const data = await sharp(src).toColourspace("srgb").raw().toBuffer();
const dir = "public/media/";
const knots = [
  [0, 539],
  [22, 537],
  [34, 492],
  [50, 478],
  [135, 501],
  [201, 529],
  [214, 554],
  [220, 614],
  [241, 626],
  [242, 436],
  [247, 365],
  [252, 322],
  [269, 317],
  [296, 311],
  [339, 322],
  [403, 321],
  [417, 324],
  [423, 351],
  [447, 357],
  [451, 343],
  [470, 346],
  [501, 367],
  [506, 380],
  [534, 382],
  [539, 353],
  [549, 354],
  [568, 364],
  [589, 379],
  [678, 372],
  [685, 368],
  [699, 363],
  [720, 349],
  [725, 318],
  [740, 311],
  [747, 275],
  [766, 260],
  [806, 258],
  [846, 246],
  [848, 209],
  [873, 193],
  [904, 174],
  [920, 147],
  [932, 132],
  [952, 121],
  [975, 128],
  [988, 123],
  [997, 136],
  [998, 153],
  [1018, 159],
  [1026, 168],
  [1026, 764],
  [1051, 795],
  [1079, 754],
  [1099, 759],
  [1120, 769],
  [1150, 758],
  [1188, 763],
  [1205, 689],
  [1206, 286],
  [1405, 244],
  [1467, 332],
  [1466, 649],
  [1508, 602],
  [1518, 573],
  [1550, 527],
  [1590, 508],
  [1622, 467],
  [1653, 455],
  [1694, 383],
  [1737, 311],
  [1785, 268],
  [1810, 199],
  [1827, 187],
];
// Find the first sustained loss of sky blue near the traced contour.
let j = 0;
const edge = [];
for (let x = 0; x < 1828; x++) {
  while (j < knots.length - 2 && knots[j + 1][0] <= x) j++;
  const [l, a] = knots[j],
    [r, b] = knots[j + 1];
  const hint = Math.round(a + ((x - l) * (b - a)) / (r - l));
  let y = hint;
  if ((x >= 252 && x < 1026) || (x >= 1208 && x < 1466)) {
    const solid = (k) => {
      const off = 3 * (k * 1828 + x);
      return data[off + 2] - data[off + 1] < 38 || data[off + 2] < 113;
    };
    for (let k = hint - 23; k < hint + 20; k++)
      if (solid(k) && solid(k + 1)) {
        y = k;
        break;
      }
  }
  edge.push(y);
}
const points = edge.map((v, x) =>
  x > 0 && x < 1827
    ? [v, edge[x - 1], edge[x + 1]].sort((a, b) => a - b)[1]
    : v,
);
const path =
  points.map((y, x) => (x === 0 ? "M" : "L") + x + " " + y).join("") +
  "L1828 828H0Z";
fs.writeFileSync(
  dir + "skyline.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1828 828" preserveAspectRatio="none"><path fill="white" d="' +
    path +
    '"/></svg>',
);
const paths = [dir + "skyline.svg"];
for (const w of [800, 1200, 1600, 1828]) {
  const out = dir + "elevation-" + w + ".avif";
  await sharp(src)
    .resize(w)
    .avif({ quality: w === 800 ? 64 : 60, effort: 4 })
    .toFile(out);
  paths.push(out);
}
const inventory = JSON.parse(fs.readFileSync("asset-inventory.json"));
const entry = inventory.find((r) => r.local === src);
entry.optimized = [...new Set([...entry.optimized, ...paths])];
fs.writeFileSync("asset-inventory.json", JSON.stringify(inventory, null, 2));
