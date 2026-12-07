# lets-get-greeky
An interactive Ancient Greek study companion

Development changes should follow the [product standards](PRODUCT-STANDARDS.md).

- [Principal Parts Lab](https://beethovenday.github.io/lets-get-greeky/) v0.9 is the principal-parts practice module.
- [Quick Greek](https://beethovenday.github.io/lets-get-greeky/quick-greek/) practices morphological recognition and parsing. See the [Quick Greek v0.5.1 requirements and implementation notes](quick-greek/README.md).

## Principal Parts Lab v0.9 and Shared Keyboard

On December 7, 2026, two students tested Principal Parts Lab and Quick Greek. Students reported frustration with earlier ways of typing Ancient Greek, and one initially hesitated to try assessed typing. One student preferred the shared Greek keyboard to their prior tools. The sessions highlighted difficulty distinguishing accents from breathing marks and discovering retrospective editing in the letter strip. Students responded positively to Reveal Cards once they understood the recall-and-self-assessment interaction.

The keyboard groups accents, breathing marks, iota subscript, and macron on the primary panel. Diaeresis and breve remain in More with the layouts and Clear. The letter strip explains retrospective editing. The optional first-use tutorial uses the real component to type and edit ἀγορά in a dedicated temporary view. Local Keyboard Help replays it. Reveal Cards provides inline How to Practice guidance and local Help while keeping the card controls available.

The keyboard accepts accent and breathing combinations on any letter and uses combining Unicode sequences when needed. The grader still applies the selected settings after explicit submission. No PP enters the existing absent-form dash and advances within the current card. The primary keyboard action moves between Worksheet fields or advances directly to the next Targeted Recall or Reverse Recall question. The final Done action dismisses the keyboard.

Practice Modes opens mode selection and Practice Settings opens the existing configuration. Resume Practice and Return to Results restore the originating view. Reveal Cards is self-directed. Previous Card and Next Card work without sorting, and All Cards, Still Learning, and Got It filter the same study session. Classifications and visibility of revealed fields stay in memory for that session and reset when a new session starts. Saved sets continue to store verb and principal-part selections. Reveal Cards writes no assessed results. Assessed modes retain score and answer review, place round actions ahead of review filters, and use neutral feedback for form mismatches without a reliable diagnosis.

### Integration and Verification

Load `guidance.js` before `greek-keyboard.js`. The host owns dock styling, viewport alignment, answer storage, and context-sensitive forward actions. The Lab makes its background views inert while the shared component presents its tutorial. Tutorial input stays inside the keyboard and uses the same editing, layout, and diacritic logic. The shared same-origin key `greeky.guidance.v1.keyboard` stores tutorial completion or explicit dismissal. Reveal Cards has a separate practice-specific key. Quick Greek keeps its existing guidance preference keys and shares the guidance markup and storage helper. Its current exercises use selection controls.

With Playwright and Chromium installed, serve the repository over HTTP and run:

```sh
python -m http.server 3000
GREEK_TEST_URL=http://localhost:3000/ CHROMIUM_PATH=/usr/bin/chromium node tests/greek-keyboard.browser.cjs
GREEK_TEST_URL=http://localhost:3000/ CHROMIUM_PATH=/usr/bin/chromium node tests/quick-greek.browser.cjs
node --test --test-reporter=spec tests/quick-greek.test.mjs
```

Physical-device acceptance should verify the keyboard dock and active answer remain visible in iPhone Chrome, including transitions to English input, changes in browser controls, and the tutorial at a short viewport height.
