import { existsSync } from "node:fs";
import { chromium, firefox } from "playwright-core";

export const browserName = process.env.FOCUS_BROWSER || "chromium";

/**
 * Flags for every headless Chromium launch in this repo. In the cloud VM the
 * renderer crashed ("Page crashed") on about 2 of 5 studio loads with no
 * flags, and still on about 1 of 5 loads after earlier flows with only
 * --disable-gpu. Adding --disable-software-rasterizer measured 0 of 25, even
 * under CPU contention. Layout, screenshots and measurements are unchanged.
 */
export const CHROMIUM_ARGS = [
  "--no-sandbox",
  "--disable-gpu",
  "--disable-software-rasterizer",
  "--disable-dev-shm-usage",
];

export function resolveChromiumExecutable(explicit) {
  if (explicit) return explicit;
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  for (const candidate of [
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
  ]) {
    if (existsSync(candidate)) return candidate;
  }
  return "/usr/bin/chromium";
}

export function launchTestBrowser() {
  if (browserName === "firefox") return firefox.launch({ headless: true });
  if (browserName !== "chromium") throw new Error("FOCUS_BROWSER must be chromium or firefox.");
  return chromium.launch({
    executablePath: resolveChromiumExecutable(),
    headless: true,
    args: CHROMIUM_ARGS,
  });
}
