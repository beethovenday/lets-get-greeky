# Future exploration and unresolved decisions

[Product Standards Index](README.md)

These items identify exploratory or unresolved work. The standards index records approved requirements. The sections below distinguish strategic approvals from proposals and implementation decisions.

Context-specific layout and component specifications, icon library, responsive behavior; learning accommodations; first-use guidance and tutorial lifecycle; Undo placement/persistence/subsequent edits; streak eligibility, thresholds, reset rules, haptics, animations and mascot; module-specific configuration defaults and compatibility; alternative forms, dialects, ambiguous interpretations and diagnostics; variable Quick Greek parsing schemas and automatic evaluation; mastery, spaced repetition, history and improvement metrics; syntax methodology and permissions; repository structure and handbook publishing mechanism.

Streaks, haptics and mascot celebrations are future concepts. Exact metric defaults and configuration options are module-specific.

Undo placement, persistence and subsequent-edit behavior remain unresolved.

Future learning accessibility research: adjustable typography/spacing, dyslexia, attention, working memory, focus modes, persistent instructions, pacing, session length and motivation. No specific accommodation approved; evaluate Greek typography rather than assuming effectiveness.

The [accepted Stage 01 foundation references](visual-design.md) specify functional colors in Light and Dark, English and Greek type roles, spacing, radii, borders and control sizes. Principal Parts Lab and Quick Greek are the initial adoption scope. Broader production adoption, review of local overrides and physical-device and VoiceOver verification remain open.

