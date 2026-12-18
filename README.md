# lets-get-greeky
An interactive Ancient Greek study companion

- [Principal Parts Lab](principal-parts.html) is the principal-parts practice module. See the [application changelog](CHANGELOG.md).
- [Quick Greek](https://beethovenday.github.io/lets-get-greeky/quick-greek/) practices morphological recognition and parsing. See the [Quick Greek requirements and implementation notes](quick-greek/README.md).

## Product Documentation

- [Product and Design Principles](docs/standards/design-principles.md)
- [Product Standards Index](docs/standards/README.md)
- [Shared Component Standards](docs/standards/components.md)
- [Accessibility Requirements](docs/standards/accessibility.md)
- [Module Documentation](docs/modules/README.md)
- [Research and Usability Evidence](docs/research/README.md)
- [Standards Changelog](docs/standards/CHANGELOG.md)

## Principal Parts Lab v0.10 and Shared Keyboard

On December 7, 2026, two students tested Principal Parts Lab and Quick Greek. Students reported frustration with earlier ways of typing Ancient Greek, and one initially hesitated to try assessed typing. One student preferred the shared Greek keyboard to their prior tools. The sessions highlighted difficulty distinguishing accents from breathing marks and discovering retrospective editing in the letter strip. Students responded positively to Reveal Cards once they understood the recall-and-self-assessment interaction.

The keyboard groups accents, breathing marks, iota subscript, and macron on the primary panel. Diaeresis and breve remain in More with the layouts and Clear. The letter strip explains retrospective editing. The optional first-use tutorial uses the real component to type and edit ἀγορά in a dedicated temporary view. Keyboard Help lives by the typing exercise heading and replays it with the keyboard open or closed. The tutorial keeps its instruction and input directly above the shared keyboard. Backspace has a larger outlined icon and a widened right-edge key in both layouts. Reveal Cards provides inline How to Practice guidance and local Help while keeping the card controls available.

The keyboard accepts accent and breathing combinations on any letter and uses combining Unicode sequences when needed. The grader still applies the selected settings after explicit submission. No PP enters the existing absent-form dash and advances within the current card. The primary keyboard action moves between Worksheet fields or advances directly to the next Targeted Recall or Reverse Recall question. The final Done action dismisses the keyboard.

In v0.10, Practice Modes linked to separate Edit Study Set and Practice Settings destinations. The [current PP Lab requirements](docs/modules/principal-parts-lab.md) describe Target Verbs and Configure Mode. Reveal Cards hides grading settings and preserves the saved values for assessed modes. Resume Study, Resume Practice, and Return to Results restore their respective views.

Reveal Cards shows Flip on concealed forms and keeps Reveal All and Hide All inside the card. Sorting advances through a stable sequence for the selected group. Each new review round takes a fresh snapshot of group membership. Independent navigation keeps sorting optional. Study Round Complete offers group reviews and an explicit reset. Classifications and revealed fields stay in memory for the study session. Saved sets still store verb and principal-part selections. Reveal Cards writes no assessed results. Assessed modes retain scoring, review, and neutral feedback for unexplained form mismatches.


### Integration and Verification

Follow [GOV-21](docs/standards/quality-and-governance.md#gov-21) for unrestricted student-app changes. Implement on a development branch, run automated and regression checks, and open a PR to `student-staging`. The owner's staging merge triggers an Amplify build at [student staging](https://lets-get-greeky-staging.amplify.app/) for physical-device review. Fixes follow the same path. After owner acceptance, prepare a release PR to `main` and verify that the student package matches the reviewed candidate; the separate owner merge deploys [production](https://letsgetgreeky.com/). Verify the visible live release. Both student sites use the same packaging script and allowlist; keep restricted module content, including Syntax Lab, out of both. Design Studio remains separate. Staging is not an authorization to publish restricted material.

For every application-changing release, increment the module’s version and record the included changes in the [application changelog](CHANGELOG.md). PP Lab and Quick Greek take their display versions from the `application-version` metadata in each application’s HTML document. Run `python3 scripts/check-app-release.py --base origin/main` before opening a PP Lab release PR. Pass `--module quick-greek` for Quick Greek. After deployment, verify the visible version before device testing. The check covers each module and its applicable shared runtime files. Apply the same release requirements to other modules when releasing them.

Load `guidance.js` before `greek-keyboard.js`. The Lab requests the shared keyboard using the build version in its script URL. The release checker verifies that the URL version matches the displayed build. PP Lab uses IntegratedGreekKeyboard to bind the r02 dock to its actual answer fields and manages session and viewport transitions. The host selects the accent-editing context. PP Lab uses single-accent editing for its typed answers and isolated-word tutorial. The shared component defaults to multiple-accent entry for unrestricted contexts. The host owns dock styling, viewport alignment, answer storage, and context-sensitive forward actions. Use the same progression path for equivalent keyboard actions and retarget the open keyboard directly for same-method input. Quick Greek currently uses selection controls and has no Greek typing progression to adapt. The Lab makes its background views inert while the shared component presents its tutorial. Tutorial input stays inside the keyboard and uses the same editing, layout, and diacritic logic. The shared same-origin key `greeky.guidance.v1.keyboard` stores tutorial completion or explicit dismissal. Reveal Cards has a separate practice-specific key. Quick Greek keeps its existing guidance preference keys and shares the guidance markup and storage helper. Its current exercises use selection controls.

With Playwright and Chromium installed, serve the repository over HTTP and run:

```sh
python -m http.server 3000
GREEK_TEST_URL=http://localhost:3000/ CHROMIUM_PATH=/usr/bin/chromium node tests/greek-keyboard.browser.cjs
GREEK_TEST_URL=http://localhost:3000/ CHROMIUM_PATH=/usr/bin/chromium node tests/pp-lab-review.browser.cjs
GREEK_TEST_URL=http://localhost:3000/ CHROMIUM_PATH=/usr/bin/chromium node tests/pp-lab-recall.browser.cjs
GREEK_TEST_URL=http://localhost:3000/ CHROMIUM_PATH=/usr/bin/chromium node tests/quick-greek.browser.cjs
node --test --test-reporter=spec tests/quick-greek.test.mjs
```

Physical-device acceptance should verify the keyboard dock and active answer remain visible in iPhone Chrome, including transitions to English input, changes in browser controls, and the tutorial at a short viewport height.

### Physical iPhone Testing

Chrome for iOS is the primary physical-device testing environment. Safari for iOS is a separate compatibility target for viewport, toolbar, keyboard accessory, and scrolling behavior. Report physical-device results separately from browser simulations. See the [PP Lab verification checklist](docs/modules/principal-parts-lab.md#post-deployment-verification).


[Vocab Vortex](vocab-vortex/) uses the production Greek keyboard and an independent illustrative lexical resource. See the [module requirements](docs/modules/vocab-vortex.md) for provenance, grading and storage decisions.

Run Vocab Vortex checks with `node --test tests/vocab-vortex.test.mjs`, `GREEK_TEST_URL=http://localhost:3000/ CHROMIUM_PATH=/usr/bin/chromium node tests/vocab-vortex.browser.cjs`, and `python3 scripts/check-app-release.py --module vocab-vortex --base origin/main`.


The branded release entry is index.html. It links to Principal Parts Lab and Quick Greek. Foundation assets share an explicit Light/Dark preference without changing grading or session state. Vocab Vortex remains in source. The separate Option B delivery change defines the allowed deployment files. Existing GitHub Pages remains the current deployment until separately authorized cutover.

Run the shared entry and appearance check with the same browser environment using node tests/foundation.browser.cjs.

## Local visual foundation gallery

Run `python3 -m http.server 3000` from the repository root and open
`http://localhost:3000/dev/foundation-gallery.html`. The gallery uses the live production
styles and Light/Dark preference. It is excluded from public packaging.
