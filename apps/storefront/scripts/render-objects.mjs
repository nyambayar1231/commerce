// Renders the models in src/ui/weightless/models.ts to src/ui/weightless/objects/<kind>.webp.
// Run after changing a model: node apps/storefront/scripts/render-objects.mjs
// (needs the e2e package's Chromium: pnpm --filter @commerce/e2e e2e:install).
import { readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const app = path.resolve(import.meta.dirname, "..");
const root = path.resolve(app, "../..");
const { chromium } = createRequire(path.join(root, "e2e/package.json"))("@playwright/test");
const store = path.join(root, "node_modules/.pnpm");
const esbuildDir = readdirSync(store)
  .filter((name) => name.startsWith("esbuild@"))
  .sort()
  .at(-1);
if (esbuildDir === undefined) throw new Error("esbuild is not installed");
const esbuild = createRequire(path.join(store, esbuildDir, "node_modules/esbuild/package.json"))(
  "esbuild",
);

const KINDS =
  "kettle toaster pan washer vacuum lamp mug bowl fan microwave fridge cooker clock box".split(" ");
const entry = `
  import * as T from "three";
  import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
  import { buildModel } from "./src/ui/weightless/models.ts";
  import { lightScene } from "./src/ui/weightless/lighting.ts";
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setSize(640, 640);
  const scene = new T.Scene(); lightScene(r, scene);
  const cam = new T.PerspectiveCamera(24, 1, 0.1, 50); cam.position.set(0, 0, 7.4);
  window.shot = (kind) => {
    const m = buildModel(kind); m.rotation.set(0.38, -0.55, 0.16);
    const b = new T.Box3().setFromObject(m); m.position.sub(b.getCenter(new T.Vector3()));
    const s = 2.72 / Math.max(...b.getSize(new T.Vector3()).toArray().slice(0, 2));
    const g = new T.Group(); g.add(m); g.scale.setScalar(s); scene.add(g);
    r.render(scene, cam); scene.remove(g);
    const c = document.createElement("canvas"); c.width = c.height = 480;
    const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(r.domElement, 0, 0, 480, 480);
    return c.toDataURL("image/webp", 0.86);
  };`;
const built = await esbuild.build({
  stdin: { contents: entry, resolveDir: app, loader: "ts" },
  bundle: true,
  write: false,
  format: "iife",
});
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent("<body></body>");
await page.addScriptTag({ content: built.outputFiles[0].text });
for (const kind of KINDS) {
  const url = await page.evaluate((k) => window.shot(k), kind);
  const bytes = Buffer.from(url.split(",")[1], "base64");
  writeFileSync(path.join(app, `src/ui/weightless/objects/${kind}.webp`), bytes);
  console.log(kind, bytes.length);
}
await browser.close();
