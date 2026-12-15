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
