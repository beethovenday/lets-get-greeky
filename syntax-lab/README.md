# Syntax Lab v0.1

Syntax Lab is a private proof of concept for one source passage and one instructor-authored question. It assesses five parsing attributes, agreement, and participle use independently after **Check Answer**. The product owner confirmed the demonstration criteria. Independent instructor review is pending. The option inventories apply to this demonstration.

The original prototype was developed against commit
`d349f4d2282d72404acfd8530bb5f0552eab6844`. The preservation branch starts
from canonical main at `7c288900bf4d2675d539ddb29b8ef26d73996f47`, which includes
subsequent Principal Parts Lab, Quick Greek, shared keyboard, and Vocab Vortex changes.
The private preview adds the demo link when serving the home page. Production
HTML, existing module code, and release versions stay at their canonical revisions.

Review changes against the [canonical platform standards](https://github.com/beethovenday/lets-get-greeky/tree/main/docs/standards) and [published handbook](https://beethovenday.github.io/lets-get-greeky/standards/).

## Practice and Recovery

- **Full Passage** starts collapsed. **Working Excerpt** stays visible and uses an author-specified range of the same source tokens. Editorial text and numbered targets are stored separately from lexical values. Repeated forms have distinct identities.
- Selecting a word copies its lexical value into Agreement and synchronizes the highlight across both views. Selecting it again clears the answer. Manual entry accepts Greek, English, and mixed text. A text change clears the source selection. Field-level **Clear** and **Undo** operate only on Agreement. Undo restores each prior text and token pair, including changes made through the shared keyboard.
- Native text entry is available in the Agreement field. **Greek Keyboard** opens the existing shared dock and **English Keyboard** returns to native entry. **Help** opens the shared tutorial. The dock remembers the existing layout preference.
- Submission requires all seven answers. Feedback preserves each response and shows a neutral **Expected Answer** under an unmatched response. Agreement grading trims surrounding whitespace and compares canonical Unicode representations against the private accepted-answer list. Review the list as demonstration criteria.
- Navigation in the same tab preserves the exercise through session storage. Restart confirms loss of work, clears the attempt and Undo history, and preserves passage expansion and keyboard preferences.

## Implementation

| File | Responsibility |
| --- | --- |
| `index.html`, `style.css` | Exercise layout, answer fields, feedback containers, restart dialog, and module styling. The layout also uses Quick Greek's existing base stylesheet. |
| `app.mjs` | Loads the exercise, wires the interface and shared keyboard, renders results, and saves the session by exercise ID in browser session storage. |
| `passage.mjs` | Renders literal and paragraph-break tokens and selectable word tokens. Both passage views use the same stable word IDs. |
| `session.mjs` | Holds selections, agreement text and token ID, Undo history, passage expansion, and submission state. |
| `grading.mjs` | Checks completeness and grades the six categorical groups and agreement independently using the exercise's criteria. |
| `../greek-keyboard.js`, `../guidance.js`, `../greek-keyboard.css` | Canonical keyboard behavior and guidance, plus the original Syntax Lab dock styling adapted to the current letter strip and End control. The keyboard uses the existing layout preference and permits multiple accents. |
| `preview.py` | Serves an allowlisted private demonstration and loads the separate source data. |
| `../tests/syntax-lab.browser.cjs` | Exercises the approved source through the private server and checks anonymous denial. |

Grading runs in the browser after explicit submission. It preserves the student's
responses, compares the six categorical selections exactly, and compares the
trimmed and canonically normalized agreement entry against the accepted values.
The submitted state locks the controls and displays feedback with each answer.
Because the grading key ships with the private exercise data, it is available
to an authorized browser. This demonstration is for practice.

## Private Content and Preview

The static checkout contains the interface and grading logic. Instructor material, including the annotated passage, question and answer key, belongs in an owner-controlled JSON file outside the repository. Keep the private file out of commits, public documentation, uploads and Pages inputs. The source data contains an exercise ID, a source citation, ordered passage tokens, a half-open excerpt range, the question, six choice groups and the expected and accepted agreement values. Word tokens have stable IDs and optional target numbers. Literal and paragraph-break tokens carry the remaining source text.

`preview.py` serves an explicit app-route allowlist and reveals the Syntax Lab entry on the existing home screen. The preview requires HTTP Basic credentials and serves responses with no-store caching. Use loopback for local verification and the authenticated Cloud HTTPS portal for owner access. The password file should be outside the checkout and readable only by the runtime account.

```sh
python syntax-lab/preview.py --exercise /path/to/private/exercise.json \
  --password-file /path/to/private/password
```

Run with `--bind 0.0.0.0` on the configured Cloud preview port for the owner demonstration. The preview username is `demo`. Use a generated ASCII password of at least 24 characters. The public home page has no Syntax Lab entry, and static serving has no exercise data endpoint. Merging or publishing requires explicit owner approval.

### Exercise file contract

The private data file is JSON. The following fields describe its structure.
The examples are synthetic and illustrate the format.

| Field | Format |
| --- | --- |
| `id`, `source`, `question` | Strings. Use a stable ID for unchanged exercise data and a new ID for an incompatible revision. |
| `tokens` | Ordered objects. For example, `{"id":"w0","word":"sample","number":1}`, `{"text":". "}`, or `{"break":true}`. Word IDs must be unique within the source. Target number is optional. |
| `excerpt` | Two zero-based token offsets, start inclusive and end exclusive. Example `[0,2]`. Select the range editorially. |
| `groups` | Six objects with `id`, `label`, `options` (ordered strings), and `expected` (one of those options). The demo supplies five parsing groups in instructional order, followed by participle use. |
| `agreement` | An object with `expected` (display string) and `accepted` (accepted strings). Example `{"expected":"sample","accepted":["sample"]}`. |

### Restore in another environment

1. Check out the preservation branch. Obtain the original exercise JSON directly
   from the owner and place it outside the checkout. Keep it outside public
   repository trees, build outputs, and test logs.
2. Use Python 3 with the standard library and a modern browser. The demo is
   buildless. Generate a new password file outside the checkout, with file
   permissions restricted to the runtime account. The original password is
   replaceable.
3. Run the command above on loopback for local use. In an approved Cloud
   demonstration, the original arrangement combined the owner's authenticated
   ChatGPT HTTP preview portal with the server's HTTP Basic challenge. The
   server requires credentials on every allowed route, including the exercise
   endpoint, and marks successful content responses private and non-cacheable.
   The server itself has no password expiry. A new hosted preview requires
   separate authorization.
4. For browser tests, use Node.js, Playwright and Chromium. The original
   environment supplied Python 3.12, Node 24, Playwright 1.62, and Chromium 156.
   Set `SYNTAX_TEST_URL` to the private server's base URL when overriding the
   default loopback port, and run the command below. Run existing module
   regressions against a separate loopback static server.

## Acceptance Checks

- Exercise entry, initially collapsed passage, exact source and excerpt boundaries, all annotations, synchronized repeated-word selection, field and keyboard recovery, and preserved navigation and expansion state.
- Seven required components, explicit submission, accepted accentuation and canonical equivalence, original-answer preservation, independent feedback, locked review, and usable successive attempts after Cancel and Restart.
- Anonymous denial at the private server, no content at the static exercise URL, private-source exclusion, and regression testing for the existing modules and the shared keyboard.
- Inspect focus, contrast, reflow, touch spacing, Greek typography and feedback semantics. On the owner's device, verify native and Greek keyboard switching, active-field visibility, zoom, orientation, and assistive-technology announcements.

```sh
SYNTAX_PREVIEW_PASSWORD_FILE=/path/to/private/password \
  CHROMIUM_PATH=/usr/bin/chromium node tests/syntax-lab.browser.cjs
```

## Deferred

Additional questions and passages, broader syntax classifications or accepted-answer interpretation, grouped Undo, and global appearance remain outside v0.1. The current platform uses light appearance. Physical-device and assistive-technology verification remain open. In particular,
verify native/Greek keyboard switching, viewport alignment on iOS, and
announcements after submission. The earlier owner-only Cloud preview was
verified at the local server boundary. End-to-end mobile access through the
hosted portal was not established. A future access mechanism is a separate
decision.
