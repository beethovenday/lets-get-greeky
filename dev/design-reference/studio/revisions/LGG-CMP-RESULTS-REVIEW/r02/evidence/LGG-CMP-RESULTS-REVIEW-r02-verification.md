# 08D Results and Review r02 verification

The exact r01 and r02 runnable specimens were exercised in Chromium in both appearances at 320, 375, 390, 430, landscape and desktop widths, including 150% and 200% text. r01 serves as a comparison baseline. The capture filenames identify which revision the image renders. All eight catalog entries share r02 as a reviewable candidate.

r02 checks cover one open and one close event when using the same picker trigger, plus selection, keyboard dismissal via Escape, outside dismissal, focus, semantic filter names in both modes, retained repeat choices and filters across toggle, current-round and full-set targets, no invalid empty repetition, and the existing compact/full handoff. Computed palette, contrast and aligned answer field regression checks carried forward.

Practice Options preserves the scroll position where the document still permits it. If collapse shortens the page past the previous position, the browser clamps to the new end. When reopening, the specimen preserves the current offset and keeps focus on the summary. This checks the reproduced browser reflow without attributing a cause to the historical physical-device scroll bounce. [Measured transitions](LGG-CMP-RESULTS-REVIEW-r02-transitions.md)

## Matched 390px captures

| Appearance | State | r01 | r02 |
|---|---|---|---|
| light | picker | [r01](LGG-CMP-RESULTS-REVIEW-r02-light-390-r01-picker.png) | [r02](LGG-CMP-RESULTS-REVIEW-r02-light-390-r02-picker.png) |
| light | reveal picker | [r01](LGG-CMP-RESULTS-REVIEW-r02-light-390-r01-reveal-picker.png) | [r02](LGG-CMP-RESULTS-REVIEW-r02-light-390-r02-reveal-picker.png) |
| light | options open | [r01](LGG-CMP-RESULTS-REVIEW-r02-light-390-r01-options-open.png) | [r02](LGG-CMP-RESULTS-REVIEW-r02-light-390-r02-options-open.png) |
| light | options closed | [r01](LGG-CMP-RESULTS-REVIEW-r02-light-390-r01-options-closed.png) | [r02](LGG-CMP-RESULTS-REVIEW-r02-light-390-r02-options-closed.png) |
| light | compact | [r01](LGG-CMP-RESULTS-REVIEW-r02-light-390-r01-compact.png) | [r02](LGG-CMP-RESULTS-REVIEW-r02-light-390-r02-compact.png) |
| light | full | [r01](LGG-CMP-RESULTS-REVIEW-r02-light-390-r01-full.png) | [r02](LGG-CMP-RESULTS-REVIEW-r02-light-390-r02-full.png) |
| dark | picker | [r01](LGG-CMP-RESULTS-REVIEW-r02-dark-390-r01-picker.png) | [r02](LGG-CMP-RESULTS-REVIEW-r02-dark-390-r02-picker.png) |
| dark | reveal picker | [r01](LGG-CMP-RESULTS-REVIEW-r02-dark-390-r01-reveal-picker.png) | [r02](LGG-CMP-RESULTS-REVIEW-r02-dark-390-r02-reveal-picker.png) |
| dark | options open | [r01](LGG-CMP-RESULTS-REVIEW-r02-dark-390-r01-options-open.png) | [r02](LGG-CMP-RESULTS-REVIEW-r02-dark-390-r02-options-open.png) |
| dark | options closed | [r01](LGG-CMP-RESULTS-REVIEW-r02-dark-390-r01-options-closed.png) | [r02](LGG-CMP-RESULTS-REVIEW-r02-dark-390-r02-options-closed.png) |
| dark | compact | [r01](LGG-CMP-RESULTS-REVIEW-r02-dark-390-r01-compact.png) | [r02](LGG-CMP-RESULTS-REVIEW-r02-dark-390-r02-compact.png) |
| dark | full | [r01](LGG-CMP-RESULTS-REVIEW-r02-dark-390-r01-full.png) | [r02](LGG-CMP-RESULTS-REVIEW-r02-dark-390-r02-full.png) |

## Review limits

The owner’s screenshots and recording are documented by filename and SHA-256 in the record. These originals were unavailable locally. The owner’s account of the recording supplies traceable comparison evidence. None of that raw evidence is included in the public artifact.

No Cards remains a defensive specimen with no repetition launch. Real empty-state entry conditions, physical-device and VoiceOver checks, native viewport behavior and intermittent scroll bounce remain open. Neither student implementation nor exact r02 acceptance is implied.
