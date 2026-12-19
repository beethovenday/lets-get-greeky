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

## Student staging review workflow (owner direction, 2026-12-18)

The separate student staging site at https://lets-get-greeky-staging.amplify.app/ serves `student-staging`. Production at https://letsgetgreeky.com/ remains on `main`; Design Studio remains independent. This supplements the historical main-only production setup above; do not change existing Amplify apps, branch-specific build guards, connections or DNS for this review.

Open student-application implementation PRs against `student-staging` by default. The owner merges the candidate and Amplify builds staging automatically. Verify the same explicit student package script and allowlist, plus authorized additions only. Obtain owner on-device acceptance of the actual candidate; fixes go through staging. After separate owner approval, prepare a release PR into `main`, checking that the resulting student package matches the reviewed build (account for branch-specific build guards without changing runtime bytes). Only the owner's production merge deploys. Record commit, build identifier, package equivalence, and physical-device and accessibility findings. No implicit release authorization, unrestricted preview, content publication beyond the approved scope, or application changes follow from this documentation update.

## Independent Design Studio checkpoint

The owner recorded the Studio production route at `https://design.letsgetgreeky.com/` tracking only `design-studio-publish`, with published commit `f50ab3d159e39dc8aab7f02a8dd737924331dae7` and successful deployment `gvxebcag3r`. The wildcard preview previously built deployment `xmx2u7s58h`. The owner replaced its rule with exactly **Branch is: preview-disabled**, disabled pull request previews and disabled automatic promotion. Keep `preview-disabled` uncreated. Existing preview URL exposure was unverified at the checkpoint. Retirement requires separate authorization. [Owner checkpoint](https://github.com/beethovenday/lets-get-greeky/pull/22#issuecomment-7758143931)

Verify the favicon on an authorized deploy at the student root, both modules, handbook and Studio as applicable to each artifact. Check the versioned request and response MIME before checking a warm browser and the native tab icon. Check Apple Touch Icon behavior on a physical iOS device. Studio publication requires a separate revision review and owner authorization.
