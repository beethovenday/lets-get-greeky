# PP Lab 08D · PR #21 disposition

Current comparison baseline is `d5acc76` (PP Lab v0.20.1 source). The [original report](LGG-08D-Production-Fidelity-2026-12-15-r01.md) and [composition follow-up](LGG-08D-Production-Fidelity-2026-12-15-r02.md) are unchanged Git blobs from PR #21 head `811d359db07d5ae5f070138b55a4f6f4945be68a`. Their claims describe historical candidates. Their referenced renders and recording are separate evidence.

Compare with the [approved r02 specification](studio/revisions/LGG-CMP-RESULTS-REVIEW/r02/LGG-CMP-RESULTS-REVIEW-r02.json). [PR #35](https://github.com/beethovenday/lets-get-greeky/pull/35) recorded approval, [PR #52](https://github.com/beethovenday/lets-get-greeky/pull/52) adopted the composition, and [PR #59](https://github.com/beethovenday/lets-get-greeky/pull/59) refined fidelity. The [PR #59 evidence](issue-58-evidence/LGG-58-PP-Lab-Fidelity-Verification-2026-12-17-r01.md) links the matched browser comparisons and responsive measurements.

| Historical finding | Current disposition |
| --- | --- |
| Summary and breakdown | Present in source. Large objective percentage, outcome bar with neutral unanswered segment, compact counts, separate Correct and Missed verb metrics, and optional part breakdown. Definitions remain excluded from objective accuracy. Reverse Recall identification contributes to its own breakdown row. |
| Native picker and navigation | Replaced by the anchored picker with full navigation width, flanking chevrons, Greek headword and position, guarded boundary actions, trailing outcomes or Reveal classifications, and current-item state. Native iOS picker fit, scrolling, focus return and VoiceOver remain open. |
| Nested response cards and Expected Answer | Compact aligned response rows use Greek typography, trailing evaluation symbols and accessible status. Neutral dashed Expected and Reference fields use the accepted FLD-07 trailing or below-field treatment. Stage 04 remains separate. |
| Definition and Reveal review | Definition Missed remains a self-assessment control distinct from objective scoring. Reveal retains neutral classifications including Unsorted, with one card per review item. |
| Compact and full actions | Source keeps review optional, switches compact/full actions using the visible viewport and dock height, and transfers focus between matching actions where available. Practice Options retains the existing repeat operations. Physical iOS toolbar, safe-area, short-height and VoiceOver verification remains open. |
| Ordering and retry | The current composition preserves lexical grouping and part order, selected review context, filter-independent eligibility and original-target restart. |

The PP Lab review Chromium suite passed on the current source, including both appearances, narrow and enlarged layouts, review geometry, footer and mode-preserving retries. This was browser automation.

No remaining implementation defect from the two historical reports was established by this source and browser review. Native-device fidelity, VoiceOver, and intermittent scroll bounce remain unresolved, as do the identity of the cited scroll recording and the original interactive source. Existing 08A, printing, 08B, Clear/Undo, Card Sorting and Stage 03 dispositions remain separate. Retire PR #21 after owner review of this preservation record. Any reproducible current defect should be tracked against current main.
