# Quality & Governance

[Product Standards Index](README.md)

#### GOV-01

Respect instructor materials, third-party IP and permissions.
#### GOV-02

Distinguish original, instructor-derived and published content.
#### GOV-03

Do not assume reproduction/distribution permission.
#### GOV-04

Curated verifiable instructional content.
#### GOV-05

Distinguish AI-assisted development from AI-generated instructional content.
#### GOV-06

No unverified academic review or instructor approval claims.
#### GOV-07

Instructor alignment includes terminology, structure, reasoning, granularity and feedback.
#### GOV-08

Acknowledge uncertainty, ambiguity and editorial variation.
#### GOV-09

Separate content, presentation, session state and grading logic.
#### GOV-10

Reuse genuinely shared components.
#### GOV-11

Favor iterative development over premature complexity. Keep each release focused on its authorized objective. Before new exploration, check outstanding issues and record which need attention, which can wait and which require a separate decision.
#### GOV-12

Preserve approved functionality; prevent regressions.
#### GOV-13

Identify dependencies, conflicts and unresolved requirements. Before substantive design or implementation, consult current standards, module requirements, applicable design-reference records, approval provenance and superseding decisions. Apply later approved component decisions to conflicting component treatments in earlier compositions and retain the rest of the applicable composition. Disclose missing evidence before review and keep unverified details open. Record potential cross-module applicability without treating it as authorization to deploy a change elsewhere. Include an explicit owner-reviewed Studio publication request for any merge intended to publish the Studio. [Approved Design Studio workflow](https://github.com/beethovenday/lets-get-greeky/blob/main/dev/design-reference/studio/LGG-DS-Workflow-2026-12-15-r01.md).
#### GOV-14

Maintain technical and product documentation. Every application-changing release increments the applicable application version, displays it from one authoritative source, and records the included changes under that version in the application changelog. Standards have separate versioning. Documentation-only changes need no application bump.
#### GOV-15

Acceptance criteria and regression tests. Before owner review, verify the production implementation against applicable component and composed-experience references. An isolated component gallery verifies its specimens only. Verify the application version and changelog before merging an application release. After deployment, verify the displayed build version before physical-device testing. Automate release consistency checks where practical. For a Studio publication request, verify the staged artifact before push and verify the exact live build independently afterward. [Approved Design Studio workflow](https://github.com/beethovenday/lets-get-greeky/blob/main/dev/design-reference/studio/LGG-DS-Workflow-2026-12-15-r01.md).
#### GOV-16

Observed behavior as well as reported preferences.
#### GOV-17

Distinguish interface confusion from knowledge gaps.
#### GOV-18

Track visual-treatment approval, exact sealed revision acceptance, implementation, publication, verification and owner acceptance separately. An owner merge authorizes the Studio publication recorded in its request. Live verification and physical-device acceptance remain separate from that merge. Record simulation and physical-device evidence separately. [Approved Design Studio workflow](https://github.com/beethovenday/lets-get-greeky/blob/main/dev/design-reference/studio/LGG-DS-Workflow-2026-12-15-r01.md).
#### GOV-19

Verify shared changes across affected modules.
#### GOV-20

No unverified implementation, test, deployment or compliance claims.

#### GOV-21

For unrestricted modules, implement on a development branch, run automated and regression checks, and open a standard GitHub pull request for product-owner review and merge. Until the owner approves transition, retain the existing GitHub Pages workflow. After separately authorized setup and verified cutover, deploy the allowlisted public artifact through Amplify from owner-authorized merges to main. Keep restricted branches outside public builds and previews. The product owner tests the deployed app on physical devices, and follow-up findings go through new pull requests. Ordinary iterations require no protected Cloud preview or preview-specific sign-in. Use protected previews when explicitly requested by the product owner or required by approved module-specific restrictions. Preserve all Syntax Lab access restrictions and keep its restricted instructional content outside public artifacts.

Product owner controls approvals. Exploratory, proposed, approved, superseded and rejected describe decision status; implemented, deployed and verified are separate evidence dimensions. GitHub becomes authoritative after integration. Stable IDs, rationale, exceptions and revision history; module docs reference shared standards. Implementation decisions do not automatically become standards. Identify conflicts before proceeding. ChatGPT for exploration and requirements; Codex for repository work and verification.
