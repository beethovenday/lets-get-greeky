# Option B delivery

GitHub remains canonical. Keep Pages in service until the replacement is verified and the owner approves transition. This build configuration prepares the static artifact. Committing it does not connect GitHub to AWS or authorize a deployment. Use the console only following separate owner authorization.

## Build and boundary

Amplify Hosting uses a repository-root build and Python 3. The build specification admits main only and publishes the explicit static allowlist created by scripts/package-public-site.py. Connect the approved repository and main only, with automatic branch detection and pull request previews off. Keep owner-controlled changes through pull requests. Do not build or merge the Syntax Lab preservation branch or draft PR #11. Review the files on the allowlist for embedded restricted content. Do not publish development data or secrets.

Run the packager locally with a new destination.

    python3 scripts/package-public-site.py --output /tmp/lgg-option-b

Serve that directory over HTTP for browser checks. Verify the landing page, principal-parts.html, Quick Greek directory and its module imports. Vocab Vortex and handbook source remain available in GitHub for their respective review workflows. They are outside this student artifact. Add nothing to the allowlist for Option A until the owner accepts Vocab Vortex alignment, recovery and verification.

Existing same-origin data remains untouched. The new domain intentionally starts with fresh local storage. Verify supported persistence on the new origin with disposable sample work.

## Activation and verification

After explicit authorization, confirm the account's plan, billing and domain control. Limit GitHub connection to this repository and main. Review authorization before saving or starting the first build. Verify the generated Amplify HTTPS URL before asking for authorization to associate DNS. Use Amplify-provided certificate validation and traffic records at the authoritative DNS provider. Keep other DNS records and the current Pages deployment in place.

Record the released commit and build identifier. Check the exact published routes, excluded paths, asset MIME and displayed versions, both cold and warm. The existing query-versioned assets are not immutable release objects. Validate cache headers before accepting the domain. Use a verified earlier release commit and an owner-reviewed revert for rollback if needed. Rehearse restoration outside production and confirm the active build and compatibility with existing browser storage. Do not clear stored work as a rollback step.

Owner device verification is required before class sharing. Test Chrome for iOS and assess Safari separately, including appearance combinations, keyboard and native input, viewport changes and continuation without lost work. Automated browser testing does not establish physical-device acceptance.

## Independent Design Studio checkpoint

The owner recorded the Studio production route at `https://design.letsgetgreeky.com/` tracking only `design-studio-publish`, with published commit `f50ab3d159e39dc8aab7f02a8dd737924331dae7` and successful deployment `gvxebcag3r`. The wildcard preview previously built deployment `xmx2u7s58h`. The owner replaced its rule with exactly **Branch is: preview-disabled**, disabled pull request previews and disabled automatic promotion. Keep `preview-disabled` uncreated. Existing preview URL exposure was unverified at the checkpoint. Retirement requires separate authorization. [Owner checkpoint](https://github.com/beethovenday/lets-get-greeky/pull/22#issuecomment-7758143931)

Verify the favicon on an authorized deploy at the student root, both modules, handbook and Studio as applicable to each artifact. Check the versioned request and response MIME before checking a warm browser and the native tab icon. Check Apple Touch Icon behavior on a physical iOS device. Studio publication requires a separate revision review and owner authorization.

## Student staging

This branch is for student-site validation before production release. Connect the separate Amplify Hosting app to exactly `student-staging` and enable builds on pushes to that branch. Use its generated HTTPS URL. Keep automatic branch detection, PR previews and automatic promotion off. If the console requires a reserved Preview environment, point its rule at `preview-disabled` and leave that branch uncreated. The existing production app continues to follow `main`.

Use the repository root and the checked-in `amplify.yml` on this branch. The site is static and needs no dependency install. The build checks the branch name and runs the production student packager. It publishes `.amplify-public` with its existing allowlist.

Open student-site candidate and fix PRs against `student-staging` for owner merge. Record the staging SHA, build and URL for device review. Once approved, open a release PR against `main` containing only the approved changes. Verify that its student package matches the reviewed staging package before owner merge. Use approved candidate changes as the source for the release PR and keep this branch's build configuration and staging notes out of the production diff. Design Studio and documentation-only PRs retain their respective workflows.

### Same-tab practice prerequisite

Student staging adds setup-only Principal Parts Lab links at `/principal-parts.html?mode=reveal`, `?mode=worksheet`, `?mode=target` and `?mode=reverse`. Opening a link selects the setup mode without changing a recoverable round or starting practice. A plain module visit offers Resume when work is available. A reload can restore the same active round or review. Quick Greek Explore stays on the landing page, with explicit practice entry at `/quick-greek/?practice=launch` or `/quick-greek/?practice=resume`. Launch uses the default continuous mixed configuration when no unfinished work exists.

Session checkpoints use tab-local browser storage. They do not migrate existing preferences or provide account, cross-device or tab-closure recovery. Practice replacement remains explicit. Browser tests do not establish native iOS or VoiceOver acceptance. This prerequisite leaves the approved homepage, shared header, global drawer, Cerby deployment and Philosophy & Process adoption for subsequent staging work.

### Initial student-site redesign staging candidate

The homepage and shared navigation use the scoped approvals in PRs #89–93 and #95–96, with #94's same-tab recovery and setup-only routes. The two-module student package includes the exact approved full and activity on-dark Libertinus r05 lockups, the exact Cerby r02 welcome derivative, and the approved Philosophy & Process text at `/philosophy-and-process/`. The shared masthead uses Deep Navy in both appearances, so it uses the approved on-dark artwork in both. Use full artwork on home, the essay and module entry views, and activity artwork in practice-focused contexts. This implementation leaves the Studio source, historical assets and existing favicon alone.

Keep the four PP Lab mode destinations setup-only. Quick Greek Explore opens the landing, while the homepage practice action uses the same validated recovery snapshot as the module to offer Launch or Resume. The drawer uses the existing appearance preference across pages. The student package pins the approved asset hashes and ships no Studio reference files, handoff, or private academic materials.

Owner review takes place on the student-staging build after merge. Physical iPhone Chrome and Safari should verify viewport reflow, drawer focus and scroll, appearance, keyboard and active work recovery. VoiceOver and OS text enlargement remain separate verification. Student-staging approval does not authorize a production release.
