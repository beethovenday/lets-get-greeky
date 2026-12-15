# Repository Instructions

The [Product Standards Index](docs/standards/README.md) is authoritative for platform-wide design and interaction. Before changing functionality, review the applicable platform standards and [module requirements](docs/modules/README.md), inspect the implementation, and identify conflicts, dependencies, and regressions. Preserve approved functionality. Surface conflicts and unresolved product decisions before proceeding.

Before substantive design or implementation, consult the [design reference library](dev/design-reference/README.md), including applicable composed experiences, approval provenance and superseding decisions. Apply later approved component decisions within their scope and retain applicable composition decisions. Disclose missing evidence and leave unsupported decisions open. Verify the real module against both component and composition references before owner review. Gallery verification covers individual specimens.

Prioritize educational value, mobile usability, and accessibility. Follow shared component requirements. Keep approved requirements and proposals distinct. Obtain authorization before implementing deferred work. Include applicable acceptance criteria and regression tests, and update technical and product documentation.

Implementation decisions do not establish product standards. Obtain explicit product owner approval for changes to approved standards and record revisions in the canonical category and [standards changelog](docs/standards/CHANGELOG.md).

Record transferable module decisions and follow-up in the [cross-module decision record](docs/standards/integration-notes.md#cross-module-decision-tracking). Evaluate applicability without adopting changes elsewhere before approval.

Track approval, implementation, deployment, and verification separately. Support claims about tests, deployment, and accessibility with evidence. Distinguish browser simulation from physical-device testing.

For unrestricted modules, follow the [standard development and deployment workflow](docs/standards/quality-and-governance.md#gov-21). Run automated checks before opening a standard GitHub pull request. The product owner reviews and merges, then tests the deployed GitHub Pages app on a physical device. Protected previews are optional by request and required only where approved module-specific restrictions apply. Preserve Syntax Lab's access restrictions. For application releases, verify the version and changelog under GOV-14 and GOV-15 before review.

Follow the root [integration and verification instructions](README.md#integration-and-verification) and the [Quick Greek testing instructions](quick-greek/README.md#testing). Principal Parts Lab uses `guidance.js` before `greek-keyboard.js`; host responsibilities and guidance storage are documented in the root README.

Whenever canonical Markdown used by the handbook changes, regenerate it with `python3 scripts/build-handbook.py`, validate freshness with `python3 scripts/build-handbook.py --check`, and commit any generated changes with the source. The [handbook guide](docs/handbook.md#content-and-synchronization) documents the publication allowlist.
