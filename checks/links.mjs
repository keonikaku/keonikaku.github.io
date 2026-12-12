// Fails if a link to a page on keonikaku.github.io does not resolve.
// Links into this repo are checked against the files in the pull request.
// Links into the project sites below are requested from the live site.
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { pages, root } from "./pages.mjs";

const SITE = "https://keonikaku.github.io";
// Served by other repos. Add a new project site here when a page links to it.
const PROJECT_SITES = ["release-gate-api", "release-pipeline", "automation", "sql-data-validation"];

const strip = (html) => html.replace(/<!--[\s\S]*?-->|(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/gi, "$1");
const attr = (html, names) =>
  [...html.matchAll(new RegExp(`\\s(?:${names})\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+))`, "gi"))]
    .map((m) => (m[1] ?? m[2] ?? m[3]).replaceAll("&amp;", "&"));

function localFile(pathname) {
  let file = join(root, decodeURIComponent(pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  return existsSync(file) ? file : null;
}

async function live(url) {
  let result;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(15000) });
      if (res.ok) return null;
      result = `HTTP ${res.status}`;
      if (res.status === 404) break;
    } catch (err) {
      result = err.message;
    }
    await new Promise((r) => setTimeout(r, attempt * 2000));
  }
  return result;
}

const failures = [];
let checked = 0;

for (const page of pages) {
  const base = `${SITE}/${page.replace(/(^|\/)index\.html$/, "$1")}`;
  for (const link of attr(strip(readFileSync(join(root, page), "utf8")), "href|src")) {
    const url = new URL(link, base);
    if (url.origin !== SITE) continue;
    checked++;
    if (PROJECT_SITES.includes(url.pathname.split("/")[1])) {
      const problem = await live(url);
      if (problem) failures.push(`${page}: ${link} (live site: ${problem})`);
      continue;
    }
    const file = localFile(url.pathname);
    if (!file) failures.push(`${page}: ${link} (no such file in this repo)`);
    else if (url.hash.length > 1 && file.endsWith(".html")) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (!attr(strip(readFileSync(file, "utf8")), "id|name").includes(id))
        failures.push(`${page}: ${link} (no element with id "${id}")`);
    }
  }
}

console.log(`Checked ${checked} site links on ${pages.length} page(s).`);
if (failures.length) {
  console.error(failures.map((f) => `FAIL ${f}`).join("\n"));
  process.exit(1);
}