Context-specific layout, breakpoints, elevation, icon library and motion specifications remain deferred. The accepted Stage 02 control specification is recorded under SEL-04 and CTL-01. Vocab Vortex adoption and physical verification remain open. Final production appearance-control presentation is deferred to Stage 03 Header Composition. A System appearance option and broader theme architecture remain proposals. [Explicit Light and Dark choices](visual-design.md#approved-future-appearance) are an approved platform requirement.

### PP Lab Results and Review Follow-up

Stage 02R preserves the recovered 08A–08E decisions in the development reference library. The 08D corrective task remains separate. Compare optional review expansion, flanking navigation and the transition from compact to full actions with the approved composition. Preserve existing review and retry behavior until that work is authorized. A historical review prototype recording was recovered. The identity of the separately cited scroll-issue recording and original interactive source remain unresolved. Physical-device and VoiceOver checks, viewport behavior and the intermittent scroll-bounce investigation remain open. Stage 03 awaits explicit Stage 02R acceptance.

### Reveal Cards Sorting Preference

A separate Card Sorting preference is deferred. Before considering it, determine how turning sorting off would affect Still Learning and Got It, swipe classification, previously classified cards, and the results, review and repetition flows. Current classification remains available.

### Proposed Educational Feedback Clarification

Proposal for INT-23, INT-24, INT-25 and UXW-17, pending product-owner approval as platform wording. Confirm success and explain a specific evaluated answer when the explanation adds value. Put feedback with the evaluated response. Preserve remaining-answer information without revealing outstanding answers. Explain evidence from the form or relationship and avoid general analytical procedures or diagnoses of student reasoning. Quick Greek applies this direction to its existing mechanics. A wider module audit remains open.

### Approved Strategy for Integrated Practice

Quick Greek is where you go when you want to practice Greek. The dedicated modules are where you go when you know what you want to practice.

Quick Greek should eventually combine compatible morphology, vocabulary, principal-parts, and syntax practice. Dedicated modules retain specialized depth. Students should be able to start broad practice, focus temporarily, and return without losing work or repeating configuration. Explore shared capabilities, content and grading, student-directed transitions, and distinctions among topics, skills, targets, mechanics and practice environments. Review UXW-19 and UXW-20 before changing terminology. Mega Kleos may become a collaborative consumer. This is strategic approval. Interfaces and architecture remain deferred.

### December 17 IA exploration — interconnected practice capabilities

The product owner identifies the Greek keyboard as LGG's flagship functional element and Quick Greek as its flagship practice experience. The initial independent PP Lab and Quick Greek development must not be mistaken for a permanent academic or architectural separation. Principal parts relate to vocabulary and morphology; morphology relates to syntax; lexical meanings can depend on grammatical context. A student may want principal-part recall, endings, and parsing in one compatible Quick Greek session, while PP Lab remains a dedicated practice destination.

**Owner-approved direction:** Preserve the module-first information architecture with logical grouping. Explore an independent shared Vocabulary Library, contextually accessible from modules, and direct mode navigation without automatically starting practice. Configuration options are not global navigation destinations; retain contextual configuration and approved session-preservation behavior. Exact navigation composition, mode entry, library presentation, and state handling remain subject to design review.

**Deferred cross-module review:** Examine which existing question types and practice mechanics can be reused by other practice environments, how shared curated lexical/form/passage data and question generation can support multiple objectives, and how eligibility, educational variety, grading, feedback, session configuration, and academic permissions constrain reuse. Distinguish shared practice capabilities and resources from the modules that present them, using UXW-19/20. Do not infer that every question, mechanic, or grading policy is interchangeable. Preserve dedicated module depth, approved behavior, and restricted-content protections. Evaluate mixed principal-part and ending practice as a concrete example; no new exercise, schema, engine, integration, or migration is authorized. This is an owner-directed follow-up to the existing integrated-practice and shared-vocabulary strategies, independent of the navigation exploration and current acceptance or release work.

### Approved Strategy for Shared Vocabulary

Preserve an active vocabulary pool that the student customizes across compatible activities. Practice refinements add activity-specific choices without replacing the original pool. The effective practice pool contains eligible curated content for the chosen learning objective. These are conceptual responsibilities. The vocabulary pool provides material for practice and may serve objectives other than vocabulary recall.

Check eligibility and educational variety before starting. Allow practice with sufficient content. For limited content, explain the limitation and let students adjust or deliberately proceed. With no compatible content, explain the prerequisite and prevent starting. Never silently change selections. Distinguish eligibility from suitability when suggesting additions. Students accept suggestions or manually select eligible words from a collection or the wider pool. Allow temporary additions and saved refinements for educationally compatible activities without clearing the active pool. A familiar item excluded from recall can remain suitable for a different skill.

Open questions include shared architecture for lexical entries, forms, principal parts and curated exercises, eligibility and variety thresholds, suggestion criteria, management and removal of refinements, applicability beyond the originating mode, and how fixed passages fit. Distinguish vocabulary familiarity, mastery and suitability. Clarify shared vocabulary management and Vocab Vortex’s dedicated practice role. A visit may contain several practice activities, and an activity may eventually resume across visits. Keep student-facing session semantics separate from storage, authentication and cross-device implementation. Algorithms, persistence, accounts and integration remain deferred.

### Future Personalized Practice

Explore recommendations and review sets based on demonstrated performance and student-identified needs. Direct students toward practice. Performance tracking, mastery models and automated recommendation or review-set generation remain deferred. Preserve Quick Greek’s existing reinforcement. The December 10 landing-page prototypes, multiple-parsing redesign, automatic parsing submission, and expanded parsing schemas also remain deferred.


## Academic References and Practice Follow-Up

Explore appropriate academic references and approved instructor-aligned textbook links. Explore student-controlled practice summaries for focused instructor conversations and performance-informed practice recommendations that do not diagnose a student’s reasoning. No reference integration, summary sharing or recommendation engine is approved for implementation here.

## Contextual Dismissal

Explore consistent contextual dismissal for keyboards, menus and popovers. Track the accepted keyboard End target size and the intermittent scroll bounce as separate findings. The technical cause of the bounce remains unverified.

### PP Lab configuration follow-up

Retain the combined worksheet and answer-key print workflow pending a decision about separate action destinations. Verify full-width sticky launch, validation and focus on physical devices. Consider wider adoption of aligned disclosure composition only after PP Lab verification and separate authorization.

### Configuration preference follow-up

The four preference and ordinary selection treatments and their geometry distinctions are approved under SEL-04. Accent grading terminology, keyboard placement and More, keyboard defaults, and Worksheet Presentation composition remain separate. Exact Studio r02 approval, production adoption and physical-device and assistive-technology verification remain open.

### Results and Review follow-up

Investigate whether a skipped response needs presentation distinct from unanswered. Reveal Cards Unsorted remains a separate classification state. The exploratory expandable full definition gloss remains deferred. Future objective definition grading requires instructor methodology, permission and provenance, and a shared vocabulary contract for variants, synonyms, spelling and additional meanings. 08D Studio verification leaves actual viewport transitions, assistive technology and intermittent scroll bounce open.

### Empty-state design

Investigate actual entry paths and shared treatments for no cards, no filtered results, no eligible repetition targets and session recovery. The 08D No Cards fixture remains a defensive illustration with repetition unavailable. Its presence supplies no production entry contract.

### Shared Greek keyboard adoption and device checks

The owner accepted the exact sealed r02 reference. Student preview adopts the approved keyboard in Principal Parts Lab. Track actual-site acceptance separately.

Carry forward No PP terminology and same-item automatic advancement user testing, Reverse Recall identification-section composition, Georgia Greek Extended coverage, physical-device and VoiceOver testing, provisional 08B viewport behavior and intermittent scroll bounce.

Future connected-text and composition environments require multiple-accent editing by design. This remains separate from PP Lab adoption. Native iOS shaping for invalid combining-mark sequences remains a device verification item.
