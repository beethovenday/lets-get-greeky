# Principal Parts Lab

The repository's [v0.10 implementation and integration notes](../../README.md#principal-parts-lab-v010-and-shared-keyboard) remain in the root README. This module entry records approved v1.0 requirements alongside those notes.

## Approved Module Summary

Reveal Cards, Worksheet, Targeted Recall, Reverse Recall. Configurable study set (verbs, principal parts, definitions) and management. Worksheet One Verb at a Time and Full Worksheet. Default correct breathing and accent attempt; configurable grading. Definitions self-assessed against reference answers, excluded from objective PP grading. No PP inserts em dash and advances applicable field, not submission. Reveal controls and optional Still Learning/Got It classifications with swipe/button equivalence; temporary classifications not mastery. Incomplete submission offers review, continued practice or intentional submission. Results distinguish correct/incorrect/unanswered; missed-item practice and full-set restart. Dedicated Practice Modes, separate Practice Settings, preserved state. Tutorial refinement deferred.

## Retained Requirements

- In incomplete assessed submission, offer a direct route to the first unanswered field.
- Principal parts are case-insensitive. Optional macrons and breves do not affect principal part grading.
- In Reveal Cards, keep saved study-set content, mode selection, and temporary study state separate. Freeze each round's sequence while updating group counts as cards are sorted. End the sequence with actionable group review or reset. Practice-specific guidance stays inline and nonblocking, with remembered dismissal and local Help.

See the [platform standards](../standards/README.md) and [integration findings](../standards/integration-notes.md).
