# LGG Design Studio · preservation workflow (proposed)

The development-only studio extends the existing design reference library under GOV-13, GOV-15 and GOV-18. It is not a replacement for canonical standards or module requirements. Existing gallery specimens use live production CSS; studio revisions are independently runnable snapshots. A production change must never silently change a reference.

## The owner's workflow

1. Discuss an idea naturally in ChatGPT; the assistant drafts the visual reference, records the reason and use/avoid rules, then flags only genuine conflicts or unknowns.
2. Review the actual interactive reference (both appearances, useful states and layouts), not an exhaustive restatement of prior decisions. The assistant supplies a revision-specific GitHub link and a short exception list.
3. Approve a specific revision and its scope, or request a revision. Approval of the workflow itself is not approval of every specimen. The assistant/Codex records the owner's actual approval with date, source permalink or PR review, exact revision and SHA-256 manifest; no implicit approval.
4. Codex implements only after separate implementation authorization, consulting the approved reference, canonical standards and module contracts. Capture matching real-module states and compare them to the reference. Report differences, existing functionality/regressions and device/assistive-technology exclusions. The owner reviews exceptions, not every historic decision.

No owner file download, rename, upload or manual transcription is part of this normal workflow. GitHub carries source, requirements, visual evidence and review history. Keep permission-uncertain originals in the owner-held archive and reference hashes and scope only; development-only is **not private Git**.

## Repository organization

- `index.html`: studio entry point, a selectable viewport/appearance/text-size preview with explanatory record links. Start an HTTP server locally with `python3 -m http.server 3000` from repository root, then open `http://localhost:3000/dev/design-reference/studio/`. GitHub renders Markdown/images but does not execute arbitrary HTML. No live public preview is authorized.
- `revisions/LGG-CMP-*/rNN/`: immutable reference packages. Use stable IDs, unique names including ID and revision, a standalone HTML/CSS/JS reference, machine-readable JSON (with linked composition records), and a hash manifest. Capture filenames include ID, revision, state, appearance and viewport.
- `LGG-DS-Registry-r01.json`: index separating candidate revisions from approved pointers. Component and composition IDs are distinct; cross-link them. The canonical documentation remains authoritative before explicit reconciliation.
- `validate-studio.py`: verify records, manifests, approval state and (with `--base`) detect changed or deleted frozen revision files from a Git baseline. `capture-studio.py`: use Playwright with Chromium to exercise native controls, bounds, contrast and layout, generate a new evidence directory plus metrics. Review captures visually; tests are not an approval.

## Locking a revision

Every reviewable revision is sealed at a Git commit. Changes to any reference source/specification require a new rNN directory, even if the change is minor. Record supersession; never overwrite the prior bytes. In an approval-only commit, add a separate `approvals/<ID>-rNN.json` containing owner, date, explicit decision, owner-approved scope, source permalink, reviewed Git commit, reviewed manifest digest, and (if present) capture-evidence digest. Update only the index pointer; do not edit the revision record. Rejected or superseded candidates remain available with an explicit disposition. A canonical conflict requires a separately approved standards change, changelog and generated handbook update. Canonical standards take precedence meanwhile.

Use `python3 dev/design-reference/studio/validate-studio.py --base origin/main` before review. For browser evidence install Python Playwright and a compatible Chromium (or set CHROMIUM_PATH); run `python3 dev/design-reference/studio/capture-studio.py --output /tmp/LGG-CMP-PREFERENCES-r01-check`. A new directory is required: never overwrite an approval capture. Evidence metadata includes source hashes, browser/build, viewport, scale, appearance, state and results. Capture or test failures must not be called passes. Script checks complement manual visual assessment and later production verification. Automating CI enforcement is a follow-on; this PR adds the runnable checks, not an automatic merge or deploy gate.

## Decision completeness and continuity

Every record should answer: what is the component/composition, when and why should it be used, when should it not be used, how does it behave, what exactly does it look like, what states must be verified, what are contextual exceptions, who approved which revision, what did it supersede, and what remains unknown? Include accessibility, state/academic contracts, fixtures, token values, responsive layouts, and testable acceptance criteria. Save historical owner quotes only as needed and authorized; summarize rationale without losing constraints. Mark reconstructed evidence, provisional detail, rejected cases and absent originals accurately. The initial preference-family r01 is an illustrative reconstruction with an explicit pending standards conflict, not an accepted new component specification.

For future components, use the same workflow without re-adjudicating accepted requirements. Existing approved standards, recovered 08A–08E and outstanding issue records remain authoritative. Stage 03 remains paused; PR #21 unchanged; separate 08D fidelity/scroll, 08B provisional behavior, device/VoiceOver, Clear/Undo, Card Sorting and missing original evidence remain open. No app code, academic data, deployment, or production adoption changes are part of this workspace proposal.
