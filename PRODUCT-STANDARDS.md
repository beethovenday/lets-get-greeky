# Let's Get Greeky Product Standards

This is the canonical reference for Principal Parts Lab, Quick Greek, shared components, and future modules. Change it only through an explicit product decision.

“Let’s Get Greeky doesn’t teach Ancient Greek. It helps you practice the Ancient Greek you’ve already learned.”

## Design Principles

- **Preserve the Learning Challenge.** Remove unnecessary interface complexity while maintaining academic rigor.
- **Design for Discoverability.** Make actions recognizable before a learner needs instructions.
- **Respect Established Mental Models.** Use familiar interaction conventions when they support the learning activity.
- **Maintain Learning Momentum.** Reduce redundant actions, interruptions, and repeated configuration.
- **Provide a Clear Next Step.** Offer a meaningful continuation when an activity or study sequence ends.
- **Make Navigation Predictable.** Use consistent terminology, placement, and behavior for equivalent destinations and actions.
- **Separate Input From Assessment.** Allow linguistic mistakes during entry. Evaluate answers according to the configured grading requirements.
- **Respect Different Learning Preferences.** Treat self-directed study and assessed practice as equally legitimate. Use assessment when it serves the learning objective.
- **Make Guidance Available, Not Obstructive.** Keep contextual guidance optional, dismissible, and replayable. Fix underlying usability problems directly.
- **Present Only Relevant Controls.** Show actions and settings appropriate to the current context while preserving functionality and preferences.
- **Protect Student Work.** Preserve answers, configuration, and study state during ordinary navigation and temporary interruptions.
- **Design for Mobile From the Beginning.** Consider touch targets, muscle memory, viewport behavior, scrolling, focus, and physical-device usability.
- **Provide Academically Defensible Feedback.** Identify a specific linguistic error only when grading logic supports that diagnosis.

## Implementation Standards

- Design for mobile first. Prioritize learning content and the next meaningful action. Keep active fields and labels visible when keyboards and browser controls change the viewport. Typing must preserve scroll position, focus, cursor and layout.
- Reduce cognitive load through progressive disclosure. Start from instructor-aligned defaults and offer optional customization where it supports learning. Omit controls that serve no purpose in the current context. Follow familiar interaction conventions unless an educational need warrants a change.
- Reuse shared learning components with configurable module-specific behavior supplied by the host. Keep presentation, session data, and grading independent. Navigation and presentation changes preserve every answer.
- Use explicit submission. Keyboard navigation moves between eligible fields or questions, or dismisses the keyboard. It never submits a session. Confirm incomplete submissions and offer a direct route to the first unanswered field. An intentional absent-form dash counts as an answer.
- Use accessible names, visible keyboard focus, comfortable touch targets, clear primary and secondary actions, and state indicators that communicate meaning beyond color. Completion indicates entry, not correctness.
- Keep entry and editing local to the active field. Greek diacritics attach to the selected letter, toggle off when repeated, and replace another mark in the same category. Normalize Unicode consistently. Accent and breathing marks may be entered on any letter and coexist with marks from other categories. Grading rules evaluate linguistic correctness after submission. Preserve layout preferences without changing the field or selection.
- Backspace uses the outlined left-facing key containing an X (⌫) and the accessible name **Backspace**. Give it a larger target aligned to the right edge of the bottom letter row. It deletes the selection or the grapheme immediately before the caret. **Clear** empties only the active field.
- Choose capitalization policy by exercise context. Principal parts and generally isolated vocabulary are case-insensitive. Proper nouns, sentence and quotation openings, and passage-specific editorial conventions may warrant separate feedback. Follow the text or instructor for editorial conventions. Optional macrons and breves do not affect principal part grading.
- Use conventional English Title Case for buttons, navigation, headings, and field labels. Use sentence case for descriptions, statuses, instructions, and feedback. Preserve the brand spelling **Let’s Get Greeky** and accurate singular and plural wording.

## Shared Greek Keyboard and Local Guidance

- Group the main diacritic controls under **Accents**, **Breathing**, and **Other**. Display standalone icons with accessible names for acute, grave, circumflex, smooth breathing, rough breathing, and macron. Use ᾳ for iota subscript and apply only its combining mark to the selected letter. Keep the label groups visually distinct through spacing and typography. Keep diaeresis and breve in More with their icon and label, alongside the layout controls and Clear.
- Put “Select a letter to add marks” next to the letter strip. Preserve the selected-letter indicator, cursor, and answer when opening More or local Help.
- Make shared component tutorials optional, dismissible, and replayable from local Help. Use the real component with separate tutorial input. Use a temporary, dedicated view when the surrounding practice would compete for space, then restore practice state and focus. Store completion or dismissal under a shared component preference across modules on the deployment origin. Keep Keyboard Help on Greek typing exercises, independently of the keyboard dock. Keep tutorial instructions and input adjacent to the actual keyboard.
- Make practice-specific guidance inline and nonblocking, with remembered dismissal and local Help. Preserve alternative practice methods such as Reveal Cards. Self-directed study permits free navigation and optional groups without assessed results. Keep saved study-set content, mode selection, and temporary study state separate. Freeze each study round’s sequence while updating group counts as cards are sorted. End a sequence with actionable group review or reset.
- Advanced functionality should be discoverable and optional. Use visible cues to resolve usability issues before adding onboarding.

- Use consistent return and forward controls across modules. Practice Modes opens mode selection and Practice Settings opens configuration. Preserve active work when returning. Match the primary keyboard action to the current task and keep explicit submission separate.
- Diagnose an error only when the grading logic can identify it reliably. Use neutral feedback for an unexplained mismatch.

## Quick Greek Selection Practice

- Use compact, full-width rows for case labels in nominative, genitive, dative, accusative, vocative order. Keep the familiar ordering and layouts of other grammatical controls. Keep answer controls stationary as feedback appears.
- Give immediate feedback in practice and preserve accepted alternatives. Distinguish an individual correct selection from completion of all requested answers, and allow navigation while work is incomplete. Deferred grading reveals correctness on explicit submission.
- Use prompts that identify the task without disclosing the answer. Use plausible grammatical distractors appropriate to the category and curriculum. Represent ambiguous forms as related morphological analyses, and retain the grammatical relationships when grading.

- For exercises with multiple valid answers, show the expected count, progress, and remaining answers independently of feedback. Advance directly when learners choose Continue. Show completion only after all distinct valid answers have been found.
- Check ambiguous parsings as complete combinations. Keep completed slots visible and let learners edit the selections retained in the next slot. Give identical endings independent instances of the same grammatical value where a set needs multiple copies.
- Make optional interaction guidance dismissible and replayable from local Help. Remember dismissal where storage is available. Keep exercise requirements visible independently of guidance.

- In long practice configurations, keep the return control and primary action reachable while scrolling. Keep validation feedback visible alongside the action. Bulk selection changes only the group it labels.
- After a successful parsing submission, reveal the next active slot or final summaries after they render. Respect reduced-motion preferences. Keep retry feedback in the active slot and success feedback with the completed answer or question.
