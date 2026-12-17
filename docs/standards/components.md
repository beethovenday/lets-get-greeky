# Shared Component Standards

[Product Standards Index](README.md)

### Greek keyboard

#### KB-01

Reusable shared keyboard.
#### KB-02

Greek QWERTY and alphabetical layouts; preserve preference.
#### KB-03

Letters first, marks retrospectively.
#### KB-04

Selectable letter strip with visible selection. Tapping a Greek letter key replaces the letter explicitly selected in the strip, preserving its marks, surrounding text and retrospective selection. Direct answer-field interaction clears retrospective selection and honors the intended caret or ordinary text selection. The empty space after the last strip letter is an accessible end-of-answer target, including for horizontally scrolling answers. Using that target clears retrospective selection and puts the caret at the end without changing or evaluating the answer. Changing fields clears the prior retrospective selection. Use copper fill with a contrasting regular Greek glyph and pressed semantics, without an underline or added bar. Long press optionally inserts at the caret after the whole grapheme. Direct answer-field caret placement provides the alternative.
#### KB-05

Add, replace and remove diacritics retrospectively. An applied mark retains a neutral surface, copper symbol and thicker inset boundary without an added bar. Expose pressed state and preserve independently visible keyboard focus.
#### KB-06

Same accent/breathing toggles off.
#### KB-07

A different mark in the same category replaces the selected letter’s mark. In single-accent contexts, adding an accent to a different letter moves the accent within that word. Multiple-accent contexts retain accents on other letters. For PP Lab assessed Greek, Multiple Accents defaults Off and is stored as an input preference. Require Exact Accents forces effective On for the active session without changing the stored value. The isolated tutorial retains single-accent editing.
#### KB-08

Preserve other diacritic categories.
#### KB-09

Allow linguistically invalid combinations, placements and accent types without consulting expected answers. Single-accent editing limits accent accumulation only during an intentional accent addition to a different letter in the same word. Preserve pasted, restored and saved text until the student edits it.
#### KB-10

Groups Accents, Breathing, Other.
#### KB-11

Legible symbols including ᾳ for iota subscript.
#### KB-12

Keyboard Settings is a compact, anchored gear popover. Persist the exclusive layout and independent Diaeresis and Breve preferences. Both additional marks default off for new preferences and join the existing Other mark row when enabled. Use a compact joined On/Off control for Multiple Accents. Explain the context-required state when Exact grading overrides it. Put the mark row immediately below the letter strip.
#### KB-13

Shift, Space, independent dismissal.
#### KB-14

Backspace ⌫ or explicit left-facing outlined key containing X; never trash can.
#### KB-15

Delete preceding character or selected text.
#### KB-16

Enlarged accessible Backspace at right end of bottom letter row.
#### KB-17

Provide direct Clear for the active field. Undo occupies the same toolbar slot and restores the exact value, caret or range direction, and retrospective selection. End the opportunity on a content-changing edit or field/session transition. A no-op preserves it.
#### KB-18

Cursor-aware editing and selection. Without an active retrospective letter selection, letter keys insert at the cursor or replace the ordinary text selection. After either exit in KB-04, Backspace again acts on the ordinary caret or text selection.
#### KB-19

Contextual input progression. When the next answer uses the same input method, retain the active keyboard and transfer focus directly. Dismiss or change it when requested, when the input method changes, when input is complete, or when the exercise requires it. Use Next for internal assessed progression and Submit only for deliberate final assessment submission, including incomplete-work recovery. Reverse Recall identification receives focus without automatic selection. Progression never silently submits assessed work.
#### KB-20

No PP where relevant inserts an em dash counted as entered. Advance only to a subsequent answer field within the same question or verb item. Never change items or submit from No PP.
#### KB-21

No PP availability independent of expected answer.
#### KB-22

Keep the active input visible during entry and keyboard transitions. Avoid unnecessary dismissal, reopening, viewport movement and focus loss. The tutorial preview keeps a solid neutral field boundary and a visible focus cue. Its instructional copper boundary belongs to the letter strip. Synchronize the strip and one actual answer field with independent horizontal scrolling in roughly one-third-view chunks. Keep End stationary. Provide directly labelled Keyboard Help with a keyboard icon and preserve access when the dock is hidden. During the isolated tutorial, apply the instructional copper boundary to the strip and preserve underlying work.
#### KB-23

Reliable opening on tap, including already-focused field.
#### KB-24

Native language-appropriate input for non-Greek fields where appropriate.

Tutorial: actual shared keyboard, separate tutorial input, underlying session preserved; αγορα → ἀγορά via letter selection and marks. Persistent module utilities/help replaces standalone Keyboard Help. First-use experience deferred; existing tutorial needs refinement.

