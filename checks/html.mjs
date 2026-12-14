// Runs html-validate over every page, after stripping Jekyll front matter
// (the leading "---\n...\n---" block GitHub Pages consumes before Jekyll
// serves the file; html-validate otherwise chokes on it as a parser error).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { HtmlValidate, formatterFactory } from "html-validate";
import { pages, root } from "./pages.mjs";

const stripFrontMatter = (html) => html.replace(/^---\r?\n(?:[\s\S]*?\r?\n)?---\r?\n/, "");

// validateString does not search the filesystem for .htmlvalidate.json, so the
// project's config is passed explicitly, matching that file.
const htmlvalidate = new HtmlValidate({ extends: ["html-validate:standard"] });
const results = [];
for (const page of pages) {
  const source = stripFrontMatter(readFileSync(join(root, page), "utf8"));
  const report = await htmlvalidate.validateString(source, page);
  results.push(...report.results);
}

const errorCount = results.reduce((n, r) => n + r.errorCount, 0);
const warningCount = results.reduce((n, r) => n + r.warningCount, 0);
const format = formatterFactory("codeframe");
const output = format(results);
if (output) console.log(output);
console.log(`Checked ${pages.length} page(s): ${errorCount} error(s), ${warningCount} warning(s).`);
process.exit(errorCount > 0 ? 1 : 0);
