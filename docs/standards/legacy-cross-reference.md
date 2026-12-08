# Legacy Standards Cross-Reference

The earlier [root standards document](../../PRODUCT-STANDARDS.md) used principle titles as identifiers. The corresponding v1.0 IDs are below.

| Earlier principle | v1.0 reference |
| --- | --- |
| Preserve the Learning Challenge | [DP-01](design-principles.md#dp-01) |
| Design for Discoverability | [DP-04](design-principles.md#dp-04) |
| Respect Established Mental Models | [DP-05](design-principles.md#dp-05) |
| Maintain Learning Momentum | [DP-06](design-principles.md#dp-06), [DP-07](design-principles.md#dp-07) |
| Provide a Clear Next Step | [DP-08](design-principles.md#dp-08), [NAV-02](navigation.md#nav-02) |
| Make Navigation Predictable | [DP-08](design-principles.md#dp-08) |
| Separate Input From Assessment | [DP-09](design-principles.md#dp-09) |
| Respect Different Learning Preferences | [DP-10](design-principles.md#dp-10) |
| Make Guidance Available, Not Obstructive | [DP-11](design-principles.md#dp-11) |
| Present Only Relevant Controls | [DP-12](design-principles.md#dp-12), [NAV-06](navigation.md#nav-06) |
| Protect Student Work | [DP-15](design-principles.md#dp-15), [NAV-04](navigation.md#nav-04) |
| Design for Mobile From the Beginning | [DP-20](design-principles.md#dp-20) |
| Provide Academically Defensible Feedback | [DP-17](design-principles.md#dp-17), [INT-25](interaction-patterns.md#int-25) |

## Retained Platform Detail

These requirements carry forward from the earlier standards. See the [changelog](CHANGELOG.md) for explicit supersessions and the [module index](../modules/README.md) for module-specific details.

- Use progressive disclosure and instructor-aligned defaults. Make advanced functions discoverable and optional. Resolve underlying usability issues with visible cues before adding onboarding.
- The host supplies configurable module-specific behavior to shared learning components. Keep active fields and labels visible as the keyboard and browser controls resize the viewport. Typing preserves scroll position, focus, cursor, and layout.
- Normalize Unicode consistently. Apply only the combining mark for iota subscript. Use accessible names for the standalone main diacritic icons and distinguish group labels through spacing and typography. Keep More's diaeresis and breve icons and labels alongside layout controls and Clear.
- Put “Select a letter to add marks” next to the letter strip. Preserve selected-letter indication, cursor, and answer when opening More or help. Layout changes also preserve the field and selection.
- The Backspace accessible name is **Backspace**. Deletion immediately before the caret is grapheme-aware.
- Keep tutorial instructions and input adjacent to the real keyboard. Use a dedicated temporary view if practice would compete for space, restore practice focus and state afterward, and use a same-origin shared preference for completion or explicit dismissal where applicable. The lifecycle for first-use guidance remains deferred.
- Choose capitalization by exercise context. Isolated vocabulary is generally case-insensitive. Proper nouns, openings of sentences and quotations, and passage-specific editorial conventions may warrant separate feedback. Follow the text or instructor for editorial conventions. Preserve the brand spelling **Let’s Get Greeky** and accurate singular and plural wording.
- Use consistent forward and return controls. Where those destinations apply, **Practice Modes** opens mode selection and **Practice Settings** opens configuration.
