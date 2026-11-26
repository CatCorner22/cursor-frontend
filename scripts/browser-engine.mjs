import { existsSync } from "node:fs";
import { chromium, firefox } from "playwright-core";

export const browserName = process.env.FOCUS_BROWSER || "chromium";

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
    args: ["--no-sandbox"],
  });
}
