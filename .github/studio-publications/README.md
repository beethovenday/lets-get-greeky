# Studio publication requests

For a PR explicitly authorized for Studio publication, add one new JSON file
named after a unique request ID. The owner reviews the file with the PR.

```json
{
  "id": "studio-example-001",
  "base": "FULL_CURRENT_PUBLISHING_COMMIT",
  "scope": "Describe the exact candidate, approval, or Studio shell change",
  "paths": ["dev/design-reference/studio/index.html"]
}
```

Use the full current `design-studio-publish` commit for `base`. List exactly
the added or edited Studio files to publish. An example is not an authorization.
Do not add a marker for unrelated application changes or the automation PR.

The workflow validates the exact owner merge on main, checks the marker and
release files, and runs the seal, isolation and browser checks against a
selectively staged artifact. The separate verification job checks the exact
published commit over HTTPS. A merge alone does not establish live readiness.

For a dry run or authorized retry, dispatch **Publish requested Design Studio
revision** on main with the exact merged SHA. Use dry run to avoid a push. A
repeat of the current publication re-verifies the existing commit; a moved base
requires a new owner-reviewed request. Standard GitHub-hosted public runners
are used. No AWS settings, credentials or automatic rollback are required.

Stage 1 passed against `cc55a9f` on the independent [GitHub-hosted
runner](https://github.com/beethovenday/lets-get-greeky/actions/runs/49950737100).
The first real authorized automated publication must demonstrate that the
existing Amplify integration builds a GitHub Actions token push. If Amplify
does not pick up that push, record the publishing commit and failed live
verification. Use the separately authorized manual recovery procedure
rather than changing hosting credentials or settings.
