# Quick Greek

The [full Quick Greek specification](../../quick-greek/README.md) remains with the module. It covers approved and proposed work, mechanics, reinforcement, linguistic scope, architecture, and testing. The v1.0 module summary confirms those mechanics and does not replace their detailed specification.

The earlier shared standards also specify plausible curriculum-aligned distractors, stationary controls during feedback, deferred grading on explicit submission where offered, expected and remaining answer counts independent of feedback, and feedback tied to the active or completed slot. Keep the usual grammatical ordering, including full-width case rows, and keep validation alongside the primary action in long configurations. Consult the [interaction](../standards/interaction-patterns.md), [selection](../standards/components.md#sel-01), and [terminology](../standards/ux-writing.md) standards when changing these behaviors.

The full specification also records approved future Light and Dark appearance and proposed System selection and shared theme architecture. See the [approved future appearance requirement](../standards/visual-design.md#approved-future-appearance) for its v1.0 status.

## December 10 Decisions

Quick Greek v0.5.2 reduces repetitive success explanations and uses concise, answer-specific feedback where it adds value. Retain the expected and remaining answer counts, application guidance and reinforcement. The exercise explains evaluated answers without general analytical procedures. The broader wording remains a [platform proposal](../standards/future-exploration.md#proposed-educational-feedback-clarification).

The approved direction is for Quick Greek to become the broad practice entry point. Dedicated modules continue to offer specialized practice. The [approved strategic direction](../standards/future-exploration.md#approved-strategy-for-integrated-practice) and shared vocabulary model are future work. The December 10 landing prototypes and broader parsing changes remain deferred.

After deployment, verify v0.5.2 on Chrome for iOS. Try one correct and incorrect answer for each mechanic, then leave and return to a partially completed multi-answer parsing. Check that feedback remains near the response and that progress and interaction guidance remain visible at enlarged text sizes.

## Practice Scope Strategy

[DP-21](../standards/design-principles.md#dp-21) and [INT-39](../standards/interaction-patterns.md#int-39) guide future general practice. Preserve existing topic and mechanic compatibility and all legitimate parsing analyses. Shared vocabulary and grammatical scope must eventually consider eligibility across the complete task. Shared content, persistence, defaults and interface remain open.

## Initial homepage entry — approved future release behavior

The owner approved [approved homepage Launch and Resume behavior](../standards/future-exploration.md#initial-homepage-quick-greek-launch-and-resume--owner-approved-behavior-2026-12-18): Launch explicitly begins standard default continuous mixed practice, not the last-used customization; Resume replaces Launch when a recoverable unfinished session exists; Explore and global navigation open the landing without starting. Existing module methods and saved configuration remain intact. Validate compatible content and confirm replacement before discarding work. Current in-memory session handling is an unresolved release gate, not authorization for a new persistence architecture or evidence of cross-page recovery. The approved contract remains pending separate implementation and staging verification.

## Student-staging session recovery prerequisite (owner authorized)

See [the scoped authorization](../standards/future-exploration.md#student-staging-prerequisite-authorizations-2026-12-18). Preserve existing active Quick Greek session state across same-tab ordinary navigation, including landing returns and applicable reload, with exact Resume, explicit replacement confirmation and safe failure handling. Existing implementation remains documented as in-memory until verified changes land; no account, cross-device sync, broader data architecture or grading changes are authorized. Tests and owner staging acceptance remain separate.

## Stage 02 controls

Topic and question-type groups retain independent selections and explicit Select All and Clear All actions. Question choices keep their established evaluation timing and grading. Leading markers represent selection and trailing checks or crosses represent academic evaluation.
