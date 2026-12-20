import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const destination = "audit/contact/";
fs.mkdirSync(destination, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const result = { layouts: [], checks: [], credit: null };
const expected =
  "Hi, I'm interested in Crown at Aquaview. Please share more details about pricing and availability.";
const verify = async (p, selector, context = "") => {
  const links = await p
    .locator(selector + " a")
    .evaluateAll((els) =>
      els.map((a) => ({ target: a.target, url: a.href, rel: a.rel })),
    );
  const [phone, whatsapp] = links;
  assert.equal(phone.url, "tel:+918444911007");
  const url = new URL(whatsapp.url);
  assert.equal(url.origin + url.pathname, "https://wa.me/918444911007");
  assert.equal(whatsapp.target, "_blank");
  assert(whatsapp.rel.includes("noopener"));
  const msg = url.searchParams.get("text");
  assert(msg.startsWith(expected));
  if (context) assert(msg.includes(context), msg);
  else assert.equal(msg, expected);
  result.checks.push({ selector, message: msg });
};
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    hasTouch: true,
  });
  p.setDefaultTimeout(25000);
  const l = (s) => p.locator(s),
    click = (s) => l(s).first().click();
  const close = () => p.keyboard.press("Escape");
  await p.goto("http://127.0.0.1:3125/");
  await p.evaluate(() => document.fonts.ready);
  assert.equal(
    await l(
      ".developerProfiles,#developers,.press,.logos,a[href='#developers']",
    ).count(),
    0,
  );
  assert(
    !/Development partners|Press releases|Collaborations|Sugam Group|Teej Group|Purti Realty|Diamond Group/i.test(
      await l("body").textContent(),
    ),
  );
  assert((await l("footer").innerText()).includes("Aarika Construction LLP"));
  assert((await l("footer").innerText()).includes("WBRERA/P/NOR/2025/002592"));
  assert.equal(await l('a[href^="tel:"]').count(), 4);
  assert.equal(await l('a[href^="https://wa.me/"]').count(), 4);
  for (const place of ["header", "footer", "floating", "form"])
    await verify(p, ".contact-" + place);
  await click(".menu");
  await verify(p, ".contact-menu");
  await close();
  const next = await p.evaluate(() => {
    const a = document.querySelector(".design"),
      b = document.querySelector("#updates");
    return [
      a.nextElementSibling === b,
      b.getBoundingClientRect().top - a.getBoundingClientRect().bottom,
    ];
  });
  assert.deepEqual(next, [true, 0]);
  result.designToUpdatesGap = next[1];
  for (const [width, height] of [
    [320, 640],
    [360, 800],
    [390, 844],
    [430, 932],
    [620, 800],
    [768, 1024],
    [801, 900],
    [960, 900],
    [1024, 768],
    [1051, 800],
    [1280, 800],
    [1300, 800],
    [1440, 900],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    await p.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );
    await p.waitForTimeout(135);
    const layout = await p.evaluate(() => {
      const foot = document.querySelector("footer"),
        rect = (el) => el.getBoundingClientRect();
      const targets = [
        ...document.querySelectorAll(
          "footer a,footer summary,footer button,.partnerLinks a,header button,header nav a,.sticky button",
        ),
      ].filter((el) => el.checkVisibility() && el.offsetWidth > 0);
      const grid = document.querySelector(".footGrid");
      const bad = targets
        .filter(
          (el) =>
            rect(el).width < 43.99 ||
            rect(el).height < 43.99 ||
            rect(el).x < 0 ||
            rect(el).right > innerWidth + 1,
        )
        .map((e) => [e.innerText, e.offsetWidth, e.offsetHeight]);
      const overlap = targets
        .filter((el) => {
          const r = rect(el);
          if (r.y < 85 || r.bottom > innerHeight) return false;
          return !el.contains(
            document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
          );
        })
        .map((e) => e.innerText);
      return {
        width: innerWidth,
        height: foot.offsetHeight,
        columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
        overflow: document.documentElement.scrollWidth - innerWidth,
        bad,
        overlap,
      };
    });
    console.log(
      width,
      layout.height,
      layout.columns,
      layout.overflow,
      layout.bad,
      layout.overlap,
    );
    result.layouts.push(layout);
    if ([320, 390, 768, 1024, 1440, 1920].includes(width)) {
      await p.screenshot({
        path: destination + "page-end-" + width + ".jpg",
        quality: 93,
      });
      if (layout.height + 100 > height) {
        await p.setViewportSize({ width, height: layout.height + 120 });
        await p.evaluate(() =>
          window.scrollTo(0, document.documentElement.scrollHeight),
        );
        await p.waitForTimeout(100);
      }
      await l("footer").screenshot({
        path: destination + "footer-" + width + ".png",
      });
    }
  }
  for (const summary of await l("footer summary").all()) {
    await summary.click();
    assert(await summary.evaluate((s) => s.parentElement.open));
    await summary.click();
  }
  const credit = l('footer a[href="https://dishanwebwing.com/"]');
  assert.equal(await credit.getAttribute("target"), "_blank");
  assert.equal((await credit.innerText()).trim(), "Dishan Webwing");
  const [tab] = await Promise.all([p.waitForEvent("popup"), credit.click()]);
  await tab.waitForLoadState("domcontentloaded", { timeout: 22000 });
  result.credit = { url: tab.url(), title: await tab.title() };
  assert.equal(tab.url(), "https://dishanwebwing.com/");
  await tab.close();
  await p.setViewportSize({ width: 1440, height: 900 });
  for (const s of [
    ".footVisit button",
    ".headerBtn",
    ".heroBase .cta",
    ".heroFoot button:last-child",
    ".overview button",
  ]) {
    await click(s);
    await verify(p, "dialog .contact-form");
    if (s.includes("footVisit"))
      assert.match(await l("dialog h2").innerText(), /site visit/i);
    await close();
  }
  for (const [i, config] of [
    "T2 · 3 BHK · 2 toilets",
    "T2 · 3 BHK · 3 toilets",
    "T4 · 4 BHK · 3 or 4 toilets",
  ].entries()) {
    await l("#residences .tabs button").nth(i).click();
    await verify(p, "#contact .contact-form", config);
    await verify(p, ".contact-floating", config);
    for (const s of [
      ".resData .cta",
      ".resData .actions:last-child button:first-child",
      ".resData .actions:last-child button:last-child",
    ]) {
      await click(s);
      await verify(p, "dialog .contact-form", config);
      await close();
    }
    await click(".resData .actions .textLink");
    await click(".planGrid .cta");
    await verify(p, "dialog .contact-form", config);
    assert(result.checks.at(-1).message.includes("Requested plan"));
    await close();
  }
  await click(".footVisit button");
  await verify(p, "dialog .contact-form", "T4");
  await l("dialog select").selectOption({ index: 1 });
  await verify(p, "dialog .contact-form", "T2");
  await p.screenshot({ path: destination + "visit-dialog.jpg", quality: 93 });
  await close();
  await p.setViewportSize({ width: 390, height: 844 });
  await l("#residences").evaluate((el) => el.scrollIntoView());
  await click(".sticky button");
  await verify(p, "dialog .contact-form", "T4");
  await close();
  assert(
    result.layouts.every(
      (x) => x.overflow === 0 && x.bad.length === 0 && !x.overlap.length,
    ),
  );
  console.log(result.checks.length, "contact pairs passed", result.credit);
} finally {
  fs.writeFileSync(
    destination + "verification.json",
    JSON.stringify(result, null, 2),
  );
  await browser.close();
}
