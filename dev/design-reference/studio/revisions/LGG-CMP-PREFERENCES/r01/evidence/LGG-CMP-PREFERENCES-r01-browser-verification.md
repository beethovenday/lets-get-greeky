# Preference reference r01 · browser evidence, 2026-12-15

Development-only reconstruction; no owner approval and no real-module verification.

## Captures (same reference source, browser-rendered)

| Light | Dark |
| --- | --- |
| ![Light proposed at 390 CSS px](LGG-CMP-PREFERENCES-r01-light-390-proposed-studio.jpg) | ![Dark proposed at 390 CSS px](LGG-CMP-PREFERENCES-r01-dark-390-proposed-studio.jpg) |
| [Canonical accent-policy comparison](LGG-CMP-PREFERENCES-r01-light-390-canonical-studio.jpg) | [Alternate selection states](LGG-CMP-PREFERENCES-r01-dark-390-proposed-alternate.jpg) |

The captures are full studio screenshots showing a 390 CSS px embedded reference. Default fixture: Alphabetical, Diaeresis only, Shuffle On, Identify Off, Breathing On, Require an Attempt. Alternate: Greek QWERTY, both diacritics, Shuffle Off, Identify On, Breathing Off, Require Exact Accents. These are new captures, not recovered originals or production screenshots. Source screenshot checksum is in the record.

## Verified in cloud Chrome interactive preview

- Native radio exclusivity and ArrowLeft layout change; independent diacritics demonstrated both, neither, Diaeresis-only and Breve-only; accessible checked states observed in the browser tree.
- All three joined preference groups changed values. At 390px and 100% text, six binary segments measured 180×44 CSS px before and after selection changes.
- All three mutually exclusive accent choices observed across the default and alternate fixtures and the Ignore Accents interaction. Reset restored breathing On and Require an Attempt.
- Proposed and current canonical accent treatments rendered. Neutral principal-part selections visible, with square indicators.
- Responsive inspection in both appearances, proposed grading treatment: measured main content width, scroll width, minimum label bounds, equal joined widths. No main-content horizontal overflow in measured cases.

| Simulated iframe width | Text size | Minimum choice width × height | Each joined segment width |
| ---: | ---: | --- | ---: |
| 320 | 100% | 143 × 44 | 145 |
| 375 | 100% | 171 × 44 | 173 |
| 390 | 100% | 178 × 44 | 180 |
| 430 | 100% | 130 × 44 | 200 |
| 320 | 150% | 138 × 66 | 138 |
| 390 | 200% | 166 × 88 | 166 |
| 768 | 150% | 236 × 66 | 362 |
| 1024 | 100% | 141 × 44 | 289 |

At 1024px, reading column capped at 608px. These are width simulations, not physical screen/orientation or browser zoom evidence. Chrome cloud version not recorded. CSS color-pair calculation (separate from rendering): selected text 5.67:1 Light / 5.89:1 Dark; ordinary text vs surface 12.60 / 10.92; functional border vs surface 3.87 / 3.35; selected vs page 4.74 / 5.89. All meet the corresponding 4.5:1 text or 3:1 non-text reference thresholds. The full repeatable Python Playwright suite was authored, but local Chromium executable was unavailable; do not represent that suite as passing. Native focus styling is included; complete keyboard/AT checks, non-color cue usability and actual physical-device verification remain open. No application regression or production composition verification was performed because no application was modified.

