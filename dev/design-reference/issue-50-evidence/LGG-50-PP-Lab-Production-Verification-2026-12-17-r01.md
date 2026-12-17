# PP Lab Student Preview v0.20.0

## Authority and scope

[Issue #50](https://github.com/beethovenday/lets-get-greeky/issues/50) authorizes PP Lab adoption of the three exact Studio references. [PR #51](https://github.com/beethovenday/lets-get-greeky/pull/51) independently records acceptance for keyboard r02 and all nine views with source, publication and evidence digests. Merge that approval PR first. The app diff contains no Studio publication request and leaves the Studio seals unchanged.

The implementation applies the accepted keyboard to actual PP Lab fields and practice. It retains the existing setup composition from Stage 02R-B and changes the named accent preferences to the accepted separated, copper-selected treatment. It retains combined printing, grading defaults, settings persistence, explicit launch, unfinished-session confirmation and original retry snapshots. It uses an optional Results and Review disclosure and the direct picker, compact response rows, separate objective and verb outcomes, and bounded next-round actions. PR #21 was a historical comparison point. Current accepted r02 records and production contracts govern the implementation.

## Comparison evidence

The sixteen matching captures in this directory compare the actual production baseline at `a5492fa` with v0.20.0 at 390 × 844 CSS pixels. The fixture turns Shuffle off and uses synthetic entered responses with the same production target set. Light and Dark captures cover configuration, keyboard, results summary and review. The responsive measurements cover both appearances at 320, 375, 390, 414 and 430 pixels and include 200% text, landscape and desktop. These are browser measurements.

Default size at 390 px in Chromium gave 41 px ordinary Greek keys at 22 px and 44 px mark and Backspace targets. The actual Greek answer was 26 px in a 54 px input with one 1 px active boundary on its outer frame. The selected tile has copper fill and no underline. The applied breathing key uses a copper icon and inset boundary without a decoration bar. Selected text on copper measures 5.67:1 Light and 5.89:1 Dark. The functional control border on the dock measures 3.87:1 Light and 3.35:1 Dark. Results review preserves named visible or programmatic statuses, trailing outcome symbols, and separately labelled neutral reference answers.

## Release gate

1. Merge the approval-only PR, then review and merge the production PR through the normal owner workflow. Check Amplify points to the intended main commit.
2. On the actual site verify displayed `v0.20.0` and request `greek-keyboard.js?v=0.20.0`. Check a warm tab and a fresh tab.
3. On a physical iPhone in Chrome and Safari, exercise Worksheet through a long marked Greek answer, Clear/Undo, same-item No PP, native Definition, explicit Submit, review and repeat. Check Reverse Recall identification, both appearances, toolbar motion, landscape, visual viewport, enlarged text and focus. Test VoiceOver separately.
4. Hold student sharing if those checks reveal a usability or work-preservation blocker. If rollback is required, use an owner-reviewed revert of the production PR and the normal Amplify workflow. Keep the separately accepted Studio record intact.

## Open checks

Chromium CDP still reports Georgia for unmarked Greek and Liberation Serif fallback for the marked ἀ in both the answer and tile on the available system font. No font is bundled or substituted in the brand specification. Confirm rendering on the physical target device and record owner disposition before sharing.

Physical-device and VoiceOver verification, provisional 08B viewport and intermittent scroll bounce, No PP terminology and same-item advancement user testing, Reverse Recall composition, Card Sorting and the other documented deferrals remain open. Student sharing depends on actual-site acceptance. The temporary PP Lab Clear/Undo exception can retire after the installed production behavior is accepted.

## Reproduce verification

Serve the repository with `python3 -m http.server 3000` and set `GREEK_TEST_URL=http://localhost:3000/`. With Playwright available, run the keyboard, PP Lab recall, PP Lab review, foundation and Quick Greek browser suites in `tests/`. Run `node --test tests/*.test.mjs`, `python3 scripts/check-app-release.py`, `python3 scripts/build-handbook.py --check`, and the public packaging check. The public package excludes Studio, development evidence, Vocab Vortex and Syntax Lab. The PP Lab portion of the Quick Greek browser smoke suite uses the new Submit label. Quick Greek runtime is unchanged.

The candidate passed 78 automated model and packaging tests, the keyboard and tutorial suite, PP Lab recall and review suites, the Quick Greek browser suite at 320/375/390/430/1024 px, the four-combination appearance check, and handbook browser checks. A focused 320 px check measured Backspace at 44 × 44 px in both keyboard layouts. Release-version and handbook-freshness checks passed.
