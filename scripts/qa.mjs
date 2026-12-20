import { chromium } from "playwright-core";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import sharp from "sharp";
import { serve, received } from "./serve.mjs";
const local = await serve();
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({
  reducedMotion: "reduce",
  hasTouch: true,
});
const page = await context.newPage();
const report = { widths: [], errors: [], checks: [], accessibility: [] };
const check = (msg) => {
  console.log(msg);
  report.checks.push(msg);
};
fs.mkdirSync("research", { recursive: true });
page.setDefaultTimeout(6000);
page.on("pageerror", (e) => report.errors.push(e.message));
page.on("console", (e) => {
  if (e.type() === "error") report.errors.push(e.text().slice(0, 240));
});
page.on("response", (r) => {
  if (r.status() >= 400) report.errors.push([r.status(), r.url()]);
});
const click = (s) => page.locator(s).first().click();
const key = (k) => page.keyboard.press(k);
const axe = async (where) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const issues = violations.map((v) => [
    v.id,
    v.nodes.slice(0, 6).map((n) => [n.target, n.failureSummary?.slice(0, 145)]),
  ]);
  report.accessibility.push({ where, issues });
  console.log(where, JSON.stringify(issues));
};
try {
  await page.goto(local.base + "/?utm_source=qa&utm_campaign=visit");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [320, 640],
    [360, 800],
    [390, 844],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1920, 1080],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(160);
    const info = await page.evaluate(() => ({
      contentWidth: document.documentElement.scrollWidth,
      hero: document.querySelector(".hero").clientHeight,
      badLinks: [...document.querySelectorAll('a[href^="#"]')]
        .filter((el) => !document.getElementById(el.hash.slice(1)))
        .map((a) => a.href),
      overlap:
        document.querySelector(".address").getBoundingClientRect().top <
        document.querySelector("header").offsetHeight,
    }));
    report.widths.push({ width, height, ...info });
    console.log(width, info);
    await sharp(await page.screenshot())
      .resize(Math.min(1100, width))
      .jpeg({ quality: 91 })
      .toFile("research/qa" + width + ".jpg");
    if (width === 390 || width === 1440) {
      await axe(String(width));
      await page.evaluate(async () => {
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = "eager";
            return img.decode();
          }),
        );
      });
      await page.waitForTimeout(250);
      await sharp(await page.screenshot({ fullPage: true }))
        .resize(width === 390 ? 250 : 500)
        .jpeg()
        .toFile("research/full" + width + ".jpg");
    }
  }
  assert(
    report.widths.every(
      (i) => i.contentWidth === i.width && !i.overlap && !i.badLinks.length,
    ),
  );
  check("Eight responsive widths and fragment links");
  assert.equal(await page.locator("iframe").count(), 0);
  assert((await page.title()).includes("₹2.02"));
  assert.equal(
    JSON.parse(
      await page
        .locator('script[type="application/ld+json"]')
        .first()
        .textContent(),
    )["@graph"][1].price,
    20200000,
  );
  for (const path of ["/robots.txt", "/sitemap.xml", "/share.jpg"]) {
    const res = await page.request.get(local.base + path);
    assert.equal(res.status(), 200);
  }
  check("Metadata, structured starting price, SEO files and deferred embeds");
  await click(".heroBase button");
  await axe("enquiry");
  const form = page.locator("dialog form");
  assert.equal(await form.locator("input[name=website]").isVisible(), false);
  await form.locator("button.cta").click();
  assert.equal(received.length, 0);
  await form.locator("[name=fullName]").fill("QA Test");
  await form.locator("[name=mobile]").fill("0000000000");
  await form.locator("[name=consent]").check();
  await form.locator("button.cta").click();
  await page.locator("dialog [role=status]").waitFor();
  assert.equal(received.length, 1);
  assert.equal(received[0].campaign.utm_source, "qa");
  assert.equal(received[0].intent, "Book a private site visit");
  const req = (body) =>
    page.request.post(local.base + "/api/enquiry", { data: body });
  assert.equal((await req({ ...received[0], consent: "on" })).status(), 409);
  assert.equal(
    (await req({ ...received[0], consent: "on", mobile: "123" })).status(),
    400,
  );
  await key("Escape");
  check(
    "Required fields, consent, CRM test delivery, UTM attribution, duplicate rejection and phone validation",
  );
  await click(".heroFoot button:last-child");
  assert.equal(await page.locator("dialog h2").innerText(), "Request brochure");
  await key("Escape");
  for (const [i, amount] of ["2.02", "2.35", "2.75"].entries()) {
    await page.locator("#residences .tabs button").nth(i).click();
    assert((await page.locator(".amount").textContent()).includes(amount));
    await click(".resData .actions:last-child button");
    assert.equal(
      await page.locator("dialog select").evaluate((s) => s.selectedIndex),
      i + 1,
    );
    await key("Escape");
    await click(".resData .actions .textLink");
    await page.locator("#plans .drawing").waitFor();
    assert(
      (await page.locator("#plans .drawing img").getAttribute("src")).includes(
        "plan-" + [17, 18, 33][i] + "-",
      ),
    );
  }
  await click(".planGrid .cta");
  assert.equal(
    await page.locator("dialog select").evaluate((s) => s.selectedIndex),
    3,
  );
  await key("Escape");
  check("Brochure, prices, home-specific enquiry and plan links");
  const planIds = new Set();
  const source = JSON.parse(fs.readFileSync("audit/booklet.json")).sheets;
  const verified = [];

  for (const tower of await page.locator("#plans .wrap>.tabs button").all()) {
    await tower.click();
    for (const option of await page
      .locator("#plans option")
      .allTextContents()) {
      await page.locator("#plans select").selectOption({ label: option });
      for (const unit of await page.locator(".planGrid .tabs button").all()) {
        await unit.click();
        const path = await page.locator(".planGrid a").getAttribute("href");
        const n = Number(path.split("-")[1]);
        const sheet = source.find((r) => r.page === n);
        const label = (await unit.innerText()).trim();
        assert.equal((await tower.innerText()).split(/\s/)[0], sheet.tower);
        assert.equal(option, sheet.type);
        assert(sheet.sourceRasterMatch);
        if (sheet.label) assert.equal(label, sheet.label);
        else {
          const bounds = sheet.detail.match(/\d+/g);
          const expected = label.match(/\d+/g);
          assert.equal(bounds[0], expected[0]);
          assert.equal(bounds.at(-1), expected.at(-1));
        }
        assert.equal(
          await page.locator(".planGrid img").getAttribute("src"),
          path,
        );
        verified.push({
          page: n,
          tower: sheet.tower,
          selector: label,
          type: option,
          path,
          verified: true,
        });
        planIds.add(path);
      }
    }
  }
  assert.equal(planIds.size, 41);
  fs.writeFileSync(
    "audit/drawings.json",
    JSON.stringify(
      verified.sort((a, b) => a.page - b.page),
      null,
      2,
    ),
  );
  await click("#plans .drawing");
  await click('[aria-label="Zoom in"]');
  assert.equal(
    await page.locator('[aria-label$="Reset zoom"]').textContent(),
    "150%",
  );
  await key("Escape");
  check("All towers, 41 floor and unit sheets, zoom and drawing links");
  for (const tab of await page.locator("#amenities .tabs button").all())
    await tab.click();
  for (const tab of await page.locator("#gallery .tabs button").all())
    await tab.click();
  await click(".mosaic button");
  const first = await page.locator(".zoom img").getAttribute("src");
  await key("ArrowRight");
  assert.notEqual(await page.locator(".zoom img").getAttribute("src"), first);
  await key("ArrowLeft");
  await axe("viewer");
  await key("Escape");
  for (const tab of await page.locator("#updates .tabs button").all())
    await tab.click();
  await click("#updates .arrows button:last-child");
  await click("#faq summary");
  check(
    "Amenities, gallery filters, keyboard controls, construction archive and FAQ",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await click(".menu");
  await axe("navigation");
  await click('dialog a[href="#gallery"]');
  await click(".mosaic button");
  const box = await page.locator(".zoom").boundingBox();
  const cdp = await context.newCDPSession(page);
  const touch = (type, xs) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: xs.map((x, i) => ({
        x,
        y: box.y + box.height / 2,
        id: i + 1,
      })),
    });
  await touch("touchStart", [320]);
  await touch("touchMove", [70]);
  await touch("touchEnd", []);
  await page.waitForTimeout(150);
  assert.notEqual(await page.locator(".zoom img").getAttribute("src"), first);
  await touch("touchStart", [160, 240]);
  await touch("touchMove", [65, 335]);
  await touch("touchEnd", []);
  await page.waitForTimeout(150);
  assert.notEqual(
    await page.locator('[aria-label$="Reset zoom"]').textContent(),
    "100%",
  );
  await key("Escape");
  check("Mobile menu, touch swipe and two-finger zoom");
  await page.route("https://www.youtube-nocookie.com/**", (r) =>
    r.fulfill({ body: "test", contentType: "text/html" }),
  );
  await page.route("https://www.google.com/maps/**", (r) =>
    r.fulfill({ body: "test", contentType: "text/html" }),
  );
  for (const b of await page.locator(".filmStrip button").all()) {
    await b.click();
    assert.equal(
      await b.innerText(),
      await page.locator(".poster h2").innerText(),
    );
  }
  await page.locator(".filmStrip button").first().click();
  await click(".poster button");
  assert(
    (await page.locator("dialog iframe").getAttribute("src")).includes(
      "mute=1",
    ),
  );
  await key("Escape");
  await click("#location .tabs button:last-child");
  assert(
    (await page.locator("#location iframe").getAttribute("src")).includes(
      "Crown%20at",
    ),
  );
  check("Film and interactive map activation with external responses mocked");
  const inventory = JSON.parse(fs.readFileSync("asset-inventory.json"));
  for (const item of inventory)
    for (const f of [item.local, ...(item.optimized || [])].filter(Boolean))
      assert(fs.existsSync(f), f);
  check("All inventory file paths exist");
  await page.locator("#location .tabs button").first().click();
  await click("#location .drawing");
  assert(
    (await page.locator(".zoom img").getAttribute("src")).includes("plan-3-"),
  );
  await key("Escape");
  check("All seven film controls and full location sheet");

  console.log(report.errors);
  assert.equal(report.errors.length, 0);
  assert(report.accessibility.every((r) => r.issues.length === 0));
} catch (e) {
  console.error(e);
  report.failure = String(e);
  process.exitCode = 1;
} finally {
  fs.writeFileSync("research/qa.json", JSON.stringify(report, null, 2));
  await browser.close();
  await local.close();
  process.exit(process.exitCode || 0);
}
