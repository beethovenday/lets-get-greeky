# Product Handbook v0.1

## Publishing Decision

GitHub Pages publishes the root of `main`. The handbook uses ordinary static files under `standards/`, so merging the reviewed branch can publish it at [the handbook URL](https://beethovenday.github.io/lets-get-greeky/standards/) through the existing Pages process. It needs no routing rewrite, publishing source switch, or permissions change. The student-facing pages and routes are independent of the handbook. There is no navigation link from either practice app.

An Actions-based Pages artifact could generate the handbook automatically and give tighter control over which existing repository files reach Pages. It would require a source switch, deployment permissions, a workflow, and verification of the combined application and handbook artifact. The checked-in static output is the simpler option for v0.1. The tradeoff is that documentation contributors regenerate and verify it in the same pull request as source changes.

## Content and Synchronization

The original approved v1.0 requirements contain **188 distinct standards**, including **18 accessibility standards** (A11Y-01 through A11Y-18). The earlier count of 170 omitted that category from the count. Version 1.1 adds nine approved standards, bringing the canonical Markdown and generated handbook to 197 IDs. The handbook retains the original 188 requirements.

Run these commands at the repository root with Python 3 whenever canonical handbook source Markdown changes.

```sh
python3 scripts/build-handbook.py
python3 scripts/build-handbook.py --check
```

Commit the resulting `standards/index.html` alongside applicable source changes. Edit the canonical Markdown for product content. The HTML is generated output. The generator verifies expected IDs and their order by category. If a new approved version adds IDs, update those sets and the handbook display titles as part of the approved change. Display titles summarize requirements whose canonical entries only have IDs. The handbook presents the source requirement text verbatim. The client builds its search index from the rendered entries, so Browse, Search, and Detail share the same text.

The publication allowlist in the generator includes the eight platform categories, version and category information from the standards index, future exploration, the changelog, the approved Lab summary and retained requirements, and the Quick Greek Product Requirements, Mechanics, and Reinforcement sections. Mega Kleos is represented by its exploratory status. The generator excludes module research and testing observations, content bank files, technical notes, and the historical integration report. Local Markdown links in published material must map to handbook destinations. Review any allowlist change for publication scope and permissions.

The handbook artifact is limited to HTML, CSS and JavaScript in `standards/`. The existing branch-based publisher and public repository retain their current exposure of other repository files. Private or unlicensed source material does not belong in the published repository. The v0.1 review checked every changed path against the merge baseline. The new files contain the intended handbook, its generator and presentation metadata, test code, and maintenance documentation. The handbook uses only local assets and its publication allowlist excludes private observations and unauthorized instructional materials. Existing public files and publishing settings are unchanged.

## Cloud Preview for Physical-Device Testing

Use the authenticated Cloud HTTP preview for pre-production testing on a physical phone. Check out the pull request head, run the freshness check, and stage only the handbook HTML, CSS, and JavaScript under `lets-get-greeky/standards/` in a separate preview directory. In the Cloud environment, enable **HTTP Previews** for port **3000** and apply the environment changes to the chat. Serve the staged directory with `python3 -m http.server 3000 --bind 0.0.0.0 --directory <preview-directory>`. Verify the route and its assets on port 3000, then open the environment's authenticated HTTPS preview URL with the path `/lets-get-greeky/standards/` in the phone browser. This workflow leaves GitHub Pages and the pull request merge state intact.

On December 8, 2026, the product owner successfully tested Product Handbook v0.1 on a physical iPhone through this Cloud preview and approved its interface and functionality. This records product-owner usability acceptance. WCAG conformance and assistive-technology testing are separate verification activities.

Use these paths for future device checks.

1. Browse Shared Component Standards, open KB-14, and return to the category.
2. Search for `KB-14`, `Undo`, and `color`. Apply an accessibility filter, open a result, and return. Confirm the query and filter are preserved.
3. Copy the standard and its link. Open the copied link in a fresh tab and check the identifier and text.
4. Review the changelog, module requirements, and the future exploration section. Check the wording, readability, and practicality of finding a standard during normal use.
5. On a physical phone, check focus, scrolling, zoom, keyboard display during search, and touch targets. Check screen-reader navigation and search announcements with your usual assistive technology.

## Local Verification

Serve the repository locally with `python3 -m http.server 3000` and open `http://localhost:3000/standards/` on the same computer.

The browser check uses the existing Playwright and Chromium setup. An optional `AXE_PATH` can point to a local axe-core script to audit representative screens. Automated accessibility results do not establish WCAG conformance.

```sh
GREEK_TEST_URL=http://localhost:3000/ CHROMIUM_PATH=/usr/bin/chromium node tests/handbook.browser.cjs
```
