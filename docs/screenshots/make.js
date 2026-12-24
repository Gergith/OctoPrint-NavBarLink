// Takes the README pictures from a real OctoPrint with the plugin installed.
// Each one shows the version from setup.py in its title bar.
// Run it with: npm run pictures (see docs/development.md)
const { startOctoPrint, launch, signIn, openSettings, sleep, version } = require("../../tests/octoprint");

const link = (text, icon, url, alignment, enabled = true) =>
  ({ text, icon, url, alignment, enabled, new_tab: true, reuse_tab: true });
const settings = {
  _config_version: 1,
  links: [
    link("Dashboard", "home", "http://192.168.1.20:3000", "left"),
    link("Camera", "camera", "http://192.168.1.50:8080", "center"),
    link("Spools", "database", "http://192.168.1.20:7912", "right"),
    link("Wiki", "book", "http://192.168.1.20:8090", "right"),
  ],
};

(async () => {
  const browser = await launch();
  const octoprint = await startOctoPrint(settings);
  try {
    const context = await browser.newContext({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 2, locale: "en-US" });
    const page = await context.newPage();
    await signIn(page, octoprint.url);
    await sleep(1500);

    const framed = async (name, shot, width) => {
      const frame = await context.newPage();
      await frame.setContent(`<style>
        body { margin: 0; background: transparent; }
        #all { display: inline-block; padding: 8px; }
        .w { width: ${width}px; overflow: hidden; border: 1px solid #c3cdd0; border-radius: 10px; background: #fff; }
        .t { font: 600 13px system-ui, sans-serif; color: #17262b; text-align: center; padding: 7px; background: #e3e8e9; }
        img { width: ${width}px; display: block; }
      </style><div id="all"><div class="w"><div class="t">Navbar Link ${version}</div>
      <img src="data:image/png;base64,${shot.toString("base64")}"></div></div>`);
      await frame.locator("#all").screenshot({ path: `${__dirname}/../images/${name}.png`, omitBackground: true });
      await frame.close();
    };

    await framed("navbar", await page.screenshot({ clip: { x: 110, y: 0, width: 980, height: 41 } }), 980);

    await openSettings(page);
    const icon = page.locator("#settings_plugin_navbar_link .well").nth(1).locator("input[type=text]").nth(1);
    await icon.fill("");
    await icon.click();
    await icon.pressSequentially("cam");
    await sleep(400);
    const area = await page.locator("#settings_dialog").boundingBox();
    await framed("settings", await page.screenshot({ clip: area }), Math.round(area.width));
  } finally {
    await browser.close();
    await octoprint.stop();
  }
})().catch((e) => { console.error(e); process.exit(1); });
