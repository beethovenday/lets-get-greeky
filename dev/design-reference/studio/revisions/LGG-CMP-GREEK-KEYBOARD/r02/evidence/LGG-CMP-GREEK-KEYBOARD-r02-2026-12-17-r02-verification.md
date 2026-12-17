# Greek keyboard r02 selection-decoration verification

Issue #47 owner review identified the selected-letter underline and the underline-like bar beneath the applied smooth-breathing key. This revision removes those two decorations. It preserves the historic r01 seal, regular Greek glyphs, pressed semantics, fill versus outline, the thicker inset mark boundary, independent focus, insertion caret, and legitimate Greek marks and notation.

The paired 390 × 844 captures show a selected Greek letter and applied and unapplied diacritics in Light and Dark. Diaeresis and Breve are enabled through Keyboard Settings. The grayscale pairs are diagnostic captures with a browser filter applied for the screenshot only. They show the difference in surface lightness for selected letters and boundary weight for applied marks. The fixture combines marks to exercise rendering and makes no claims about academic eligibility.

The browser regression checks the removed decorations, regular Greek styling, unchanged mark bounds, pressed state, focus outline, original macron artwork, iota subscript and combined optional marks. It also exercises all nine candidate routes and the existing editing, progression and tutorial checks. Run `node dev/design-reference/studio/test-review-navigation.browser.cjs` against a locally served Studio package with `LGG_STUDIO_TEST_URL` set. Set `LGG_KEYBOARD_CAPTURE_DIR` to an existing directory to repeat the captures.

Georgia remains the declared Greek typeface. The local Georgia installation lacks Greek Extended coverage, so marked Greek can fall back. This correction does not resolve that font limitation. Physical-device, VoiceOver, viewport and scroll-bounce checks and other carried-forward r01 exceptions remain open. No student keyboard changes are included.

[Issue #47 correction](https://github.com/beethovenday/lets-get-greeky/issues/47#issuecomment-7796157959)
