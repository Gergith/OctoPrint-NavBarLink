// Uses the plugin in a real OctoPrint and a real browser, the way a person would.
// node tests/browser.js [chromium|firefox|webkit]
const assert = require("assert");
const fs = require("fs");
const http = require("http");
const { startOctoPrint, launch, signIn, openSettings, ready, sleep } = require("./octoprint");

const browserName = process.argv[2] || "chromium";
const steps = [];
const step = (name, run) => steps.push([name, run]);
let page, context, octoprint, site, errors = [];

const text = async (selector) => (await page.locator(selector).innerText()).replace(/\s+/g, " ").trim();
const cards = () => page.locator("#settings_plugin_navbar_link .well");
const field = (card, n) => cards().nth(card).locator("input[type=text]").nth(n); // 0 text, 1 icon, 2 URL
const box = (card, label) => cards().nth(card).getByLabel(label, { exact: true });
const names = () => cards().evaluateAll((all) => all.map((c) => c.querySelector("input[type=text]").value));
const fill = async (card, value, url, alignment) => {
  await field(card, 0).fill(value);
  await field(card, 2).fill(url);
  await cards().nth(card).locator("select").selectOption(alignment);
};
const save = async () => {
  await page.locator("#settings_dialog .modal-footer button", { hasText: "Save" }).filter({ visible: true }).click();
  await page.waitForSelector("#settings_dialog", { state: "hidden" });
  await sleep(500);
};

step("Converts the single link of versions 0.1 and 0.2", async () => {
  assert.equal(await text("#navbar_link_left"), "Old link");
  assert.equal(await page.getAttribute("#navbar_link_left a", "target"), "_self");
});

step("Adds links and aligns them left, center and right", async () => {
  await openSettings(page);
  for (let i = 0; i < 3; i++) await page.click("#settings_plugin_navbar_link button:has-text('Add link')");
  await fill(0, "Home", `${site}/home`, "left");
  await fill(1, "Camera", `${site}/camera`, "center");
  await fill(2, "Docs", `${site}/docs`, "right");
  await fill(3, "Wiki", `${site}/wiki`, "right");
  await save();
  assert.equal(await text("#navbar_link_left"), "Home");
  assert.equal(await text("#navbar_link_center"), "Camera");
  assert.equal(await text("#navbar_plugin_navbar_link"), "Docs Wiki");
  const middle = await page.evaluate(() => {
    const mid = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return b.left + b.width / 2; };
    return Math.abs(mid("#navbar_link_center") - mid("#navbar .nav-collapse"));
  });
  assert(middle < 2, `the center link is ${middle}px off`);
});

step("Shows links on the right side by side", async () => {
  const [a, b] = await page.locator("#navbar_plugin_navbar_link li").evaluateAll((all) =>
    all.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top }; }));
  assert.equal(a.y, b.y);
  assert(b.x > a.x);
});

step("Finds icons by typing, and picks one by keyboard or mouse", async () => {
  await openSettings(page);
  await field(1, 1).click();
  await field(1, 1).pressSequentially("camera");
  assert.equal(await cards().nth(1).locator("ul.dropdown-menu li").first().innerText().then((t) => t.trim()), "camera");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  assert.equal(await field(1, 1).inputValue(), "camera");
  await field(2, 1).click();
  await field(2, 1).pressSequentially("github");
  await cards().nth(2).locator("ul.dropdown-menu li a").first().click();
  assert.equal(await field(2, 1).inputValue(), "fab fa-github");
});

step("Esc closes the icon list and leaves the settings open", async () => {
  await field(0, 1).click();
  await field(0, 1).pressSequentially("home");
  await page.keyboard.press("Escape");
  await sleep(700);
  assert.equal(await cards().nth(0).locator("ul.dropdown-menu").isVisible(), false);
  assert.equal(await page.isVisible("#settings_dialog"), true);
  await save();
  assert.equal(await page.locator("#navbar i.navbar-link-icon").count(), 3);
});

step("Reorders, disables and removes links", async () => {
  await openSettings(page);
  await cards().nth(3).getByTitle("Move up").click();
  assert.deepEqual(await names(), ["Home", "Camera", "Wiki", "Docs"]);
  await save();
  assert.equal(await text("#navbar_plugin_navbar_link"), "Wiki Docs");
  await openSettings(page);
  await box(2, "Enabled").uncheck();
  await cards().nth(1).getByTitle("Remove").click();
  await save();
  assert.equal(await text("#navbar_plugin_navbar_link"), "Docs");
  assert.equal(await page.isVisible("#navbar_link_center"), false);
});

