// Screenshots of Option E header + Reverie looks across key routes and widths.
import { chromium } from "/home/antigravity/AG-FrontEnd/node_modules/playwright-core/index.mjs";
import { resolveChromiumExecutable } from "/home/antigravity/AG-FrontEnd/scripts/browser-engine.mjs";

const base = process.env.BASE ?? "http://127.0.0.1:5179";
const out = process.env.OUT ?? "/tmp/option-e-shots";
const routes = (process.env.ROUTES ?? "/,/?view=studio,/quality,/target,/reverie,/taste,/progress,/telescope,/library").split(",");
const widths = (process.env.WIDTHS ?? "1280,1024,390").split(",").map(Number);
const executablePath = await resolveChromiumExecutable();
const browser = await chromium.launch({ executablePath, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
import { mkdirSync } from "node:fs";
mkdirSync(out, { recursive: true });
const report = [];
for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  for (const route of routes) {
    await page.goto(base + route, { waitUntil: "networkidle", timeout: 90000 });
    await page.waitForTimeout(600);
    const name = `${width}-${route.replace(/[^a-z0-9]+/gi, "_") || "home"}.png`;
    await page.screenshot({ path: `${out}/${name}`, fullPage: false });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const broken = await page.evaluate(() =>
      [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src),
    );
    report.push({ width, route, overflow, broken, errors: [...errors] });
    errors.length = 0;
  }
  if (width === widths[0]) {
    await page.goto(base + "/quality", { waitUntil: "networkidle" });
    await page.keyboard.press("Control+k");
    await page.waitForTimeout(400);
    await page.keyboard.type("colors");
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/${width}-jump-menu.png` });
    await page.keyboard.press("Enter");
    await page.waitForTimeout(1500);
    report.push({ jumpLandedOn: page.url() });
  }
  await page.close();
}
await browser.close();
console.log(JSON.stringify(report, null, 1));