### Answer fields

#### FLD-01

Persistent meaningful labels. Inactive editable fields have a solid functional boundary. Active entry, including an empty answer, has one solid copper boundary on the neutral surface. Keep real focus and a visible label cue independent of dock visibility. Use dashed borders only for neutral Expected or Reference review values.
#### FLD-02

Essential helper text outside, preferably below field.
#### FLD-03

Compact side-by-side labels for simple one-to-one relationships where space permits.
#### FLD-04

Room for long Greek forms and polytonic marks.
#### FLD-05

Preserve original submitted answer.
#### FLD-06

Visually associate feedback with answer.
#### FLD-07

Use an Expected Answer label above the neutral expected form beneath an incorrect entry. In compact Results and Review rows only, place Expected or Reference at the trailing edge inside the aligned neutral dashed field. When the value and label cannot fit together, place the label entirely below and align it with the trailing field edge. Preserve accessible association and readable text.
#### FLD-08

Neutral expected/reference answers, no correctness coloring or icons implying student submission.
#### FLD-09

Distinguish correct, incorrect, unanswered and unevaluated states.
#### FLD-10

Restrained semantic emphasis, not aggressive error treatment.

Illustrative pattern: ordinal at left, Greek answer in field with restrained red border and X for incorrect, separate Expected Answer label and full-width neutral form below. Correct states need accessible non-color differentiation; exact treatment and contrast unverified.

### Selection controls

#### SEL-01

Independent configuration groups.
#### SEL-02

Select All/Clear All where appropriate, reflecting selection state.
#### SEL-03

Available options visible and interactive.
#### SEL-04

Selected options retain position and indicate selection. Ordinary single choices use leading hollow or filled circles. Multiple choices use leading hollow or filled squares. Both retain a neutral surface with a 2px copper boundary drawn within the selected footprint. Genuine binary settings use a joined On/Off group with one outer boundary and no gap, a copper-filled selected segment with bold text, and a neutral unselected segment. Use equal, compact, near-square segments and place the persistent group label alongside where space permits. Reflow the label and control when space or text size requires it.

Named exclusive system preferences use separate rectangular options with native radios. Independent display preferences use the same styling with native checkboxes. Both use a neutral unselected surface and the functional copper fill with contrasting bold selected text. Pair equal widths where suitable, with the 6px option gap. Use a compact equal-width vertical group for the three existing accent policies. Preserve the choice labels, explanatory text and reset access. Keep accessible names, native selected states, visible keyboard focus, readable state differentiation beyond color and stable geometry across state changes.
#### SEL-05

Transferred/consumed content disappears from source slot while preserving footprint where relevant; content remains in destination.
#### SEL-06

Disabled options retain position and communicate unavailability.
#### SEL-07

Omit irrelevant options; preserve underlying preferences.
#### SEL-08

Repeated identical answer-bank values are separate selectable instances, evaluated by linguistic value.
#### SEL-09

Accessible non-color state differentiation.

### Confirmation and Undo

#### REC-01

Immediate character deletion.
#### REC-02

Immediate single-field Clear with Undo.
#### REC-03

Ordinary selection changes without confirmation.
#### REC-04

State-preserving navigation without confirmation.
#### REC-05

Confirm entire worksheet clearing, restart with work, discard progress, permanent history deletion.
#### REC-06

Name operation.
#### REC-07

Explain specific consequences.
#### REC-08

Descriptive action labels, not Yes/No.
#### REC-09

Uncomplicated cancellation.
#### REC-10

Neutral action styling, not red destructive styling by default.

[Future exploration and unresolved decisions](future-exploration.md).

### Control semantics

#### CTL-01

Selection controls change a choice without launching an activity and provide a descriptive, persistent non-color state. Use SEL-04 to distinguish ordinary choices, exclusive or independent system preferences, and genuine binary settings. Disclosure rows expand and collapse content using the same trigger and expose their expanded state with an indicator. Nonmodal disclosures have no separate visible dismissal button. Preserve applicable keyboard and assistive-technology dismissal. Dialog close controls remain appropriate where needed. Navigation rows name a destination and use a right chevron where appropriate. Explicit action buttons perform an operation, including direct launch where approved. Primary actions are filled and appear on the right when horizontally paired with a neutral secondary action. Utility actions remain subordinate and have accessible names and usable targets. Set priority by context.

#### CTL-02

Keep review actions discoverable while students review content. When a compact persistent action area is appropriate, transition to full actions at the end. Avoid simultaneous duplicates, content obstruction, disruptive scrolling and loss of focus. Verify safe areas and reflow on the intended devices.
