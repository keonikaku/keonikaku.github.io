# keonikaku.github.io

Source for https://keonikaku.github.io/. Plain HTML with no build step; GitHub Pages publishes `main`.

## Pull request checks

Every pull request into `main` or `sprint-1` runs three checks (`.github/workflows/pr-checks.yml`).

| Check | What it does | Fails when |
| --- | --- | --- |
| HTML check | Validates every `.html` file against the HTML standard (`html-validate`, `standard` preset). | A page has an HTML error, such as an unclosed or wrongly nested element. |
| Link check | Follows every link to `keonikaku.github.io`. Links into this repo are checked against the files in the pull request, including `#section` anchors. Links into the project sites listed in `checks/links.mjs` are requested from the live site. | A linked page or anchor does not exist. |
| Width check | Opens every `.html` file in a 360px-wide headless Chromium window, with requests to other hosts blocked (so fallback fonts are used). | A page scrolls sideways. |

Links to other hosts are not checked.

To run the checks locally (Node 22 or later):

```bash
npm ci
npx playwright install chromium
npm run check:html && npm run check:links && npm run check:width
```
