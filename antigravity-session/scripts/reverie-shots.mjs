// Fresh page per route; retries once if a renderer crashes.
import { chromium } from "/home/antigravity/AG-FrontEnd/node_modules/playwright-core/index.mjs";
import { resolveChromiumExecutable } from "/home/antigravity/AG-FrontEnd/scripts/browser-engine.mjs";
import { mkdirSync } from "node:fs";
const base = "http://127.0.0.1:5179";
const out = process.env.OUT ?? "/tmp/rv-shots";
const routes = (process.env.ROUTES ?? "/reverie").split(",");
const widths = (process.env.WIDTHS ?? "1280,390").split(",").map(Number);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: await resolveChromiumExecutable(), args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const report = [];
async function visit(width, route, attempt = 1) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  try {
    await page.goto(base + route, { waitUntil: "load", timeout: 90000 });
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(500);
    const name = `${width}-${route.replace(/[^a-z0-9]+/gi, "_") || "home"}`;
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: route === "/reverie" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const looks = await page.evaluate(() => [...document.querySelectorAll("img[data-reverie-look]")].map((i) => ({ look: i.dataset.reverieLook, ok: i.complete && i.naturalWidth > 0, w: i.getBoundingClientRect().width | 0, h: i.getBoundingClientRect().height | 0 })));
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
    report.push({ width, route, overflow, broken, errors, looks: looks.map((l) => `${l.look}${l.ok ? "" : "!BROKEN"}`).join(" ") });
  } catch (e) {
    if (attempt < 2) { await page.close().catch(() => {}); return visit(width, route, attempt + 1); }
    report.push({ width, route, crash: String(e).slice(0, 120) });
  }
  await page.close().catch(() => {});
}
for (const width of widths) for (const route of routes) await visit(width, route);
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(base + "/quality", { waitUntil: "load" });
await page.waitForTimeout(1500);
await page.keyboard.press("Control+k");
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/1280-jump-menu.png` });
report.push({ jumpFace: await page.evaluate(() => !!document.querySelector('[role=dialog] img[data-reverie-look="face"]')) });
await browser.close();
console.log(JSON.stringify(report, null, 1));
