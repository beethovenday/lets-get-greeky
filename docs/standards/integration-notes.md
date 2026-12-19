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

## Knowledge Accessibility and Practice Scope

On December 17, 2026, the product owner approved the strategic direction in *LGG — Knowledge Accessibility, Practice Scope & Academic Resources*. [DP-21](design-principles.md#dp-21) records the distinction between access, relevance and practice eligibility. [INT-39](interaction-patterns.md#int-39) records student control and whole-task compatibility. These extend DP-11, DP-12, DP-14 and INT-03, INT-09, INT-36. Evidence from [U01, U13, U15, U16 and U18](../research/usability-evidence.md#findings) informs the direction. The owner’s approval establishes the strategy.

For future course collections, prefer student-directed activation of weekly sets. Instructors determine progression, schedules change, and parallel calendar maintenance adds author burden and risks assuming instructional authority. The handoff refers to an earlier calendar-automation decision. The repository history, available design records and GitHub discussion reviewed for this integration did not establish its original wording, approval or scope. Formal historical supersession remains open pending recovery of that record. The December 17 direction governs new proposals.

Preserve the active vocabulary pool, temporary and saved refinements, effective eligible pool, lexical deduplication and source membership. Academic-context preferences may inform relevance. Quick Greek remains the broad practice entry point and dedicated modules retain specialized depth. Shared content and mechanics, including Reverse Recall, require separate integration decisions. See [Future Exploration](future-exploration.md#practice-scope-and-academic-context).

Authorized resource access is independent of practice activation. Apply [GOV-01–03](quality-and-governance.md#gov-01) and [GOV-07–08](quality-and-governance.md#gov-07), including existing restrictions on assessment and passage material, and keep private permission details and confidential research outside public records. This strategy establishes no new publication permissions. Apply existing governance and verification before any implementation.

## Cross-Module Decision Tracking

Record meaningful module decisions here when they may affect other modules, shared components or standards. Capture the origin, applicability, approval and follow-up. Track implementation, deployment and verification independently. Broader adoption, exceptions and canonical wording changes require explicit product-owner approval.

| Origin and scope | Decision status and applicability | Implementation and follow-up |
| --- | --- | --- |
| December 10 PP Lab keyboard demonstration, KB-07 and KB-09 | Approved shared-component requirement. Isolated-word PP Lab uses single-accent editing. Connected text, enclitics and applicable accentuation assessments retain multiple-accent editing. | Implemented for PP Lab’s typed answers and its isolated-word tutorial. Quick Greek has selection controls. Future consumers must select the appropriate context. Deployment and physical-device verification pending. |
| December 11 PP Lab physical-device testing, KB-03–09, KB-19–24, NAV-04 and A11Y-14–17 | v0.12 deployed and not accepted. The focused correction is approved. Vocab Vortex implementation remains gated on keyboard acceptance. | Mixed-version failure reproduced in Chromium. The correction versions the asset and exercises intermediate focus and viewport offset changes. Device cause and acceptance remain unverified. |
| December 11 follow-up on physical v0.13 testing, KB-04, KB-18, CTL-02 and A11Y-10/14/16 | Product owner reported substantial improvement and approved three remaining nonblocking refinements. Retrospective letter replacement is a shared requirement for PP Lab and future consumers, including Vocab Vortex. | v0.14 also addresses cramped tutorial spacing and the intermittent Worksheet compact footer gap. Device verification and explicit owner acceptance remain pending. |
| December 11 physical v0.14 follow-up, KB-04 and KB-18 | Both exits from retrospective editing are approved shared behavior for PP Lab and future keyboard consumers. The owner reported Worksheet practice, its results footer, tutorial spacing and letter replacement acceptable. | v0.15 adds the two editing transitions and Targeted Recall visibility coverage. Chrome for iOS verification of v0.15 remains pending. |
| December 10 Quick Greek feedback review, DP-17, INT-23–25, UXW-17 and GOV-07 | Approved Quick Greek refinement. Potentially transferable pattern. Platform wording is proposed, with IDs unchanged. | Implemented in Quick Greek. Audit educational feedback elsewhere only after approval. Deployment and physical-device verification pending. |
| December 10 product direction, NAV-11, INT-36, UXW-19–20, GOV-09–13 | Approved strategy for integrated Quick Greek capabilities, persistent shared vocabulary and context-aware refinement. Personalized practice remains exploratory. | No implementation. Resolve content eligibility, nomenclature, architecture, session lifecycle and Vocab Vortex boundaries. Consider Mega Kleos and review UXW-19–20 without automatically changing them. |

## Instructor Discussion and Permissions

The product owner reported a December 10 discussion with Dr. Daniel Vorhis. He indicated that general Greek grammar and teaching concepts are not proprietary. He permits sharing individual sample sentences and grading expectations for development and methodological alignment, including examples of acceptable and unacceptable answers. He does not permit uploading full instructor-created assignments, exams or assessments for AI reference. Keep instructor-created material to the minimum explicitly permitted, protect restricted material, and obtain separate permission before publication or distribution. This record contains no instructional examples or assignments.

Dr. Vorhis offered time in the first Spring 2027 class to introduce the platform. The agreed next step is to provide the website for his own testing and feedback first. Classroom sharing depends on his comfort with the platform. Student use remains optional supplemental practice. He also expressed interest in understanding AI’s role as development progresses.

Under GOV-01 through GOV-08, this discussion records limited development permission and interest. Formal academic validation, comprehensive module review, institutional endorsement, blanket content permission and final classroom distribution approval remain unestablished. Syntax Lab restrictions still apply.


## Vocab Vortex Initial Integration

The approved v0.1 direction prioritizes immediate practice while preserving an independent active vocabulary pool, temporary additions, effective targets and mode preferences. The illustrative vocabulary resource separates lexical identity, classifications and grammatical attributes, source references, required and alternative forms, missing and unknown slots, and construction-dependent meanings. Context-sensitive filters prioritize relevant academic attributes; personalized academic-context preferences remain deferred.

The initial grading rules cover independent Greek spelling and mark settings, supported diphthong placement, explicit missing principal parts, conservative English grading, case–meaning association and component-specific feedback. The rules apply to Vocab Vortex. Broader adoption, shared lexical migration and replacement of PP Lab definition self-assessment require separate approval. The platform educational feedback clarification is approved in INT-23–25 and UXW-17.

The accepted PP Lab v0.15 keyboard is the integration baseline. Its oversized End target remains functional; the intermittent scroll bounce with the keyboard open remains unresolved. Treat contextual dismissal as future shared exploration. Keep PP Lab definition grading and Quick Greek feedback follow-up in the outstanding cross-module review, without folding those changes into this release. Record the original Vocab Vortex acceptance fixture reconciliation and Chrome for iOS verification separately from implementation and deployment.


## Initial branded release

Option B includes Principal Parts Lab and Quick Greek. Vocab Vortex remains outside the public artifact until it passes its own alignment, session recovery and verification gates. The owner accepts the existing keyboard Clear/Undo gap for this release only. Track the outstanding correction under KB-17 and REC-02. A new domain starts with fresh browser-local storage. Preserve existing origin data and in-app behavior. The current Pages deployment remains in place until the owner authorizes transition. Keep Syntax Lab outside builds and previews.


## Option B corrective component adoption

The branded release applies the existing approved shared treatments within practice modules. Principal Parts Lab exposes its existing tutorial in the header. Quick Greek opens that tutorial in a separate tab, keeping active practice available in its original tab. Review feedback retains existing scoring, accepted answers and definition self-assessment. The revised visual fields and actions do not change parsing rules, Reveal sorting, results behavior, keyboard editing or the initial-release Clear/Undo exception. Device and student-sharing acceptance remain separate.

## Stage 01 visual foundations

The owner authorized restoring the accepted Foundation Reference and Component Checkpoint assignments in Principal Parts Lab and Quick Greek. [Visual Design System](visual-design.md#stage-01-foundation-references) records the applicable VIS-01–14 references. Ordinary selection uses a neutral surface and preserves its non-color cues. Semantic evaluation, reference and brand treatments retain their distinct roles.

The local reference gallery uses the production foundation stylesheet and appearance controller. It remains outside the release allowlist. Stage 01 owner acceptance authorized Stage 02 implementation. Stage 03 requires Stage 02 owner acceptance. The temporary KB-17 and REC-02 Clear/Undo exception and existing behavior deferrals carry forward. Physical-device acceptance remains outstanding for the candidate.

## Stage 02 controls

Principal Parts Lab and Quick Greek adopt shared choice marks, action treatments and evaluation cues through the production foundation stylesheet. The gallery exercises the same styles with native selections, bulk operations and joined binary segments. Principal Parts Lab uses joined settings for Shuffle and Identify Principal Parts. Reveal Cards retains its existing classification actions and swipe behavior. A separate Card Sorting preference is deferred in Future Exploration. Classification remains neutral self-assessment.

Vocab Vortex remains a future consumer. Review its collection bulk actions, topic modes, session launch and answer evaluation against these families when its integration is authorized. The existing production appearance button remains in place pending Stage 03. The current keyboard, Clear/Undo exception and PP Lab viewport and intermittent scroll-bounce observations carry forward. Physical-device and VoiceOver verification remain open.

## Stage 02R reference preservation

The development-only design reference library indexes the recovered foundations, component decisions and PP Lab compositions, with checksums and approval scope. PP Lab grading now uses the existing option spacing reference and adds internal label padding. A divider groups Grading within Configure Mode while preserving the disclosure and Start Practice behavior. This is a standards-based implementation treatment; original prototype assets remain missing.

The 08D review composition and viewport investigation remain separate follow-ups. The provisional 08B keyboard behavior, temporary Clear/Undo exception, deferred Card Sorting and outstanding physical-device and VoiceOver checks carry forward.

## Stage 02R-B configuration reconciliation

The owner accepted the deployed Stage 02R spacing correction following physical-device review. Overall 08A composition fidelity remains open. Recovered static screenshots support standalone disclosure headers and a common content alignment in PP Lab. These are potential reusable patterns after PP Lab verification and separate adoption review. Joined binary controls already apply under SEL-04. Quick Greek and Vocab Vortex receive no configuration adoption authorization from this record. Stage 03 remains paused.

The Stage 02R-B candidate adopts standalone disclosure headers and common alignment in PP Lab, with independent saved-set controls and shared joined binary treatment. Worksheet and answer key still print together pending separate interaction decisions. Shared disclosure adoption in other modules requires separate scope review. Consult the development evidence inventory for matching production captures and current exceptions.

### Gamma favicon delivery

The owner approved the Georgia lowercase gamma with a separate copper stroke as the preferred favicon, subject to legibility. The stroke is a brand element. The plain gamma is the visual fallback. The portable preferred design uses navy `#14283F` and copper `#D39568`. These brand colors serve a different role from functional state colors in the visual standards.

The student artifact, handbook and independent Studio use the preferred SVG with PNG and ICO format fallbacks. The Apple Touch Icon repeats the preferred mark. Exact source, asset checksums, the comparison to Georgia and the pending approval of the generated revision are recorded in the development reference library under `LGG-CMP-BRAND-FAVICON/r01`. [Owner decision](https://github.com/beethovenday/lets-get-greeky/pull/22#issuecomment-7758314948)

### Configuration preference reference r02

Use the four SEL-04 treatments according to the control’s purpose. The Studio r02 reference demonstrates compact joined binary settings, separate named and independent preference options, and unchanged ordinary selection markers. PP Lab, Quick Greek and Vocab Vortex adoption requires its applicable implementation authorization. [Treatment approval](https://github.com/beethovenday/lets-get-greeky/pull/22#issuecomment-7759071847) · [Geometry approval](https://github.com/beethovenday/lets-get-greeky/pull/22#issuecomment-7759336908)

### Results and Review reference

The compact FLD-07 trailing label and below-field fallback apply to reviewed values only. The anchored picker, neutral review filters and viewport-dependent repetition actions may transfer to other modules after contextual verification and separate authorization. [Approved 08D scope](https://github.com/beethovenday/lets-get-greeky/issues/30)

08D r02 recovers one trigger for nonmodal review pickers, a semantic review-filter name without visible duplication, and a single Practice Options disclosure. Preserve hidden group labels and current selections. Explore shared empty-state entry conditions separately before adoption across modules. [Owner review](https://github.com/beethovenday/lets-get-greeky/issues/32)

### PP Lab Student Preview

PP Lab adopts the accepted r02 keyboard, configuration preferences and Results and Review compositions. Quick Greek remains a regression consumer only. Maintain the grouping and session contracts while transferring component designs. Device and VoiceOver checks and the student-sharing gate remain outstanding.

### PP Lab v0.20.1 approved references

Answer Fields r02 is the canonical component reference for editable and reviewed field states. Keyboard and Answer Field r04 documents the same rules in the keyboard composition. Multiple Accents r03 specifies the stored preference and effective override for Require Exact Accents. Exact reference approval does not close native iOS marked-consonant positioning, hardware-keyboard label focus, VoiceOver, or existing viewport and user-testing items.

### Libertinus Brand Identity r05 exact acceptance

The owner confirmed the live Studio review and approved the exact Brand Identity r05 family and its seven catalog views. The approval records bind the decision to the unchanged r05 seal in the source merge and isolated publication. The [verified Studio publication](https://github.com/beethovenday/lets-get-greeky/actions/runs/50442714659) and [reviewed source](https://github.com/beethovenday/lets-get-greeky/pull/95) document the reviewed build. Existing Georgia holds and the student favicon remain in force. Treat native icon checks, implementation adoption, minimum sizes and clear space beyond the reviewed specimens as separate decisions.
