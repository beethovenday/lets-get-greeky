# Quick Greek v0.4

Initial product acceptance candidate, pending final product-owner verification.

Quick Greek builds morphological recognition and parsing fluency through short, selection-based Ancient Greek exercises. It runs at [the Quick Greek route](https://beethovenday.github.io/lets-get-greeky/quick-greek/) on the same GitHub Pages site as Principal Parts Lab. GitHub Pages publishes the root of `main`. The root page remains the Lab.

## Product Requirements

- **Quick Start** begins randomized continuous practice. **Focused Practice** offers Ending Patterns, Rapid Recognition, Complete Parsing, and Find the Intruder. **Customize Practice** filters by topic and question type and offers continuous sessions or sessions of 5, 10, 15, or 20 questions. A selection must produce at least one compatible question. Custom settings are saved on successful start in local storage where available.
- Each selection receives immediate feedback. On multiple-answer questions, evaluated choices stay marked while students look for the remaining valid answers. Completion is shown when all valid choices have been found. **Next Question** advances from any answer state, **Previous** restores earlier work, and **‹ Quick Greek** in the practice header returns to the module landing page. Fixed sessions show a counter and end with **Finish Practice**.
- Follow the [shared product standards](../PRODUCT-STANDARDS.md) for mobile-first layout, typography, capitalization, focus, touch targets, and feedback that communicates meaning beyond color. Quick Greek uses immediate feedback for individual selections as specified above. The Lab's explicit submission and keyboard behavior continue to apply to its written exercises.

## Mechanics

| Mechanic | Interaction |
| --- | --- |
| Rapid Recognition | Choose one grammatical answer or identify all valid answers with feedback on each selection. |
| Reconstruct the Set | Fill labeled positions in order. An incorrect choice leaves the position open. Identical endings share one option with multiple available copies. Complete person-and-number paradigms display Singular and Plural side by side. Each column reads First, Second, Third from top to bottom. Selection moves down Singular before Plural. Reuse this layout for compatible complete paradigms. Single-number paradigms put the number in the context and display compact rows in grammatical order. |
| Complete the Set | Fill endings from one shared answer bank. The first unresolved blank is active initially. Correct selections fill it and move to the next unresolved blank. Students may select any unresolved blank, and filled blanks stay locked. |
| Find the Intruder | Read the prominently displayed grammatical property and choose the sole incompatible form. |
| Corresponding Forms | Read the given form and the labeled target side by side. A correct answer fills the target position. |
| Shared Properties | Identify a property that applies to all displayed forms. |
| Complete Parsing | Identify the requested fields. Finite verbs use Person, Number, Tense, Mood, Voice. Other forms keep their applicable fields and ordering. Correct selections have an accessible visual marker. Incorrect selections receive inline retry feedback. Completion displays any relevant grammatical explanation. Ambiguous properties retain each accepted selection and announce when additional valid answers remain. Whole analysis rows govern compatibility and completion. |

## Architecture

- `content.mjs` stores attested forms with stable IDs, lemmas, topics, complete interpretation rows within the supported scope, explanations, and optional property-to-pattern mappings. Paradigms store ordered labeled positions separately from the exercises that use them.
- `questions.mjs` combines curated prompts with deterministic construction and topic/mechanic compatibility filtering. Intruder and shared-property groups check the relevant interpretations during construction. Tests check answer coverage, distinct options, and repeated-ending counts.
- `grading.mjs` validates selections and records attempts per question, property, or sequence position. Parsing checks candidate properties against the same analysis row as the other confirmed properties.
- `session.mjs` holds randomized form and ending options, conventionally ordered property options, question history, departure state, and reinforcement in memory. `preferences.mjs` stores customization locally under a module-specific key.
- `app.mjs` renders the views, controls when answers are evaluated, and presents feedback. The shared paradigm renderer serves both set mechanics, while the shared answer renderer reserves space for correctness markers and repeated-ending counts. The grading model retains deferred whole-selection grading for choice questions. Changing a deferred choice produces no feedback before model-level submission. The released module offers immediate-feedback practice.

## Quick Greek Conventions and Product-Wide Proposals

Quick Greek v0.4 uses the conventions below. They are proposed for future modules where appropriate. The existing shared product standards continue to govern Principal Parts Lab.

- Randomize the challenge, not the interface. Randomize Greek forms and endings when they are the choices being tested. Keep grammatical property choices in the conventional order defined in `content.mjs`, including for subsets. Render case labels vertically in full-width rows with accessible touch targets.
- Emphasize the Greek form or grammatical target first, with grammatical context supporting it. Use concise instructions.
- Keep choices and paradigm dimensions stable through feedback, counter changes, and disabled states. Keep the original arrangement on revisits.
- Share components across related educational mechanics. Give immediate feedback without unnecessary layout changes, distinguish selection from completion, and reduce interaction effort while preserving linguistic rigor.

## Reinforcement

The first incorrect attempt on a tagged property queues the pattern if the current practice pool has a different source form with the same pattern. Correcting the original answer updates the attempt record and keeps the scheduled follow-up. The earliest follow-up comes after two intervening questions, measured from the furthest question already generated. The scheduler chooses a compatible question with a different form and avoids sources from the two most recent questions when choosing reinforcement. A pattern has at most one pending follow-up and a five-position cooldown after delivery. The scheduler inserts follow-ups only as new questions are generated, so revisiting a question never changes its original content or option order.

Initial pattern tags cover aorist passive voice, first-aorist infinitive tense, feminine dative plural case, and masculine accusative plural case. Short sessions and narrow custom filters may leave too little room or no alternate form for reinforcement. Ordinary mixed practice can also show related forms independently of the reinforcement queue. Very small pools repeat across the session.

## Content and Linguistic Scope

The exercises are original. Forms use standard Attic classroom paradigms, with reference to Herbert Weir Smyth's [Greek Grammar](https://www.ccel.org/s/smyth/grammar/html/toc_uni.htm) for inflection and [Wiktionary's λῦσαι entry](https://en.wiktionary.org/wiki/%CE%BB%E1%BF%A6%CF%83%CE%B1%CE%B9) for the shared infinitive and imperative spelling. The forms and paradigms are curated directly in source. There is no runtime morphology service or inflection generator.

The bank covers finite verbs, infinitives, participles, nouns from three declensions, adjectives, articles, pronouns, verb and declension endings, and morphological agreement. The v0.4 audit checked prompts, context, targets, and distractors throughout the bank. Paradigm prompts retain the reference needed to identify the requested endings. Isolated parsing asks for grammatical properties without revealing them in a qualifier. Options represent plausible classroom categories, including Present, Future, Aorist, and Perfect for the nonfinite exercises. The definite article has no distinct vocative form. Rare paradigms and additional tense categories are outside the current inventory.

- παιδευθέντες, λυθέντες, and λύσαντες accept both Nominative and Vocative. The λυθείς record also includes its masculine singular vocative, which leaves the existing intruder outcome unchanged. [Participial paradigm](https://en.wiktionary.org/wiki/%CE%BB%CF%85%CE%B8%CE%B5%CE%AF%CF%82)
- λῦσαι accepts the aorist active infinitive and the finite aorist middle imperative as separate readings. The tense prompts for λῦσαι and παιδεῦσαι ask about the isolated spelling. [λῦσαι reference](https://en.wiktionary.org/wiki/%CE%BB%E1%BF%A6%CF%83%CE%B1%CE%B9)
- τούτοις accepts both Masculine and Neuter. Existing recognition questions retain the paired person and number readings of ἔλυον and ἔλαβον, the indicative and subjunctive of τιμῶμεν, and the finite and participial readings of λύουσιν.

Per-field selections represent alternatives supported by the recorded analyses. The first selection in a field must fit a recorded interpretation with the existing selections. An additional valid selection in an answered field can open a second reading. Completion requires every recorded interpretation's requested values to be covered. The interface does not ask learners to enumerate individual full parse tuples. Review whether the alternative readings and classroom terminology match the course conventions, especially the isolated infinitive and imperative spellings. Dialectal alternatives, accent variants beyond the displayed spelling, syntactic function, and interpretation in passages remain outside the bank.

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

The browser suite checks 320, 375, 390, 430, and 1024 CSS-pixel widths, drills through the mechanics and navigation, compares answer bounds and paradigm heights before and after feedback, and smoke-tests the Lab worksheet, Greek keyboard, and Reveal Cards. For manual inspection, check Greek accents and breathing marks, wrapping of long choices, visibility of navigation after feedback, and keyboard focus. Test on an actual iPhone in Chrome with the browser controls expanded and collapsed, particularly during long parsing exercises. Simulated Chromium viewports do not exercise iOS browser behavior.

## Deferred Work

Product acceptance follows device testing and owner review. Review vertical case rows, alternative-case feedback, and scrolling through a long parse on an actual iPhone in Chrome. After verification, pause active Quick Greek development. Assessment, an expanded content bank, persistent session recovery, mastery tracking, reporting, games, contextual syntax, accounts, and a platform homepage remain outside v0.4.

Site-wide Light and Dark appearance is an approved future requirement. A System option and shared theme architecture are proposals awaiting a product decision.
