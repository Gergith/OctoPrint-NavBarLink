// Starts a throwaway OctoPrint with the plugin installed, and signs in to it.
// OCTOPRINT: the octoprint program (default: the one on the PATH).
// CHROME: a Chrome to use instead of Playwright's own Chromium.
const { spawn, execFileSync } = require("child_process");
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const playwright = require("playwright");

const program = process.env.OCTOPRINT || "octoprint";
const root = path.resolve(__dirname, "..");
const version = fs.readFileSync(`${root}/setup.py`, "utf8").match(/^plugin_version = "(.+)"/m)[1];
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// OctoPrint shows a waiting page while it starts, so look for the real login page.
function showsLogin(url) {
  return new Promise((done) => {
    http.get(`${url}login/`, (r) => {
      let body = "";
      r.on("data", (part) => { body += part; });
      r.on("end", () => done(body.includes("login-user")));
      r.on("error", () => done(false));
    }).on("error", () => done(false));
  });
}

// settings: what config.yaml holds for the plugin (JSON is valid YAML)
async function startOctoPrint(settings, port = 5055) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "navbar-link-"));
  const off = ["softwareupdate", "announcements", "tracking", "pluginmanager", "backup", "achievements", "health_check"];
  fs.writeFileSync(`${base}/config.yaml`, JSON.stringify({
    server: { firstRun: false, onlineCheck: { enabled: false }, pluginBlacklist: { enabled: false } },
    plugins: { _disabled: off, navbar_link: settings },
  }));
  execFileSync(program, ["--basedir", base, "user", "add", "admin", "--password", "test-only", "--admin"], { stdio: "ignore" });
  const log = fs.openSync(`${base}/output.log`, "w");
  const args = ["serve", "--iknowwhatimdoing", "--basedir", base, "--host", "127.0.0.1", "--port", String(port)];
  const server = spawn(program, args, { stdio: ["ignore", log, log] });
  const url = `http://127.0.0.1:${port}/`;
  const stop = async () => {
    const ended = new Promise((done) => server.once("exit", done));
    if (server.exitCode === null) { server.kill("SIGKILL"); await ended; }
    fs.rmSync(base, { recursive: true, force: true });
  };
  for (let i = 0; i < 120; i++) {
    if (await showsLogin(url)) return { url, base, stop };
    await sleep(500);
  }
  console.error(fs.readFileSync(`${base}/output.log`, "utf8").slice(-3000));
  await stop();
  throw new Error("OctoPrint did not start");
}

const launch = (name = "chromium") =>
  playwright[name].launch(name === "chromium" && process.env.CHROME ? { executablePath: process.env.CHROME } : {});

async function ready(page) {
  await page.waitForSelector("#navbar_show_settings", { state: "visible", timeout: 60000 });
  await page.waitForSelector("#navbar_link_left", { state: "attached" });
  await page.waitForSelector("#page-container-loading", { state: "hidden" }).catch(() => {});
}

async function signIn(page, url) {
  await page.goto(url);
  await page.fill("#login-user", "admin");
  await page.fill("#login-password", "test-only");
  await page.press("#login-password", "Enter");
  await ready(page);
}

async function openSettings(page) {
  await page.click("#navbar_show_settings");
  await page.locator("#settings_dialog_menu a", { hasText: /^\s*Navbar Link\s*$/ }).click();
  await page.waitForSelector("#settings_plugin_navbar_link", { state: "visible" });
  await sleep(500);
}

module.exports = { startOctoPrint, launch, signIn, openSettings, ready, sleep, version };
