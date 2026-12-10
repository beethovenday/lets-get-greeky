# Principal Parts Lab

See the root README for historical v0.10 integration notes. This entry records current approved module requirements.

## Approved Module Summary

Practice Modes shows Target Verbs above the four mode choices, with Configure Mode and Start Practice below. Target Verbs summarizes effective verbs, principal parts and definition applicability. Keep independent controls for verb selection, parts, saved study sets, printing and the answer key. Mode selection never starts a session. A different mode collapses Configure Mode while preserving Target Verbs disclosure state and applicable preferences. Communicate unavailable selections without clearing them.

Reveal Cards, Worksheet, Targeted Recall and Reverse Recall retain their study mechanics. Worksheet has One Verb at a Time and Full Worksheet. Reveal Cards uses optional Still Learning and Got It classifications, with button and swipe equivalence and no mastery claim. Default assessed grading requires correct breathing and an accent attempt. Reveal Cards hides objective grading controls. Definitions are self-assessed against references and excluded from objective scoring. Incomplete submission preserves direct review, continued practice and intentional submission.

## Retained Requirements

- Principal parts are case-insensitive. Optional macrons and breves do not affect grading. No PP inserts an em dash and advances the applicable field without submission.
- Freeze the current Reveal Cards sequence while classifying. Preserve group study, Reveal All, Hide All, reset and inline help with remembered dismissal.
- Focused results review uses one verb for Worksheet, one question for Targeted or Reverse Recall, and one card for Reveal Cards. Summarize objective outcomes separately from missed verbs. Reveal Cards reports classifications. Worksheet Review Missed retains the other answers belonging to an eligible verb.
- Practice Missed retries each eligible verb once, including assessed unanswered items and self-assessed missed definitions. Use the original mode, parts and applicable configuration. Apply existing question generation to a narrowed verb set. Restart Full Set retains the original target snapshot across repeated retries.
- Provide compact next-round actions during review and full actions at the end. After deployment, the product owner verifies adjacent Greek labels, the compact-to-full action transition, focus, safe areas and enlarged text on a physical iPhone in Chrome for iOS. Safari for iOS is a separate compatibility target.
- Objective definition grading is deferred. It depends on shared vocabulary entries with Vocab Vortex, instructor guidance, and approved handling of synonyms, multiple glosses, formatting, spelling tolerance and additional meanings. Continue self-assessment in the interim.

See the [platform standards](../standards/README.md) and [integration findings](../standards/integration-notes.md).

## Post-Deployment Verification

1. In Chrome for iOS, open the [deployed PP Lab](https://beethovenday.github.io/lets-get-greeky/). Find Target Verbs before selecting a mode. Change modes with both disclosures open and confirm that only Configure Mode collapses. Check that switching back restores configuration and applicable targets.
2. In Worksheet, select at least two verbs and two principal parts. Submit one incorrect response and leave another unanswered. Check response counts, Review Missed with surrounding answers, adjacent labels with long Greek, and boundary and direct navigation.
3. Toggle Definition Missed and switch between filters. Retry, check that each missed verb contributes all applicable fields, retry again, and restart the original full set.
4. Scroll through results in portrait and landscape with browser controls expanded and collapsed. Check that compact actions give way to full actions, that no tap target is hidden, and that focus survives the transition. Repeat with enlarged text and VoiceOver. Check More in rounds with and without misses.
5. Try No PP, native Definition entry, incomplete-submission recovery, Reveal All and Hide All, and both Reveal classifications. In Reveal Cards, verify that ending the study sequence provides classification-based review, group study and reset.
6. Open the [deployed handbook](https://beethovenday.github.io/lets-get-greeky/standards/) and find the new IDs. Record the browser, iOS version, and any viewport, accessory bar, or scrolling differences. Verify Safari for iOS separately when doing compatibility testing.
