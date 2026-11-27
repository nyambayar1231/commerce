// Screenshots of pages at a phone and a desktop width, for design review (see shots.sh).
// Uses the Playwright that @commerce/e2e already installs; no new dependency.

import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const [, , e2eDir, outDir, full, ...urls] = process.argv;
const { chromium } = createRequire(join(e2eDir, "package.json"))("@playwright/test");

const widths = [
  ["390", { width: 390, height: 844 }],
  ["1440", { width: 1440, height: 900 }],
];

const slug = (url) => {
  const u = new URL(url);
  const path = `${u.hostname}${u.pathname}`.replace(/\/+$/, "");
  return (
    path
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "page"
  );
};

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
let failed = 0;
for (const url of urls) {
  for (const [label, viewport] of widths) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1, locale: "mn-MN" });
    const file = join(outDir, `${slug(url)}-${label}.jpg`);
    try {
      await page.goto(url, { waitUntil: "load", timeout: 30_000 });
      await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
      await page.screenshot({ path: file, fullPage: full === "1", type: "jpeg", quality: 70 });
      console.log(file);
    } catch (error) {
      failed += 1;
      console.error(`failed: ${url} at ${label}px: ${error.message.split("\n")[0]}`);
    } finally {
      await page.close();
    }
  }
}
await browser.close();
process.exit(failed ? 1 : 0);
