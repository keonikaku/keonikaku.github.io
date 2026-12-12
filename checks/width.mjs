// Fails if any page scrolls sideways in a 360px-wide window.
// Requests to other hosts (fonts, badges) are blocked so the result does not depend on them.
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { chromium } from "playwright";
import { pages, root } from "./pages.mjs";

const WIDTH = 360;
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: WIDTH, height: 800 } });
await context.route(/^https?:/, (route) => route.abort());

let failed = false;
for (const file of pages) {
  const page = await context.newPage();
  await page.goto(pathToFileURL(join(root, file)).href, { waitUntil: "load" });
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  const ok = width <= WIDTH;
  failed ||= !ok;
  console.log(`${ok ? "PASS" : "FAIL"} ${file}: ${width}px wide`);
  await page.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
