# LGG Design Studio · preservation workflow

The product owner formally approved this workflow on December 15, 2026. Approval applies to the process. Exact candidate acceptance is recorded separately. [Owner approval](https://github.com/beethovenday/lets-get-greeky/issues/26#issuecomment-7759420925)

The development-only studio extends the existing design reference library under GOV-13, GOV-15 and GOV-18. It is not a replacement for canonical standards or module requirements. Existing gallery specimens use live production CSS; studio revisions are independently runnable snapshots. A production change must never silently change a reference.

## The owner's workflow

1. Discuss an idea naturally in ChatGPT; the assistant drafts the visual reference, records the reason and use/avoid rules, then flags only genuine conflicts or unknowns.
2. Record intent, use and avoid cases, rationale and exceptions. Build a runnable interactive specimen with exact visual, behavioral, semantic and responsive specifications. Independently verify tokens, computed styles, rendered evidence and accessibility in both appearances. Supply the revision-specific GitHub link and a short list of material exceptions.
3. Seal every changed reference as a new numbered revision. The owner approves a specific revision and its scope or requests a revision. Approval of the workflow itself is not approval of every specimen. The assistant/Codex records the owner's actual approval with date, source permalink or PR review, exact revision and SHA-256 manifest; no implicit approval.
4. Codex implements only after separate implementation authorization, consulting the approved reference, canonical standards and module contracts. Capture matching real-module states and compare them to the reference. Report differences, existing functionality/regressions and device/assistive-technology exclusions. The owner reviews exceptions, not every historic decision.

5. The owner controls PR merges. Publish or deploy only within the authorized scope, then verify the live build, and record physical-device checks separately. Publishing a candidate for review leaves its exact-revision approval pending. Seek explicit clarification for contradictions, materially uncertain evidence or changes to approved decisions.

No owner file download, rename, upload or manual transcription is part of this normal workflow. GitHub carries source, requirements, visual evidence and review history. Keep permission-uncertain originals in the owner-held archive and reference hashes and scope only; development-only is **not private Git**.

## Repository organization

- `index.html`: studio entry point, a selectable viewport/appearance/text-size preview with explanatory record links. Start an HTTP server locally with `python3 -m http.server 3000` from repository root, then open `http://localhost:3000/dev/design-reference/studio/`. GitHub renders Markdown/images but does not execute arbitrary HTML. The owner subsequently authorized a separate publicly browsable Studio (no password initially), subject to the [isolated public hosting workflow](LGG-DS-Publishing-2026-12-15-r01.md). The studio must not include permission-uncertain originals. This does not authorize student deployment.
- `revisions/LGG-CMP-*/rNN/`: immutable reference packages. Use stable IDs, unique names including ID and revision, a standalone HTML/CSS/JS reference, machine-readable JSON (with linked composition records), and a hash manifest. Capture filenames include ID, revision, state, appearance and viewport.
- `LGG-DS-Registry-r01.json`: index separating candidate revisions from approved pointers. Component and composition IDs are distinct; cross-link them. The canonical documentation remains authoritative before explicit reconciliation. The searchable catalog derives from registry metadata and associated revision records.
- `validate-studio.py`: verify records, manifests, approval state and (with `--base`) detect changed or deleted frozen revision files from a Git baseline. `capture-studio.py`: use Playwright with Chromium to exercise native controls, bounds, contrast and layout, generate a new evidence directory plus metrics. Review captures visually; tests are not an approval.

## Navigation for review links

Link each pending or approved review through the shared Studio review shell, including contextual views. Use the catalog ID, exact revision and view as the link parameters. The shell provides a visible, keyboard-accessible **Back to Design Studio** link that works after direct entry or reload, plus the revision and approval status. Keep review navigation outside sealed specimen files.

Provide a clearly labeled standalone specimen link for exact viewport and device testing. Verify the catalog route and return path at mobile and desktop sizes and enlarged text. Confirm the framed specimen scrolls, receives focus and preserves interactions such as anchored pickers and compact actions. Use standalone mode whenever browser chrome, exact viewport height or device behavior is under review. Keep historical sealed artifacts accessible as explicitly labeled standalone evidence. [Owner decision](https://github.com/beethovenday/lets-get-greeky/issues/36)

## Catalog organization

Group browse by purpose. A component is a reusable UI element, a composition shows multiple elements working together, and a screen shows the complete experience. Use ordinary-language names in browse, with registry ID, exact revision, provenance and related references inside the review details. Index aliases, everyday terms, technical terms, module names and standard IDs for search.

Every listed destination must reveal a distinct subject or experience. Scope single-component examples to their own state and behavior, focus a composition on its intended section, and keep a complete-screen view for context. Return each visible destination once. Preserve exact review IDs and old deep links even when a compatibility entry is omitted from browse. Keep approval status visible and retain untouched standalone sealed specimens. Shared catalog placement describes a reusable reference, without implying production adoption. [Owner decision](https://github.com/beethovenday/lets-get-greeky/issues/44)

Interactive demonstrations supplement explicit visual state references. When a state depends on interaction, provide a clearly identified visual specimen or a readily discoverable state comparison alongside the runnable behavior. Distinguish illustrated states from real focus and controls. Apply this guidance to applicable new or revised references; prior sealed specimens stay intact.

## Locking a revision

Every reviewable revision is sealed at a Git commit. Changes to any reference source/specification require a new rNN directory, even if the change is minor. Record supersession; never overwrite the prior bytes. In an approval-only commit, add a separate `approvals/<ID>-rNN.json` containing owner, date, explicit decision, owner-approved scope, source permalink, reviewed Git commit, reviewed manifest digest, and (if present) capture-evidence digest. Update only the index pointer; do not edit the revision record. Rejected or superseded candidates remain available with an explicit disposition. A canonical conflict requires a separately approved standards change, changelog and generated handbook update. Canonical standards take precedence meanwhile.

Use `python3 dev/design-reference/studio/validate-studio.py --base origin/main` before review. For browser evidence install Python Playwright and a compatible Chromium (or set CHROMIUM_PATH); run `python3 dev/design-reference/studio/capture-studio.py --output /tmp/LGG-CMP-PREFERENCES-r01-check`. A new directory is required: never overwrite an approval capture. Evidence metadata includes source hashes, browser/build, viewport, scale, appearance, state and results. Capture or test failures must not be called passes. Script checks complement manual visual assessment and later production verification. Automating CI enforcement is a follow-on; this PR adds the runnable checks, not an automatic merge or deploy gate.

## Decision completeness and continuity

Every record should answer: what is the component/composition, when and why should it be used, when should it not be used, how does it behave, what exactly does it look like, what states must be verified, what are contextual exceptions, who approved which revision, what did it supersede, and what remains unknown? Include accessibility, state/academic contracts, fixtures, token values, responsive layouts, and testable acceptance criteria. Save historical owner quotes only as needed and authorized; summarize rationale without losing constraints. Mark reconstructed evidence, provisional detail, rejected cases and absent originals accurately. The initial preference-family r01 is an illustrative reconstruction with an explicit pending standards conflict, not an accepted new component specification.

For future components, use the same workflow without re-adjudicating accepted requirements. Existing approved standards, recovered 08A–08E and outstanding issue records remain authoritative. Stage 03 remains paused; PR #21 unchanged; separate 08D fidelity/scroll, 08B provisional behavior, device/VoiceOver, Clear/Undo, Card Sorting and missing original evidence remain open. Studio reference work leaves app code, academic data and production adoption outside its scope unless separately authorized.
