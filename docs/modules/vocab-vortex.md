# Vocab Vortex

## Approved Module Summary

Vocab Vortex is dedicated vocabulary practice. Let’s Get Greeky helps students practice the Ancient Greek they have already learned. Quick Greek is for broad practice; dedicated modules give students depth when they know what they want to practice.

Start with a useful selection and make changing it discoverable. Keep lexical entries complete, separate practice targets from organizational choices, and assess the knowledge at the granularity appropriate to each exercise. The vocabulary resource can serve multiple modules in the future. This release leaves PP Lab and Quick Greek content independent.

## Initial Release

Vocab Vortex v0.1 offers Mixed Practice, Complete Lexical Entry, Definition Recall and Preposition Practice. It includes an illustrative collection, a starter subset, search, grammatical filters, saved personal sets, local resumption, objective assessment, and grouped review. A student can browse without changing current study targets. Combining collections deduplicates by lexical entry identity and leaves source membership intact. Temporary additions follow the session and do not change the active pool.

Greek answers use the production keyboard and tutorial. Isolated forms use single-accent editing; multiword answers support multiple accents. No PP follows contextual progression. The accepted PP Lab v0.15 baseline includes an oversized End target and an intermittent, unverified scroll-bounce cause. Both remain outside the keyboard scope of this release.

## Content and Provenance

The illustrative collection was independently assembled for this release. It has 71 entries across nouns, adjectives, verbs, prepositions, expressions and other forms. The starter selection is an overlapping subset. No course list, restricted material, or instructor-created assessment was used. The collection is neither comprehensive nor course-aligned. The application provides persistent access to Logeion.

Lexical reference: Henry George Liddell and Robert Scott, revised by Henry Stuart Jones with Roderick McKenzie, *A Greek-English Lexicon*, Oxford, 1940. Consulted the [Perseus Digital Library](https://www.perseus.tufts.edu/) edition in the [PerseusDL lexica repository](https://github.com/PerseusDL/lexica/tree/master/CTS_XML_TEI/perseus/pdllex/grc/lsj), whose digital text is [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The resource contains concise independently written glosses and curated lexical facts; it does not redistribute dictionary articles. Compare inflection patterns with [Smyth, *A Greek Grammar for Colleges*](https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.04.0007). No instructor has reviewed this inventory.

Headwords were cross-checked against the Perseus entries or their parent headwords for expressions. Relevant detailed checks include ἔχω A (both futures at n45996), δέω B (n24293) and the separate impersonal δεῖ entry, πείθω (n80327), υἱός (n106566), and the governed-case sections of the prepositions. Exercise inputs use curated principal parts and classical prose associations, not every historically attested dialectal or poetic usage. A blank curation slot means unknown in this resource. An explicit missing marker has separate semantics. Two-termination adjectives assess the distinct neuter form and identify the shared masculine/feminine form during review. Identity is keyed by stable ID, independently of a displayed form.

## Compatibility and Sessions

The effective pool is the active selection plus temporary eligible additions, filtered by the mode. Preposition Practice requires curated case–meaning associations. All entries provide lexical objectives in the other modes. A zero-question selection is blocked. A single eligible entry, or a Mixed Practice pool spanning one word class, triggers a variety warning and permits intentional continuation. These are transparent launch heuristics, not educational thresholds. Review the criteria with students before extending them or adding recommendations.

Storage uses a versioned, origin-local record. It snapshots the original targets, additions, preferences, generated questions, checked feedback, entered responses, position, and last actual practice interaction. Browsing and changing future preferences do not alter that snapshot. There is one unfinished session per mode. Replacement and intentional discard require confirmation. Finishing ends that unfinished session; results remain available during the current review. There is no expiration or account synchronization. If storage is unreadable or has an unsupported revision, preserve the existing record and run the visit in memory. A write failure produces a visible notice. On detecting a change from another tab, the older tab stops saving to avoid overwriting that change. Multi-tab collaborative editing and persistent completed-round history are outside v0.1.

## Grading and Acceptance

Deterministic rules live separately from presentation. Greek spelling, breathing and accent policies operate independently. Casual spelling has the approved final-sigma tolerance. Genuine diphthong placement is handled separately, with conventional-form feedback. Required form groups and individually acceptable alternatives are separate. A blank stays unanswered. A valid case–meaning association supplies one acceptable gloss for a given case.

English grading uses curated glosses, optional articles and infinitival “to,” and the explicitly approved typo examples “in teuth,” “persaude,” and “competiton.” A wider typo algorithm awaits review. Added wrong meanings invalidate an answer; an incomplete but compatible construction can accompany a fully correct meaning. For the provisional δέω fixture, the impersonal gloss “it is necessary” requires an infinitive; an accusative subject is compatible when supplied. For πείθω, the provisional “obey” rule requires middle voice and dative. These are product grading choices. The πείθω construction rule is provisional and may need mode-specific refinement.

The owner-supplied 47 scenarios and eight follow-ups are reconciled in `tests/vocab-vortex-scenarios.test.mjs`. Each case checks the outcome and applicable feedback. Examples outside the illustrative collection use grader fixtures. The βέλτιστος positive-form question tests single-choice grading without adding a degree-identification exercise. For No PP, typed “blank” is explicit, while an empty response remains unanswered. Browser tests cover the staged practice experience; physical Chrome for iOS checks and owner acceptance remain separate.

## Future Direction

Defer linked course copies and exclusions, saved dynamic combinations, vocabulary suggestions, folders and pinning, academic-context preferences, persistent compatible refinements and a full session manager. Future retention choices remain seven days, thirty days by default, ninety days, and until discarded. Any future session expiration must leave saved sets and completed history intact. Shared vocabulary data, grading reuse and course or textbook references require separate integration and permission decisions.


The [approved shared strategy](../standards/future-exploration.md#practice-scope-and-academic-context) prefers student activation of weekly course sets. Activation contributes to the active pool. Saving a combined collection is a separate choice. Preserve lexical deduplication, source membership and temporary additions. Course collections and linked updates, exclusions and dynamic combinations remain future integration work. Academic-context preferences may inform relevance under [DP-21](../standards/design-principles.md#dp-21).

## Physical Acceptance Checklist

- After merge and Pages deployment, confirm Vocab Vortex displays v0.1 in Chrome for iOS. Check narrow portrait and landscape, enlarged text, and Light and Dark appearance.
- Start Mixed Practice immediately, then try changing targets, combining collections, and adding temporary eligible entries. Check a correct and an incorrect selection and the typed submission action.
- In Complete Lexical Entry, edit a marked letter, tap the answer or use End to resume ordinary entry, and advance through Greek fields to native English. Enter No PP, check field visibility as the toolbar moves, and resume a partly completed round after reload.
- Try both definition directions and the three preposition tasks. Review submitted values and expected forms. Confirm incorrect and unanswered responses stay distinct, missed-entry practice narrows the pool, and Restart Full Set restores the original targets.
- Spot-check canonical principal-part feedback, the case-and-meaning requirement, and unobtrusive acceptance of approved English typos. Record any Chrome for iOS findings independently of Chromium and axe results.

## Stage 02 controls

Stage 02 defines shared controls for later adoption. Audit selection scope, bulk actions, indication of incompatible options, and the boundary between choosing a mode and launching it before integrating these components.
