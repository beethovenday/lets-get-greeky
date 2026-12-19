# Principal Parts Lab

See the root README for historical v0.10 integration notes. This entry records current approved module requirements.

## Approved Module Summary

Practice Modes shows Target Verbs above the four mode choices, with Configure Mode and Start Practice below. Target Verbs summarizes effective verbs, principal parts and definition applicability. Keep independent controls for verb selection, parts, saved study sets, printing and the answer key. Mode selection never starts a session. A different mode collapses Configure Mode while preserving Target Verbs disclosure state and applicable preferences. Communicate unavailable selections without clearing them.

Reveal Cards, Worksheet, Targeted Recall and Reverse Recall retain their study mechanics. Worksheet has One Verb at a Time and Full Worksheet. Reveal Cards uses optional Still Learning and Got It classifications, with button and swipe equivalence and no mastery claim. Default assessed grading requires correct breathing and an accent attempt. Reveal Cards hides objective grading controls. Definitions are self-assessed against references and excluded from objective scoring. Incomplete submission preserves direct review, continued practice and intentional submission.

The [shared practice scope strategy](../standards/interaction-patterns.md#int-39) treats lexical and grammatical eligibility independently. Preserve independent selection of verbs and principal parts. Any future reuse of Reverse Recall requires separate academic and integration review.

## Retained Requirements

- Principal parts are case-insensitive. Optional macrons and breves do not affect grading. No PP inserts an em dash and advances only to a subsequent field in the same item without submission.
- Freeze the current Reveal Cards sequence while classifying. Preserve group study, Reveal All, Hide All, reset and inline help with remembered dismissal.
- Focused results review uses one lexical verb for all assessed modes, and one card for Reveal Cards. Show summary and next-round actions first with detailed review collapsed. Show objective accuracy, three counts, separate Correct and Missed verb counts, and a principal-parts breakdown. The flanking controls and central picker preserve direct and sequential selection, filters and position. Reveal Cards reports classifications. Missed Verbs retains the other answers belonging to an eligible verb.
- Practice Missed retries each eligible verb once, including assessed unanswered items and self-assessed missed definitions. Use the original mode, parts and applicable configuration. Apply existing question generation to a narrowed verb set. Restart Full Set retains the original target snapshot across repeated retries.
- Provide compact next-round actions during open review when the full actions are out of view and adequate height remains. Provide one Practice Options disclosure and full actions at the end. After deployment, the product owner verifies adjacent Greek labels, the compact-to-full action transition, focus, safe areas and enlarged text on a physical iPhone in Chrome for iOS. Safari for iOS is a separate compatibility target.
- Objective definition grading is deferred. It depends on shared vocabulary entries with Vocab Vortex, instructor guidance, and approved handling of synonyms, multiple glosses, formatting, spelling tolerance and additional meanings. Continue self-assessment in the interim.

- Targeted Recall shows the 1st PP and asks for a labeled individual PP. Reverse Recall shows an available non-first form and asks for the 1st PP without revealing the source slot. Both modes use one question at a time, generate the round before practice, and shuffle the complete question list when enabled. Worksheet alone has a presentation preference.
- Reverse Recall offers Identify Principal Parts, off by default. When enabled, 1st PP recall and one ordinal selection contribute independent assessed responses. Keep both responses through navigation, count partial answers individually, and send Review Unanswered to the first missing input or selection. The keyboard leads to identification before leaving the question. Results reconcile separate recall and identification scores with the overall breakdown.
- Identification accepts all positions supported by the curated forms for the lexical verb, including an equivalent form in an unselected slot. Collapse indistinguishable prompts within a verb. Skip forms shared by multiple lexical verbs and explain the exclusion in setup. Do not derive additional forms from grading tolerances or conjecture. Present the given form and both evaluations together, with accepted ordinal alternatives when applicable.
- Recall review groups all responses by lexical verb and presents principal parts in canonical order. Either missed response qualifies the verb for a repeat round covering the originally targeted applicable parts.

- No PP stays on a single-field Targeted Recall question. Deliberate Next changes items or moves to native Definition or Reverse Recall identification. The final applicable assessed action is Submit. Incomplete submission keeps review, continuation and deliberate submission available.
- Keep ordinal identification controls on one row when space permits. Reflow for narrow screens and text enlargement while preserving order, selection cues, and touch target sizes. Put compatibility guidance inside Target Verbs next to the affected controls.
- Dismissing the in-progress reminder leaves Resume Previous Session near Start Practice. Preserve the original running session configuration and responses. Starting any replacement session requires confirmation even after dismissal. Reminder dismissal lasts as long as the in-memory session.

- Default Multiple Accents to Off for Greek answer fields. Honor the stored setting under Require an Attempt and Ignore Accents; Require Exact Accents for the active session forces effective On while preserving the stored setting. Keep single-accent editing in the isolated-word keyboard tutorial. Moving an accent affects only the current word during a deliberate edit. Preserve unrelated marks and allow learning errors under KB-07 and KB-09.

- Keep a single solid copper active-answer boundary regardless of dock visibility and retain the label focus cue. Tutorial preview stays neutral and Expected/Reference alone use dashed borders. Keep keyboard ownership during transitions to another Greek answer. Recheck active-field visibility when the Greek dock moves with the visual viewport. Apply input-method changes only when the next interaction requires them. Verify the displayed build and its versioned keyboard request before using it for shared-component acceptance.

- A Greek letter key replaces an explicitly selected retrospective letter, retaining its marks and selection. The four-step tutorial uses responsive spacing and preserves the underlying practice session. Worksheet review keeps compact actions aligned with the visible viewport until full actions take over.

See the [platform standards](../standards/README.md) and [integration findings](../standards/integration-notes.md).

## Approved 08D results and review reference

The summary keeps Review Answers or Review Cards collapsed initially. Show objective response accuracy separately from lexical correct and missed counts. Definitions remain excluded from objective accuracy. Group assessed principal parts by ordinal and include unanswered responses in denominators. Maintain separate Reverse Recall recall and identification breakdowns. Reveal Cards uses neutral classifications and an Unsorted count, with no objective score.

Use one anchored direct picker with flanking previous and next controls. Use the same picker trigger to open and close. Filters indicate visible counts and retain an accessible group name without a visible legend. Picker options have no individual position counters. Filters retain the current eligible item and preserve unrelated surrounding responses and retry eligibility. Compact review rows follow FLD-07 for Expected and Reference labels. Definition Missed stays a student-controlled checkbox.

Keep Practice Options as one disclosure in natural flow. Its expanded content presents the applicable repeat-this-round action, the Select Verbs to Repeat group and the Repeat Selected Verbs action directly. Preserve selected verbs on collapse. Keep full repetition controls initially and at the end. Compact actions appear during review when the full actions are outside the visible viewport and space permits. Preserve each existing action, original full-set snapshot and eligible targets. Omit tertiary return actions only where the main return destination is reliably discoverable and accessible. Exact Studio revision acceptance and application adoption are separate. [Approval and scope](https://github.com/beethovenday/lets-get-greeky/issues/30)

## Post-Deployment Verification

1. In Chrome for iOS, open the [deployed PP Lab](https://beethovenday.github.io/lets-get-greeky/). Find Target Verbs before selecting a mode. Change modes with both disclosures open and confirm that only Configure Mode collapses. Check that switching back restores configuration and applicable targets.
2. In Worksheet, select at least two verbs and two principal parts. Submit one incorrect response and leave another unanswered. Check response counts, Missed Verbs with surrounding answers, adjacent labels with long Greek, and boundary and direct navigation.
3. Toggle Definition Missed and switch between filters. Retry, check that each missed verb contributes all applicable fields, retry again, and restart the original full set.
4. Scroll through results in portrait and landscape with browser controls expanded and collapsed. Check that compact actions give way to full actions, that no tap target is hidden, and that focus survives the transition. Repeat with enlarged text and VoiceOver. Check More in rounds with and without misses.
5. Try No PP, native Definition entry, incomplete-submission recovery, Reveal All and Hide All, and both Reveal classifications. In Reveal Cards, verify that ending the study sequence provides classification-based review, group study and reset.
6. Open the [deployed handbook](https://beethovenday.github.io/lets-get-greeky/standards/) and find the new IDs. Record the browser, iOS version, and any viewport, accessory bar, or scrolling differences. Verify Safari for iOS separately when doing compatibility testing.

7. Practice both recall modes with one and several verbs. Check Greek prompt prominence, field labels, navigation, keyboard advancement, No PP behavior, saved Worksheet presentation and reshuffling between rounds.
8. Enable Identify Principal Parts in Reverse Recall. Leave either response blank, review the unanswered response, and confirm that the keyboard dismisses before focusing ordinal controls. Verify selection at narrow widths and enlarged text, with VoiceOver and external keyboard where available. Confirm per-verb response breakdowns, retry on either missed response, and full-set restart.

## Implementation and Automated Coverage

The current illustrative data has 10 verbs, 45 distinct available PP2–PP6 forms, and five absent slots. It has no repeated visible forms across slots or verbs, and its entries are single strings. Synthetic tests cover multiple curated forms, shared slots and cross-verb collisions without changing instructional data. Duplicate detection uses the keyboard's Unicode normalization for the displayed form. Accent and breathing preferences continue to govern Greek responses only.

The identification preference uses the existing setup record with a default of off when the key is absent. A round snapshots it at start, so changing configuration while paused affects future sessions. Existing study sets, history entries and the Worksheet presentation key remain readable. Unfinished rounds retain the existing in-page resume behavior. The application does not currently save unfinished rounds across reloads.

Run `tests/pp-lab-recall.browser.cjs` with the browser test environment documented in the root README. It covers generation, stable navigation, response counts, ambiguity safeguards, mode-specific keyboard behavior, canonical review and repeat practice. Physical-device acceptance remains separate.

For v0.11, first verify the displayed version. Try consecutive No PP actions including the final question, ordinal row reflow, mode changes with Target Verbs collapsed and expanded, and reminder dismissal followed by canceled replacement and resume.

For v0.12, verify the version and move the acute from υ to ω in λύω. Check that another word and any breathing or iota subscript stay intact. Repeat in Worksheet, Targeted Recall and Reverse Recall. Check the tutorial, keyboard focus, and No PP progression.

## v0.13 Keyboard Stabilization

The product owner did not accept v0.12 following December 11 testing on a physical iPhone. Reported failures included continued accent accumulation, interrupted keyboard progression, unnecessary dismissal and reopening, and poorer viewport stability and control visibility. Retrospective selection and cursor behavior were verification targets rather than separately established device defects.

A browser reproduction served v0.12 HTML with the v0.11 keyboard script. The old constructor ignored the new single-accent option, producing λύώ instead of λυώ. Matching v0.12 files moved the accent correctly in the same test. The phone’s asset versions were not captured. The consolidation changed only the Lab boot configuration and shared mark handling. It did not replace the Lab’s progression handlers. The correction closes the reproducible mixed-version path, consolidates edit notifications, guards against incidental focus changes during Greek-to-Greek card replacement, and checks visibility when the viewport offset changes. The host no longer requests forced alignment on every edit.

Earlier automated runs served matching assets, checked final focus, and covered selected dock visibility transitions. They did not exercise a stale asset URL, intermediate focus during card replacement, or a viewport offset change without a resize. The corrective browser tests add those checks. The desktop browser’s mobile emulation cannot establish the cause or resolution of the reported iPhone viewport behavior.

After deployment, verify v0.13 in Chrome for iOS, including a normal refresh from a previously loaded build. Move the acute in λύω and confirm unrelated diacritics, other words, and cursor selection are preserved. In Worksheet, try consecutive Greek fields and the transition to Definition. In Targeted Recall, try consecutive No PP actions and the final field without submitting. In Reverse Recall, test Greek-to-Greek progression and the optional identification transition. Open and dismiss the keyboard, replay the tutorial, and verify field and control visibility as browser bars, orientation and text size change. Confirm return and resume preserve answers. Vocab Vortex implementation remains gated on separate product-owner acceptance and handoff.

## v0.14 Pre-Vocab Vortex Verification

The product owner reported substantial improvement in v0.13 and approved three remaining nonblocking refinements. The tutorial used compact fixed spacing on all viewports. Worksheet’s action switching read the visual viewport, while its fixed dock position used a separate boundary and did not react to offset-only visual-viewport events. A browser fixture reproduces that geometry mismatch. The exact iPhone browser-toolbar sequence still needs physical verification.

After deployment, verify v0.14 in Chrome for iOS. Replace a marked letter and edit its diacritics without reselecting it, then place the caret directly and confirm ordinary insertion. Replay all four tutorial steps at regular and enlarged text sizes and rotate the device. In Worksheet results, expand and collapse browser controls while scrolling and check the dock boundary, More and the transition to full actions. Check Greek input progression, No PP, native Definition input and session resumption again. Record physical verification and explicit owner acceptance separately. Vocab Vortex requires a later handoff.


## v0.15 Editing Transitions and Targeted Recall

The product owner reported that v0.14 Worksheet practice, the Worksheet results footer, tutorial spacing and selected-letter replacement were acceptable. Targeted Recall still showed viewport instability, and retrospective letter selection interfered with ordinary caret editing. The owner observed one transient scroll bounce that could not be reproduced.

PP Lab distinguishes explicit strip selection from the ordinary caret used to apply diacritics. Direct field interaction exits retrospective editing without moving the caret on the student’s behalf. The strip’s end target exits retrospective editing and moves the caret to the end without changing the answer. The target stays available beside long, horizontally scrollable answers.

In a short visual viewport, the keyboard could leave too little space to fit an enlarged Targeted Recall input, so the visibility adjustment stopped before scrolling it into view. The Targeted Recall keyboard now reserves space for the active answer before measuring the dock. This geometry is browser-tested with synthetic visual viewport changes. The exact Chrome for iOS toolbar behavior and the transient bounce remain unverified.

After deployment, verify both exits with long marked answers in Chrome for iOS. Check ordinary selection, insertion and Backspace, then advance through consecutive Targeted Recall questions with Next and No PP as the browser toolbar expands or collapses. Confirm that the final key does not submit and that native Definition and Reverse Recall identification transitions remain usable. Record physical verification and owner acceptance separately.

## Student-staging session recovery and setup-only entry prerequisite (owner authorized)

See [the scoped authorization](../standards/future-exploration.md#student-staging-prerequisite-authorizations-2026-12-18). Preserve active PP Lab rounds, all responses and applicable temporary classifications, position, configuration, results/review, and original work through same-tab ordinary navigation and applicable reload. Authorize setup-only direct entry for Reveal Cards, Worksheet, Targeted Recall and Reverse Recall; no implicit launch, replacement, reset, grading or submission. Preserve existing in-progress reminder, Resume Previous Session, replacement confirmation, keyboard, grading, printing and review. No accounts, cross-device sync or broader architecture. Existing in-memory implementation remains current until verified changes land; tests and owner staging acceptance are separate.

## Stage 02 controls

Mode, target, ordinal and review choices use the shared selection treatments. Shuffle and Identify Principal Parts use the joined On/Off control and retain their existing preferences. Still Learning and Got It remain neutral classifications. A separate Card Sorting preference is deferred. Still Learning, Got It and swipe classification remain available.

### Stage 02R setup verification

Grading retains its own disclosure within Configure Mode. Its radio choices use the shared option spacing reference, padded labels and stable selected boundaries. Verify this in the actual module with narrow and enlarged layouts. Start Practice retains its existing placement, validation and session-replacement behavior.

### Stage 02R-B configuration composition

Bordered disclosure headers and their expanded content share a common column. Target Verbs owns independent Verb Selection, Principal Parts and Saved Study Sets disclosures. The existing combined worksheet and answer-key print action remains available. Worksheet Presentation shows both named choices directly while retaining existing stored values and defaults. Shuffle, Identify Principal Parts and Require Correct Breathing use joined On/Off controls where applicable. Mode configuration exposes the existing three accent policies, descriptions and grading reset. Reveal Cards hides objective grading.

Start Practice spans the configuration column and retains sticky placement, explicit launch and recovery behavior. Verify focus and validation visibility on physical devices before acceptance. Separate print destinations, viewport behavior and Stage 03 remain under separate review.
