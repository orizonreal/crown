import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
import { serve, received } from "./serve.mjs";
const local = await serve(),
  b = await chromium.launch({ channel: "chrome" });
const output = [];
try {
  for (const width of [390, 1440]) {
    const mobile = width === 390;
    const p = await b.newPage({
      viewport: { width, height: mobile ? 844 : 900 },
      reducedMotion: "reduce",
      hasTouch: mobile,
      isMobile: mobile,
    });
    p.setDefaultTimeout(4500);
    const l = (s) => p.locator(s),
      click = (s) => l(s).first().click(),
      close = () => click("dialog .close");
    const r = {
      width,
      links: [],
      forms: [],
      scenes: [],
      small: [],
      gallery: 0,
      updates: 0,
      details: [],
      errors: [],
    };
    output.push(r);
    p.on("pageerror", (e) => r.errors.push(e.message));
    await p.addInitScript({
      content:
        fs.readFileSync(
          "node_modules/web-vitals/dist/web-vitals.iife.js",
          "utf8",
        ) +
        ';window.vitals={};for(const k of ["LCP","CLS","INP"])webVitals["on"+k](m=>window.vitals[k]=m.value,{reportAllChanges:true})',
    });
    await p.route("https://www.youtube-nocookie.com/**", (route) =>
      route.fulfill({ body: "test", contentType: "text/html" }),
    );
    await p.goto(local.base + "/?utm_source=journey");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1400);
    const targets = async (sel) => {
      const errors = await l(sel).evaluateAll((els) =>
        els.flatMap((el) =>
          [
            ...el.querySelectorAll(
              "button,a,summary,select,input:not([type=checkbox]),label.consent",
            ),
          ]
            .filter((e) => {
              const rect = e.getBoundingClientRect();
              return (
                e.checkVisibility() &&
                rect.width &&
                rect.height &&
                (rect.width < 43.99 || rect.height < 43.99)
              );
            })
            .map((e) => [
              e.innerText || e.ariaLabel || e.name,
              e.offsetWidth,
              e.offsetHeight,
            ]),
        ),
      );
      r.small.push(...errors);
    };
    const nav = async (el) => {
      const hash = await el.getAttribute("href");
      await el.click();
      await p.waitForTimeout(85);
      const pos = await p.evaluate(
        (hash) => ({
          top: document.querySelector(hash).getBoundingClientRect().top,
          head: document.querySelector("header").offsetHeight,
          active: document.querySelector("header nav [aria-current]")?.hash,
        }),
        hash,
      );
      r.links.push({ hash, ...pos });
      assert.equal(new URL(p.url()).hash, hash);
      if (hash !== "#home") {
        assert(
          pos.top >= pos.head - 1 && pos.top < pos.head + 8,
          JSON.stringify(pos),
        );
        if (!["#films", "#updates", "#faq"].includes(hash))
          assert.equal(pos.active, hash);
      }
    };
    await click(".heroFoot button");
    await l(".videoDialog iframe").waitFor();
    await close();
    await nav(l(".heroFoot a"));
    if (mobile) {
      await click(".menu");
      await targets("dialog");
      const n = await l("dialog nav a").count();
      for (let i = 0; i < n; i++) {
        if (i) await click(".menu");
        await nav(l("dialog nav a").nth(i));
      }
    } else for (const el of await l("header nav a").all()) await nav(el);
    for (const el of await l('footer nav a,footer .end a[href^="#"]').all())
      await nav(el);
    console.log(width, "navigation", r.links.length);
    for (const el of await l("summary").all()) {
      const isOpen = () => el.evaluate((v) => v.parentElement.open);
      const before = await isOpen();
      await el.click();
      assert.notEqual(await isOpen(), before);
      r.details.push(await el.innerText());
      await targets("details[open]");
      await el.click();
    }
    assert.equal(
      await l("#developers,.developerProfiles,.logos,.press").count(),
      0,
    );
    for (const el of await l("#residences .tabs button").all()) {
      await el.click();
      await click(".photoBar button");
      await click(".photoBar button");
      for (const c of await l(
        ".resData button:not(.actions:first-of-type .textLink)",
      ).all()) {
        if (/floor plan/i.test(await c.innerText())) continue;
        await c.click();
        await l("dialog form").waitFor();
        await close();
      }
    }
    const send = async (sel) => {
      if (sel) await click(sel);
      const root = sel ? "dialog" : "#contact",
        form = l(root + " form");
      await form.waitFor();
      await targets(root);
      const at = received.length;
      if (!sel || sel === ".headerBtn")
        assert.equal(
          await form.locator("select").evaluate((s) => s.selectedIndex),
          3,
        );
      await form.locator("[name=fullName]").fill("Synthetic Test");
      await form.locator("[name=mobile]").fill(String(at).padStart(10, "0"));
      await form.locator("[name=email]").fill("qa@example.invalid");
      await form.locator("[name=consent]").check();
      await form.locator("button.cta").click();
      await l(root + " [role=status]").waitFor();
      assert.equal(received.length, at + 1);
      const { intent, configuration, plan, campaign } = received[at];
      r.forms.push({ intent, configuration, plan });
      assert.equal(campaign.utm_source, "journey");
      if (sel) await close();
    };
    for (const s of [
      ".headerBtn",
      ".heroBase .cta",
      "#overview button",
      ".resData .actions:last-child button",
      ".planGrid .cta",
      null,
    ])
      await send(s);
    assert.equal(new Set(r.forms.map((x) => x.intent)).size, 5);
    if (mobile)
      for (const btn of await l(".sticky button").all()) {
        await btn.click();
        await l("dialog form").waitFor();
        await close();
      }
    console.log(width, "forms", r.forms.length);
    for (const t of await l(".clubHead .tabs button").all()) {
      await t.click();
      const n = Number(
        (await l(".clubGrid .arrows span").innerText()).split("/")[1],
      );
      for (let i = 0; i < n; i++) {
        r.scenes.push(await l(".clubGrid h3").innerText());
        await click(".clubGrid .arrows button:last-child");
      }
      await click(".clubGrid .arrows button");
      await click(".clubStage");
      await close();
    }
    assert.equal(new Set(r.scenes).size, 20);
    if (mobile) {
      await l(".clubStage").evaluate((el) =>
        el.scrollIntoView({ block: "center" }),
      );
      const box = await l(".clubStage").boundingBox(),
        cdp = await p.context().newCDPSession(p),
        title = await l(".clubGrid h3").innerText();
      for (const [type, x] of [
        ["touchStart", 265],
        ["touchMove", 70],
        ["touchEnd", 0],
      ])
        await cdp.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: x ? [{ x, y: box.y + box.height / 2 }] : [],
        });
      await p.waitForTimeout(160);
      assert.notEqual(await l(".clubGrid h3").innerText(), title);
      assert.equal(await l("dialog").count(), 0);
    }
    await click("#plans .drawing");
    await targets("dialog");
    for (const label of [
      "Zoom in",
      "Zoom out",
      "Zoom in",
      "Fit to screen",
      "Zoom in",
      "150% · Reset zoom",
    ])
      await click('dialog [aria-label="' + label + '"]');
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      click("dialog a[download]"),
    ]);
    assert.equal(await file.failure(), null);
    r.file = file.suggestedFilename();
    await close();
    for (const t of await l("#gallery .tabs button").all()) {
      await t.click();
      for (const el of await l(".galleryEnd button").all()) await el.click();
      for (const el of await l(".mosaic button").all()) {
        await el.click();
        await l("dialog .zoom img").evaluate((i) => i.decode());
        assert.equal(
          (await l("dialog .viewerBar span").innerText()).toLowerCase(),
          (await el.innerText()).toLowerCase(),
        );
        await close();
        r.gallery++;
      }
    }
    for (const t of await l("#updates .tabs button").all()) {
      await t.click();
      for (const el of await l("#updates .thumbs button").all()) {
        await el.click();
        assert.equal(await el.getAttribute("aria-pressed"), "true");
        r.updates++;
      }
      for (const el of await l("#updates .arrows button").all())
        await el.click();
      await click("#updates .drawing");
      await click("dialog .arrows button");
      await click("dialog .arrows button:last-child");
      await close();
    }
    await p.waitForTimeout(400);
    r.lab = await p.evaluate(() => window.vitals);
    console.log(
      width,
      r.lab,
      r.gallery,
      r.updates,
      r.small.slice(0, 5),
      r.errors,
    );
    assert.equal(r.errors.length, 0);
    assert.deepEqual(r.small, []);
    await p.close();
  }
} catch (e) {
  console.error(e);
  process.exitCode = 1;
} finally {
  fs.writeFileSync("audit/journey.json", JSON.stringify(output, null, 2));
  await b.close();
  await local.close();
  process.exit(process.exitCode || 0);
}