step("Keeps saved links after a reload, and drops unsaved changes", async () => {
  await openSettings(page);
  await field(0, 0).fill("Not saved");
  await field(0, 0).blur();
  await page.reload();
  await ready(page);
  assert.equal(await text("#navbar_link_left"), "Home");
  await openSettings(page);
  assert.deepEqual(await names(), ["Home", "Wiki", "Docs"]);
  assert.equal(await box(1, "Enabled").isChecked(), false);
});

step("Exports the list and imports it again", async () => {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.click("#settings_plugin_navbar_link button:has-text('Export')"),
  ]);
  assert.match(download.suggestedFilename(), /^navbar-links-\d{4}-\d\d-\d\d\.json$/);
  const file = await download.path();
  const exported = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.deepEqual(exported.links.map((l) => [l.text, l.enabled]), [["Home", true], ["Wiki", false], ["Docs", true]]);
  const copy = `${octoprint.base}/export.json`;
  fs.copyFileSync(file, copy);
  await page.getByLabel("Replace current list on import").check();
  await page.setInputFiles("#navbar_link_import_file", copy);
  await sleep(500);
  assert.deepEqual(await names(), ["Home", "Wiki", "Docs"]);
  await page.getByLabel("Replace current list on import").uncheck();
});

step("Clears unsafe addresses in an imported file", async () => {
  const file = `${octoprint.base}/unsafe.json`;
  fs.writeFileSync(file, JSON.stringify({ links: [{ text: "Unsafe", url: "javascript:alert(1)" }] }));
  await page.setInputFiles("#navbar_link_import_file", file);
  await sleep(500);
  assert.deepEqual(await names(), ["Home", "Wiki", "Docs", "Unsafe"]);
  assert.equal(await field(3, 2).inputValue(), "");
  await cards().nth(3).getByTitle("Remove").click();
});

step("Opens a link in the same tab, or in a new one", async () => {
  await box(0, "New tab").uncheck();
  await box(2, "New tab").check();
  await box(2, "Reuse tab").uncheck();
  await save();
  const link = page.locator("#navbar_plugin_navbar_link a");
  for (let i = 0; i < 2; i++) {
    const [tab] = await Promise.all([context.waitForEvent("page"), link.click()]);
    await tab.waitForURL(`${site}/docs`);
  }
  assert.equal(context.pages().length, 3); // OctoPrint and two tabs
  for (const tab of context.pages()) if (tab !== page) await tab.close();
  await page.click("#navbar_link_left a");
  await page.waitForURL(`${site}/home`);
  await page.goto(octoprint.url);
  await ready(page);
});

step("Reuse tab goes back to the open tab without reloading it", async () => {
  await openSettings(page);
  await box(2, "Reuse tab").check();
  await save();
  const link = page.locator("#navbar_plugin_navbar_link a");
  const [tab] = await Promise.all([context.waitForEvent("page"), link.click()]);
  await tab.waitForURL(`${site}/docs`);
  await tab.evaluate(() => { window.stillHere = true; });
  await link.click();
  await sleep(1000);
  assert.equal(context.pages().length, 2);
  assert.equal(await tab.evaluate(() => window.stillHere), true);
  // The tab is found by its name, so it also works after OctoPrint reloads.
  await page.reload();
  await ready(page);
  await link.click();
  await sleep(1000);
  assert.equal(context.pages().length, 2);
  await tab.close();
});

step("Leaves no errors in the browser console", async () => assert.deepEqual(errors, []));

(async () => {
  const pages = http.createServer((_, r) => r.setHeader("Content-Type", "text/html").end("<h1>A page</h1>"));
  await new Promise((done) => pages.listen(0, "127.0.0.1", done));
  site = `http://127.0.0.1:${pages.address().port}`;
  const browser = await launch(browserName); // first, so that a missing browser leaves no OctoPrint running
  octoprint = await startOctoPrint({ url: `${site}/old`, text: "Old link", new_tab: false, alignment: "left" });
  let failed = false;
  try {
    context = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
    page = await context.newPage();
    page.setDefaultTimeout(30000);
    page.on("pageerror", (e) => errors.push(e.message));
    // Only the first line: the rest is a stack trace. ErrorTrackingViewModel is OctoPrint's
    // own, and complains because this test turns its software update plugin off.
    page.on("console", (m) => {
      const line = m.text().split("\n")[0];
      if (m.type() === "error" && /bind|navbar_?link/i.test(line) && !/ErrorTrackingViewModel/.test(line)) errors.push(line);
    });
    await signIn(page, octoprint.url);
    console.log(`${browserName} ${browser.version()}`);
    for (const [name, run] of steps) {
      try { await run(); console.log(`ok      ${name}`); }
      catch (e) { failed = true; console.log(`FAILED  ${name}\n${e.stack}`); break; }
    }
  } finally {
    await browser.close();
    await octoprint.stop();
    pages.close();
  }
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
