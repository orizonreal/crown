import lighthouse from "lighthouse";
import desktop from "lighthouse/core/config/desktop-config.js";
import * as chromeLauncher from "chrome-launcher";
import fs from "node:fs";
const name = process.argv[2] || "final";
const url = "http://127.0.0.1:3125/";
fs.mkdirSync("audit/performance", { recursive: true });
const scores = {};
for (const device of ["mobile", "desktop"]) {
  const chrome = await chromeLauncher.launch({
    chromeFlags: [
      "--headless=new",
      "--mute-audio",
      "--no-first-run",
      "--disable-extensions",
    ],
  });
  try {
    const result = await lighthouse(
      url,
      {
        port: chrome.port,
        output: "html",
        logLevel: "error",
        onlyCategories: [
          "performance",
          "accessibility",
          "best-practices",
          "seo",
        ],
      },
      device === "desktop" ? desktop : undefined,
    );
    const {
      audits,
      categories,
      lighthouseVersion,
      runWarnings,
      configSettings,
      fetchTime,
    } = result.lhr;
    fs.writeFileSync(
      "audit/performance/" + name + "-" + device + ".html",
      result.report,
    );
    scores[device] = {
      lighthouseVersion,
      fetchTime,
      runWarnings,
      throttling: configSettings.throttlingMethod,
      scores: Object.fromEntries(
        Object.entries(categories).map(([k, v]) => [k, v.score * 100]),
      ),
      metrics: Object.fromEntries(
        [
          "first-contentful-paint",
          "largest-contentful-paint",
          "cumulative-layout-shift",
          "total-blocking-time",
          "speed-index",
          "total-byte-weight",
          "interactive",
        ]
          .filter((k) => audits[k])
          .map((k) => [k, audits[k].numericValue]),
      ),
      notes: Object.values(audits)
        .filter((a) => a.score !== null && a.score < 0.9)
        .map((a) => a.id),
    };
    console.log(device, scores[device]);
    fs.writeFileSync(
      "audit/performance/" + name + ".json",
      JSON.stringify(scores, null, 2),
    );
  } finally {
    await chrome.kill();
  }
}
