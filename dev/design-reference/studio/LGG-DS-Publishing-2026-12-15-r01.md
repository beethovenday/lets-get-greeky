# LGG Design Studio — isolated public hosting

Owner disposition: public browsing without password protection for now, separate from the student-facing site. Public does not mean approved: each record must retain proposal/approval status and no restricted instructional materials or permission-uncertain originals may enter the publication artifact. This hosting decision does not approve any candidate design or change GOV-21 for student modules.

## Setup

Use a separate Amplify Hosting app, named e.g. LGG Design Studio, from the existing GitHub repository. Connect **only** the `design-studio-publish` branch. Leave discovery of other branches and pull request previews disabled. Do not attach the root domain or www to the studio. Use the branch's committed `amplify.yml`; it checks the exact branch and invokes `scripts/package-design-studio.py`. The original `main` configuration and student-side publication script remain unaffected.

Test the generated Amplify URL first: loads the Studio, search and interactive revision; displays the build commit; no PP Lab, Quick Greek, Vocab Vortex, Syntax Lab, handbook, unrelated repository files, raw owner archives or credentials are included. A password is not required at initial launch. Add only the `design` subdomain of `letsgetgreeky.com`. Use the managed certificate and the DNS records Amplify supplies; do not move nameservers or replace apex/www records. Verify the HTTPS subdomain and student deployment independently.

## Publishing workflow

- The repository, not the hosted site, is the authoritative source. Candidate references may be published for review explicitly; their status remains candidate. Owner approval attaches to the exact revision/manifest, not the hosting URL.
- Update the dedicated publishing branch from the precise source revision authorized for studio review. Use the separate branch-only build configuration. Carry forward its existing history; never force-push or merge the publishing branch back into main. Record the source commit in the branch commit message.
- Review the explicit studio publication allowlist, sealed reference manifests, and restricted-content exclusions for every publication. Add only sanitized, authorized reference assets by exact path. The build stages an isolated artifact and a publishing commit identifier. It does not package the remainder of the repository.
- A main merge or student application PR does not implicitly publish a changed Studio, and publishing a Studio candidate never deploys student applications. Do not connect other branches or create automatic previews. Future publishing updates are handled by ChatGPT/Codex through Git, not by user file transfers.
- For local review: `python3 scripts/package-design-studio.py --output /tmp/lgg-studio-preview`, then serve that output over HTTP.

The owner confirmed production at `https://design.letsgetgreeky.com/`, tracking only `design-studio-publish`. The recorded production commit is `f50ab3d159e39dc8aab7f02a8dd737924331dae7` and deployment is `gvxebcag3r`.

The owner disabled pull request previews and automatic promotion. The preview environment now has exactly the branch rule **Branch is: preview-disabled**. Keep that branch uncreated. Earlier wildcard preview deployment `xmx2u7s58h` may still have an accessible URL. Its exposure remains unverified and retirement requires separate authorization. [Owner checkpoint](https://github.com/beethovenday/lets-get-greeky/pull/22#issuecomment-7758143931)

## Preference r02 publication boundary

Issue #26 authorizes publishing preference r02 for review after the owner merges the source PR. Preserve publishing branch history and its branch-only Amplify build script. Use the merged source commit and record it in the publishing commit message. Preference r01 remains linked as historical evidence.

The public Studio packager omits the independently approved favicon record and its revision directory from the published registry and asset list pending clearance of the Georgia outline rights. The canonical Git registry and approval record remain intact. The Studio index uses the previous published favicon exposure. Keep the exact exclusion until separately cleared. [Issue #26](https://github.com/beethovenday/lets-get-greeky/issues/26)


## Shell compatibility checks

Build and serve the exact publication artifact. The packager emits fingerprinted module and catalog URLs from allowlisted inputs, and writes the publishing commit into the catalog HTML and `studio-build.json`. Immutable specimen URLs and seals remain stable. Verify the same-origin upgrade from the previous publication with a warm browser, including stale modules, missing assets, and a server returning HTML for a module URL. The catalog must retain its build identifier and standalone fallback when startup fails. Review pages must retain Back to Design Studio. Check the custom domain before describing a rollout as verified.

Issue #38 reproduced the reported stuck loading states by combining the affected shell with the previous search module. Hosted logs and the owner’s device console were unavailable, so the local reproduction establishes a plausible cause. [Incident and owner-held evidence provenance](https://github.com/beethovenday/lets-get-greeky/issues/38)

## Independent live verification

The read-only **Verify live Design Studio** workflow runs on a standard GitHub-hosted Ubuntu runner when its workflow file changes on main. To repeat it, open the repository’s Actions tab, select **Verify live Design Studio**, choose **Run workflow** on main and enter the full current SHA of `design-studio-publish`. Review the run summary for the expected and observed SHA, HTTPS result, timestamp and browser checks. A stale build, inaccessible site or failed smoke check fails the run. The workflow does not publish or use AWS credentials. Standard public GitHub runners require no new paid service.

The live check starts Chromium with an empty browser context and compares it with the exact publication package. Use the local cache-transition suite for warm-cache regressions. Physical phone and VoiceOver acceptance remain separate. Automatic publishing is gated on a successful independent run.

## Catalog publication

Issue #44 publishes the organized catalog through an owner-reviewed request. Before pushing, compare the catalog, its scoped review destinations and all compatibility routes against the exact staged package. The verifier checks the live build and opens listed and unlisted routes after publication. Keep standalone specimen URLs and approval history intact. [Catalog decision](https://github.com/beethovenday/lets-get-greeky/issues/44)
