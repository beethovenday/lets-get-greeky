# v1.0 Repository Integration Notes

## Repository Baseline

The integration starts from GitHub's `main` at `d349f4d2282d72404acfd8530bb5f0552eab6844`. The root HTML contains Principal Parts Lab, including its session and grading logic. Quick Greek has a separate static entry point and ES modules for presentation, content, sessions, question construction, grading, and preferences. The Lab loads the shared guidance helper before the Greek keyboard. Quick Greek uses the guidance helper and selection-based input. The repository uses module-specific application versions, including Lab v0.10 and Quick Greek v0.5.1, alongside the separately versioned product standards.

The baseline has no tracked `AGENTS.md`, contributor workflow document, package manifest, build script, or GitHub Actions workflow. The existing test process consists of Node model tests and two Playwright/Chromium suites against a local HTTP server. Physical iPhone Chrome acceptance is separate.

The old root standards file remains an entry point for historical links. The category files carry the approved platform language. The legacy cross-reference records compatible detail and maps named principles to IDs. The module index links to the existing Quick Greek specification in place. The Lab module page supplements the root README, which contains its existing implementation and integration notes.

## Discrepancies and Decisions

The product owner acknowledged the module help, Expected Answer, and Clear with Undo gaps. Their implementation is outside this integration. First-use guidance and detailed Undo behavior remain deferred.

| Area | Baseline observation or product decision |
| --- | --- |
| Module help | The Lab currently shows a standalone Keyboard Help control in typing exercises. [NAV-05](navigation.md#nav-05) and the [keyboard tutorial standard](components.md#greek-keyboard) call for persistent module-level access. |
| Expected answers | The Lab labels expected forms **Correct Answer** in written results. The explicit **Expected Answer** label is required by [FLD-07](components.md#fld-07). |
| Clear and Undo | The keyboard clears the active field without an Undo action. [KB-17](components.md#kb-17) and [REC-02](components.md#rec-02) require Undo. Placement, lifetime, and subsequent edits still need a decision. |
| Theme scope | The product owner confirmed that [site-wide Light and Dark support](visual-design.md#approved-future-appearance) remains an approved future requirement under v1.0. Detailed theme specifications, visual tokens, and implementation remain deferred. |
| Tutorial lifecycle | The baseline documents optional first-use behavior and replay. v1.0 defers first-use design and tutorial refinement while approving persistent module help. The future first-use flow remains unresolved. |
| Accessibility and deployment | [WCAG 2.2 AA](accessibility.md) is a target. This integration does not establish accessibility conformance, a physical-device result, or the deployed application's conformance to the standards. Quick Greek v0.5.1 still awaits product-owner verification per its specification. |

## Recommended Handbook Publishing Approach

GitHub's Pages API reported branch-based publishing from `main` at `/`. The public project site uses `/lets-get-greeky/` as its base path. A static `standards/index.html` within the published root or deploy artifact can serve [the proposed handbook URL](https://beethovenday.github.io/lets-get-greeky/standards/). Repository Markdown under `docs/standards/` alone does not create the desired URL with the intended navigation and search.

When authorized, add a static documentation build that reads an explicit allowlist of canonical standards Markdown. Generate responsive HTML and a client-side search index at build time. Provide category navigation, keyboard-accessible search that indexes titles, IDs, terminology and body text, and direct result links to the relevant headings. Preserve lowercase standard-ID fragments such as `#kb-17` and fixed category paths. Redirect renamed category paths if needed. Fail the build on duplicate IDs, broken internal links, or references to excluded source files. Build from the same commit as the application and generate the handbook on every release so Markdown remains the single edited source.

Prefer a single GitHub Actions Pages artifact containing the existing static application at its current paths and generated handbook files under `standards/`. This would require approval to switch the Pages source to Actions, add a workflow and generator, and configure the Pages deployment permissions. Verify artifact layout, project-base-relative assets and search URLs, browser refresh and direct links on all three routes, and existing application tests before switching the publishing source. With a distinct static directory, application routing and origin-based storage can stay as they are. A failed shared build can delay both updates, so verify generation before deployment and keep the existing Pages source available for rollback.

The repository and Pages site are public. Restrict both handbook generation and its search index to owner-cleared material. Exclude usability observations, instructor material without distribution permission, internal engineering notes, drafts, and files outside the allowlist. Review what the existing root publisher already exposes, including Markdown, before assuming a file is private. Audit the complete future deploy artifact as well as rendered pages. Repository contributor access and site visitor access remain separate. The integration introduces no handbook build and leaves Pages settings and application files intact.
