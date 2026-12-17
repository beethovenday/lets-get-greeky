# Shared Greek Keyboard r01 · browser review evidence

The matched Light and Dark captures use 390 × 844 CSS pixels and synthetic inputs. The matching section names link to the nine Issue #47 decisions in the sealed JSON. The extra pairs show both optional marks on the same row, Worksheet moving to native English input, Reverse Recall focused on an unselected identification option, and explicit incomplete-work confirmation. The captured mode and appearance selectors belong to the fixture.

## Reproduction

Serve the repository with `python3 -m http.server 3307`. Run `node dev/design-reference/studio/test-review-navigation.browser.cjs` with Playwright available and `CHROMIUM_PATH` set if using system Chromium. Set `LGG_STUDIO_TEST_URL` to a served package root to test its review routes. The regression includes all nine destinations, Back to Design Studio, standalone routes, selected marks, settings flags, both layouts, long press, range replacement, Backspace, Clear/Undo, tutorial return/replay, explicit submission, incomplete-work recovery and focus. Browser dimensions include 320, 390, 430 at 200% text and 844 × 390 at 150% in both appearances.

## Measurements

At default text the ordinary letter keys compute to 22px regular Greek and 41px high. The third-row Backspace target is 44px high, the field minimum is 54px, and the ordinary key radius is 6px. The token contrast ratios below use WCAG relative luminance.

| Pair | Light | Dark |
| --- | ---: | ---: |
| Ordinary ink on page | 11.44:1 | 13.74:1 |
| Ordinary ink on dock | 12.60:1 | 10.92:1 |
| Functional border on page | 3.51:1 | 4.21:1 |
| Functional border on dock | 3.87:1 | 3.35:1 |
| Copper on page | 4.74:1 | 5.89:1 |
| Copper on dock | 5.21:1 | 4.68:1 |
| Selected text on copper | 5.67:1 | 5.89:1 |

## Open fidelity checks

- Chromium CDP identified Georgia for a basic Greek strip tile and Liberation Serif for the marked ἀ tile. In the answer it reported four Georgia glyphs and one Liberation Serif glyph for ἀγορά. The available Georgia font's character map lacks Greek Extended. The approved Georgia declaration stays intact, and no fonts are distributed. These captures substantiate geometry and behavior. Consistent marked and unmarked Georgia rendering requires a licensed installation with suitable coverage and another rendered-glyph comparison.
- Pointer hold, keyboard controls, narrow and enlarged text, and navigation were verified in desktop Chromium. Physical iOS/browser-toolbar transitions, actual touch cancellation, 08B viewport behavior, the intermittent scroll bounce and VoiceOver remain open.
- No PP terminology and same-item advancement remain user-testing topics. The Reverse Recall identification fixture exercises navigation and focus; detailed identification-section composition stays deferred.
- The reference does not run student evaluation, history or storage migration. It uses a separate synthetic session. Exact revision acceptance and production Clear/Undo adoption remain open.
