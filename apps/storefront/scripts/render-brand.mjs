// Makes every fixed brand picture from src/ui/brand/logo.json, so none is ever redrawn by hand.
// Run after changing the logo or the brand colours: node apps/storefront/scripts/render-brand.mjs
// (needs the e2e package's Chromium: pnpm --filter @commerce/e2e e2e:install).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const app = path.resolve(import.meta.dirname, "..");
const root = path.resolve(app, "../..");
const { chromium } = createRequire(path.join(root, "e2e/package.json"))("@playwright/test");
const read = (file) => readFileSync(path.join(app, file));
const { shopName: NAME, width, letters, chair } = JSON.parse(read("src/ui/brand/logo.json"));
const copy = JSON.parse(read("messages/mn.json")).home;

// The same values as src/styles/brand.css, in hex for files that leave the site.
const VIOLET = "#6c47f5";
const PINK = "#ff4bc1";
const INK = "#191919";

const h = (color) =>
  `<ellipse cx="33" cy="-1" rx="29" ry="5" fill="${PINK}"/><path fill="${color}" transform="translate(0 -16) rotate(-9 33 -30)" d="${chair}"/>`;
const wordmark = (color) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-9 -105 ${width + 10} 111"><title>${NAME}</title>${h(color)}<path fill="${color}" d="${letters}"/></svg>`;
const icon = (radius) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><title>${NAME}</title><rect width="160" height="160" rx="${radius}" fill="${VIOLET}"/><g transform="translate(47 131)">${h("#fff")}</g></svg>`;

const browser = await chromium.launch();
async function png(html, w, height, transparent = false) {
  const page = await browser.newPage({ viewport: { width: w, height } });
  await page.setContent(
    `<style>body{margin:0}svg{display:block}body>svg{width:100vw}</style>${html}`,
  );
  await page.evaluate(() => document.fonts.ready);
  const bytes = await page.screenshot({ omitBackground: transparent });
  await page.close();
  return bytes;
}
const save = (file, bytes) => {
  mkdirSync(path.dirname(path.join(app, file)), { recursive: true });
  writeFileSync(path.join(app, file), bytes);
  console.log(file, bytes.length);
};

// Browser and phone icons.
save("src/app/icon.svg", Buffer.from(icon(36)));
save("src/app/apple-icon.png", await png(icon(0), 180, 180));
const small = await png(icon(36), 48, 48, true);
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(48, 6);
header.writeUInt8(48, 7);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(small.length, 14);
header.writeUInt32LE(22, 18);
save("src/app/favicon.ico", Buffer.concat([header, small]));

// The logo for use outside the site (Facebook, invoices, stickers).
for (const [name, color] of [
  ["violet", VIOLET],
  ["white", "#ffffff"],
  ["ink", INK],
]) {
  save(`brand/hantesi-${name}.svg`, Buffer.from(wordmark(color)));
  save(`brand/hantesi-${name}.png`, await png(wordmark(color), 1760, 444, true));
}
save("brand/hantesi-icon.svg", Buffer.from(icon(36)));
save("brand/hantesi-profile.png", await png(icon(0), 1024, 1024));

// The picture shown when a link to the shop is shared.
const data = (file, type) => `data:${type};base64,${read(file).toString("base64")}`;
const object = (kind, style) =>
  `<img style="position:absolute;${style}" src="${data(`src/ui/weightless/objects/${kind}.webp`, "image/webp")}">`;
const share = `<style>
@font-face{font-family:D;src:url(${data("src/styles/fonts/roboto-flex-display.woff2", "font/woff2")});font-stretch:75% 151%;font-weight:900}
main{position:relative;width:1200px;height:630px;background:${VIOLET};overflow:hidden;color:#fff;font:900 60px/1.08 D;font-stretch:110%}
</style><main><div style="position:absolute;left:72px;top:84px;width:560px">${wordmark("#fff")}</div>
<div style="position:absolute;left:76px;bottom:80px">${copy.heroLine1}<br>${copy.heroLine2}</div>
${object("washer", "width:400px;right:40px;top:200px;transform:rotate(6deg)")}${object("toaster", "width:210px;right:330px;top:24px;transform:rotate(-8deg)")}${object("mug", "width:130px;right:480px;top:262px;transform:rotate(-6deg)")}</main>`;
save("src/app/opengraph-image.png", await png(share, 1200, 630));
await browser.close();
