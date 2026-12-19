# Quick Greek v0.5.2

v0.5.2 refines educational feedback in the existing mechanics. See the [application changelog](../CHANGELOG.md).

v0.5.1 was a targeted usability patch following product-owner testing of v0.5 on iPhone Chrome. v0.5.1 is pending product-owner verification. Quick Greek v0.4 achieved initial product acceptance.

Let’s Get Greeky doesn’t teach Ancient Greek. It helps students practice the Ancient Greek they’ve already learned. Quick Greek builds morphological recognition and parsing fluency through short, selection-based exercises. It runs at [the Quick Greek route](https://beethovenday.github.io/lets-get-greeky/quick-greek/) on the same GitHub Pages site as Principal Parts Lab. GitHub Pages publishes the root of `main`. The root page remains the Lab.

## Product Requirements
- Confirm successful answers concisely and retain answer-specific explanations when they add evidence. Use corrective feedback tied to the evaluated selection or slot without revealing unselected valid answers or teaching general procedures. Preserve answer counts, completion and exercise interaction guidance.


- **Start Mixed Practice** is the primary action on Quick Start and begins randomized continuous practice using the defaults. **Customize Practice** follows immediately and filters by topic and question type and offers continuous sessions or sessions of 5, 10, 15, or 20 questions. **Focused Practice** follows customization and offers Ending Patterns, Rapid Recognition, Complete Parsing, and Find the Intruder, each with a short description. A selection must produce at least one compatible question. The Quick Greek header provides a persistent return control. The footer keeps Start Practice and compatibility feedback in view. Each selection group has an independent Select All or Clear All action. Custom settings are saved on successful start in local storage where available.
- Multiple-answer exercises disclose the expected count, segmented progress, and the number of answers remaining. **Continue** is secondary and advances at any time. **Next Question** becomes primary when the question is complete. Both advance directly. **Previous** restores the question, slots, and selections. The practice header returns to the module landing page. Fixed sessions still show a question counter and finish after their configured number of questions.
- Optional inline guidance opens at the first encounter with multiple parsings or either ending-pattern mechanic. **Got It** and the close control dismiss it, and **Help** reopens it. Dismissal is remembered on this browser where local storage is available. Instructions, answers, and progress remain part of the exercise.
- Follow the [shared product standards](../docs/standards/README.md) for mobile-first layout, typography, capitalization, focus, touch targets, and feedback that communicates meaning beyond color. Quick Greek uses immediate feedback for individual selections as specified above. The Lab's explicit submission and keyboard behavior continue to apply to its written exercises.

## Initial homepage entry — approved future release behavior

See the [approved Launch and Resume contract](../docs/standards/future-exploration.md#initial-homepage-quick-greek-launch-and-resume--owner-approved-behavior-2026-12-18). The future homepage Launch is equivalent to Start Mixed Practice using standard continuous defaults, not last-used customization. If a recoverable unfinished session exists, Resume takes its place and restores the session without discarding work. Explore and global navigation open the module landing. Explicit replacement confirmation and compatibility validation are required; existing customized/focused modes, saved settings, assessment mechanics, and in-memory implementation description remain unchanged. This is an approved release design requirement, not implemented functionality or permission to redesign persistence. Cross-page work preservation and staging acceptance are separate gates.

## Student-staging session recovery prerequisite (owner authorized)

See [the scoped authorization](../docs/standards/future-exploration.md#student-staging-prerequisite-authorizations-2026-12-18). Implement focused same-tab recovery for the approved navigation and Launch/Resume contract; landing navigation must preserve recoverable work, and explicit replacement confirmation is required. The existing in-memory architecture description remains current pending implementation and verification. No broader persistence, accounts, synchronization, grading or content changes are authorized.

## Mechanics

| Mechanic | Interaction |
| --- | --- |
| Rapid Recognition | Choose one grammatical answer or identify all valid answers with feedback on each selection. |
| Reconstruct the Set | Fill labeled positions in order. An incorrect choice leaves the position open. Identical endings have separate, stationary buttons. Either matching instance can fill a compatible position. Only the chosen button is consumed. Complete person-and-number paradigms display Singular and Plural side by side. Each column reads First, Second, Third from top to bottom. Selection moves down Singular before Plural. Reuse this layout for compatible complete paradigms. Single-number paradigms put the number in the context and display compact rows in grammatical order. |
| Complete the Set | Fill endings from one shared answer bank. The first unresolved blank is active initially. Correct selections fill it and move to the next unresolved blank. Students may select any unresolved blank, and filled blanks stay locked. Repeated missing endings get independent buttons in the shared bank. |
| Find the Intruder | Read the prominently displayed grammatical property and choose the sole incompatible form. |
| Corresponding Forms | Read the given form and the labeled target side by side. A correct answer fills the target position. |
| Shared Properties | Identify a property that applies to all displayed forms. |
| Complete Parsing | Identify the requested fields. Finite verbs use Person, Number, Tense, Mood, Voice. Other forms keep their applicable fields and ordering. Correct selections have an accessible visual marker. Incorrect selections receive inline retry feedback. Completion displays any relevant grammatical explanation. Forms with multiple readings use one numbered slot per distinct requested analysis. **Check Parsing** validates the full combination, and a valid new reading becomes a compact summary. The next slot inherits the previous selections and permits changes. Invalid or duplicate submissions keep the draft and show feedback in the active slot without moving the viewport. Successful submissions mark the completed slot and reveal the next slot after it renders. The final submission reveals the progress and completed answers. Reduced-motion preferences disable animated scrolling. |

## Architecture

- `content.mjs` stores attested forms with stable IDs, lemmas, topics, complete interpretation rows within the supported scope, explanations, and optional property-to-pattern mappings. Paradigms store ordered labeled positions separately from the exercises that use them.
- `questions.mjs` combines curated prompts with deterministic construction and topic/mechanic compatibility filtering. Intruder and shared-property groups check the relevant interpretations during construction. Tests check answer coverage, distinct instance identities, and repeated-ending availability.
- `grading.mjs` validates selections and records attempts per question, property, or sequence position. Multi-parsing submission compares the draft with a single complete analysis row and records each matched row once. Ending selections resolve the instance ID to its linguistic value and consume the instance on success.
- `session.mjs` holds randomized form and ending options, conventionally ordered property options, question history, departure state, and reinforcement in memory. `preferences.mjs` stores customization locally under a module-specific key.
- `app.mjs` renders the views, controls when answers are evaluated, and presents feedback. The shared paradigm renderer serves both set mechanics, while the shared answer renderer reserves space for correctness markers. `guidance.mjs` manages optional local guidance and independent dismissal preferences. The grading model retains deferred whole-selection grading for choice questions. Changing a deferred choice produces no feedback before model-level submission. The released module offers immediate-feedback practice.

## Quick Greek Conventions and Product-Wide Proposals

Quick Greek v0.5 uses the conventions below. They are proposed for future modules where appropriate. The approved platform requirements are in the [standards index](../docs/standards/README.md). The conventions here document Quick Greek; any extension beyond approved platform requirements remains proposed.

- Randomize the challenge, not the interface. Randomize Greek forms and endings when they are the choices being tested. Keep grammatical property choices in the conventional order defined in `content.mjs`, including for subsets. Render case labels vertically in full-width rows with accessible touch targets.
- Emphasize the Greek form or grammatical target first, with grammatical context supporting it. Use concise instructions.
- Keep choices and paradigm dimensions stable through feedback and disabled states. Keep the original arrangement on revisits.
- Share components across related educational mechanics. Give immediate feedback without unnecessary layout changes, distinguish selection from completion, and reduce interaction effort while preserving linguistic rigor.

## Reinforcement

The first incorrect attempt on a tagged property queues the pattern if the current practice pool has a different source form with the same pattern. In multi-parsing, reinforcement evaluates tagged properties on the first complete submission. Editing a draft does not trigger feedback or reinforcement. The scheduled follow-up remains available when the learner corrects the original error. The earliest follow-up comes after two intervening questions, measured from the furthest question already generated. The scheduler chooses a compatible question with a different form and avoids sources from the two most recent questions when choosing reinforcement. A pattern has at most one pending follow-up and a five-position cooldown after delivery. The scheduler inserts follow-ups only as new questions are generated, so revisiting a question never changes its original content or option order.

Initial pattern tags cover aorist passive voice, first-aorist infinitive tense, feminine dative plural case, and masculine accusative plural case. Short sessions and narrow custom filters may leave too little room or no alternate form for reinforcement. Ordinary mixed practice can also show related forms independently of the reinforcement queue. Very small pools repeat across the session.

## Content and Linguistic Scope

The exercises are original. Forms use standard Attic classroom paradigms, with reference to Herbert Weir Smyth's [Greek Grammar](https://www.ccel.org/s/smyth/grammar/html/toc_uni.htm) for inflection and [Wiktionary's λῦσαι entry](https://en.wiktionary.org/wiki/%CE%BB%E1%BF%A6%CF%83%CE%B1%CE%B9) for the shared infinitive and imperative spelling. The forms and paradigms are curated directly in source. There is no runtime morphology service or inflection generator.

The bank covers finite verbs, infinitives, participles, nouns from three declensions, adjectives, articles, pronouns, verb and declension endings, and morphological agreement. The v0.4 audit checked prompts, context, targets, and distractors throughout the bank. Paradigm prompts retain the reference needed to identify the requested endings. Isolated parsing asks for grammatical properties without revealing them in a qualifier. Options represent plausible classroom categories, including Present, Future, Aorist, and Perfect for the nonfinite exercises. The definite article has no distinct vocative form. Rare paradigms and additional tense categories are outside the current inventory.

- παιδευθέντες, λυθέντες, and λύσαντες accept both Nominative and Vocative. The λυθείς record also includes its masculine singular vocative, which leaves the existing intruder outcome unchanged. [Participial paradigm](https://en.wiktionary.org/wiki/%CE%BB%CF%85%CE%B8%CE%B5%CE%AF%CF%82)
- λῦσαι accepts the aorist active infinitive and the finite aorist middle imperative as separate readings. The tense prompts for λῦσαι and παιδεῦσαι ask about the isolated spelling. [λῦσαι reference](https://en.wiktionary.org/wiki/%CE%BB%E1%BF%A6%CF%83%CE%B1%CE%B9)
- τούτοις accepts both Masculine and Neuter. Existing recognition questions retain the paired person and number readings of ἔλυον and ἔλαβον, the indicative and subjunctive of τιμῶμεν, and the finite and participial readings of λύουσιν.

Complete Parsing now includes ἔλαβον as an exercise on an already supported form. Its First Singular and Third Plural readings remain separate full combinations. The same interaction serves the existing ambiguous participles, pronoun and λῦσαι. Dialectal alternatives, accent variants beyond the displayed spelling, syntactic function, and interpretation in passages remain outside the bank.

## External Usability Findings

On December 7, 2026, two classmates responded enthusiastically to Quick Greek and Principal Parts Lab. The session highlighted opportunities to make practice paths easier to find, make partial completion more obvious, and reduce repeated interaction for valid alternative parsings.

One student repeatedly chose Future over Aorist for infinitives and explained, “but it doesn’t have an augment.” A reminder that the form was an infinitive helped the student recognize the distinction. Aorist participles may prompt similar confusion. Future contrastive practice could explore the scope of the augment, finite and nonfinite forms, future and first aorist morphology, imperfect and second aorist morphology, and relationships between grammatical properties. This remains a future educational opportunity.

## Testing

Run the model tests from the repository root.

```sh
node --test --test-reporter=spec tests/quick-greek.test.mjs
```

Serve the repository over HTTP and run the browser suite with Playwright and Chromium available in the test environment. Set the base URL to the repository root of the server or publication, including its trailing slash. The application itself has no package dependencies.

```sh
python -m http.server 3000
GREEK_TEST_URL=http://localhost:3000/ CHROMIUM_PATH=/usr/bin/chromium node tests/quick-greek.browser.cjs
```

The browser suite checks 320, 375, 390, 430, and 1024 CSS-pixel widths, drills through the mechanics and navigation, compares answer bounds and paradigm heights before and after feedback, checks persistent configuration navigation, independent bulk actions and parsing result scrolling, and smoke-tests the Lab worksheet, Greek keyboard, and Reveal Cards. For manual inspection, check Greek accents and breathing marks, wrapping of long choices, visibility of navigation after feedback, and keyboard focus. Test on an actual iPhone in Chrome with the browser controls expanded and collapsed, particularly during long parsing exercises. Simulated Chromium viewports do not exercise iOS browser behavior.

## Deferred Work

Review the landing-page hierarchy, guidance, and scrolling through parsing slots on an actual iPhone in Chrome. The v0.5.1 viewport and configuration changes await product-owner verification. Pause active development after verification while awaiting the next external usability round. Assessment, an expanded content bank, persistent session recovery, mastery tracking, reporting, games, contextual syntax, accounts, and a platform homepage remain outside v0.5.

Site-wide Light and Dark appearance is an approved future requirement. A System option and shared theme architecture are proposals awaiting a product decision.
