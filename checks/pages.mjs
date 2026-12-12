// Every .html file in the repo, as paths relative to the repo root.
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, relative } from "node:path";

export const root = fileURLToPath(new URL("..", import.meta.url));

export const pages = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith(".html"))
  .map((e) => relative(root, join(e.parentPath, e.name)))
  // Skip node_modules, dot folders and the git-ignored private docs/ folder.
  .filter((p) => !/(^|\/)(node_modules|\.[^/]+)(\/|$)/.test(p) && !p.startsWith("docs/"))
  .sort();
