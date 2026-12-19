# Visual Design System

[Product Standards Index](README.md)

#### VIS-01

Learning content first.
#### VIS-02

Compact density without compromising readability or accessible controls.
#### VIS-03

Functional grouping via alignment, proximity, headings, spacing and boundaries.
#### VIS-04

Meaningful containers, not a card around everything.
#### VIS-05

Put a persistent label alongside a compact simple control where space permits. Allow the label and control to reflow without losing their association.
#### VIS-06

Use headings or legends above one-to-many control groups. Size preference controls to content and purpose while preserving accessible targets.
#### VIS-07

Purposeful recognizable icons.
#### VIS-08

Combine text and icon only when useful.
#### VIS-09

Consistent icon meaning; semantic accuracy overrides library consistency.
#### VIS-10

Semantic color for selection, focus and evaluation. In answer entry, preserve a single solid copper field boundary and show sequential focus independently of that boundary. The keyboard tutorial retains a neutral preview field and uses copper on the strip. Neutral dashed boundaries identify Expected or Reference values in review.
#### VIS-11

Neutral styling of legitimate decisions.
#### VIS-12

Proportionate evaluation emphasis.
#### VIS-13

No essential color-only communication.
#### VIS-14

Reflow for space, content length, scaling and orientation. Preserve the footprint across preference state changes and let controls grow when content or text size requires it.

Success and error colors communicate actual states; expected answers neutral; brand colors contextual.

## Shared Study Components

Use a clear hierarchy of ordinary, secondary and contextual utility controls. Place the primary action at the trailing edge when paired with a secondary action where space permits. Give selected responses a leading circular or square indicator according to choice type. Correct and Incorrect use a trailing check or cross and semantic evaluation colors. Use whitespace and text weight to distinguish contextual utility and secondary actions from the filled primary treatment. Keep per-action icon meanings consistent and preserve the left-facing outlined Backspace key or its Unicode equivalent. Keep disclosure summaries visible when collapsed. Use readable Greek prompts, persistent field labels and neutral dashed boundaries for expected and reference forms. Keep focus visible, including within written fields. Apply the same relationships in Light and Dark. Narrow and enlarged layouts may reflow to preserve readable controls and existing behavior.

## Approved Future Appearance

The initial branded release uses shared, explicit Light and Dark choices independent of device appearance. Changing the choice preserves active practice. Preserve the choice across included modules when browser storage is available. The Stage 01 reference assignments below apply to the included modules. Contrast and usability verification remain required.

See [Future Exploration](future-exploration.md) for deferred visual specifications.

## Stage 01 Foundation References

The owner-accepted Design System Consolidation Foundational Reference and Component Checkpoint, as confirmed in the Stage 01 authorization, establish the following functional assignments. Each pair gives Light first and Dark second.

- Page: #EFEAE1 / #14283F
- Control surface: #F8F5EF / #23394E
- Ordinary text: #192F44 / #F8F5EF
- Primary action: #192F44 / #D39568
- Primary action text: #FFFFFF / #14283F
- Selection and focus: #96572F / #D39568
- Filled preference selection text: #FFFFFF / #14283F
- Functional border: #7B7C76 / #798A9B
- Decorative divider: #C6C3BB / #4B5E71
- Correct text and border: #106427 / #8AF3A7
- Correct fill: #CCEECF / #1F5A4C
- Incorrect text and border: #A10E0E / #FABBBA
- Incorrect fill: #F5C5C1 / #582D3A
- Expected or reference border: #686661 / #B6B3AC

Brand colors identify the product. Functional colors communicate state. Ordinary selected controls retain the neutral surface and use a copper boundary and a visible non-color indicator. Draw a 2px selected boundary within the existing footprint. System preferences use the functional selection fill and its contrasting text under SEL-04. Selected preference text is bold. Filled primary actions, keyboard letters and passage selections retain their contextual treatments.

- System UI for English and Georgia for Greek, with a default line height of 1.3.
- Greek prompt 36px, Greek answer 26px and Greek passage 27px at regular weight.
- English body 16px regular, option 16px medium, supporting text 14px regular, field label 18px semibold, section title 20px bold and ordinary action 19px semibold.
- Outer spacing 14px, section spacing 10px, group spacing 12px, option spacing 6px and label spacing 4px.
- Ordinary radius 8px, functional border 1px and decorative divider 1.5px.
- Ordinary action minimum height 50px, general target reference 44px and Greek answer field minimum height 54px.

Type and spacing references scale with enlarged text. Compact utilities and 6px keyboard key radii remain contextual. In Light appearance the dark branded masthead uses a higher-contrast outline. Platform research on deferred component interactions remains separate from these accepted visual assignments.

### Control icon meanings

Back denotes return, and a destination chevron identifies navigation where needed. Disclosure chevrons show expansion and collapse. Settings opens configuration, Help opens assistance, More reveals additional operations, and Undo reverses the applicable action. Eye and crossed-eye treatments denote Reveal and Hide. Save records work, Search finds matching content, Filter narrows a view, and Pin keeps a chosen item accessible. Use those icons where their operations exist and use a text label or accessible name when needed. Academic check and cross indicators represent evaluated outcomes. The temporary Clear/Undo exception and keyboard treatments carry forward to their later review stages.

### Brand identity direction

The wordmark is “Let’s Get Greeky” and the lettermark is “LGG”. Use upright Fraunces Bold (700), natural tracking, and a single typeface throughout each mark. On Warm Off-White (#F8F5EF), use Midnight Ink (#192F44) for “Let’s Get” and copper (#96572F) for “Greeky”. On Deep Navy (#14283F), use Warm Off-White and copper (#D39568). The primary LGG and unboxed gamma use the appearance-specific copper. White and dark single-ink reproduction are alternatives. Keep these brand assignments separate from functional states and leave learning typography unchanged.

Use the unboxed gamma with the horizontal wordmark or lettermark as the primary lockup. Align the gamma’s lowest visible ink edge with the lowest visible ink edge of the capital L in “Let’s Get Greeky” or “LGG”, excluding descenders of the accompanying text. This supersedes the prior full-wordmark descender-inclusive bottom-ink alignment and applies across unboxed horizontal lockups in all contexts and appearances. Tiled alternatives align the tile bottom to the text ink, and stacked variants are centered with their own spacing. Standalone marks are available by context. The revised Gamma B direction preserves the previous glyph and tile geometry, with the shorter round-capped decorative stroke specified in the Studio. The prior sealed favicon and its distribution restriction remain in force. Exact artwork, clear space, minimum sizes and publication clearance are tracked separately from approval of the direction.

#### Approved horizontal wordmark spacing

Use owner-approved Treatment E for the evaluated unboxed Gamma B and Fraunces Bold full-wordmark lockup. The measured visible-ink gaps are 4.25 CSS px in the mobile specimen, 8 CSS px in the desktop specimen, and 9.75 CSS px in the enlarged specimen, in both appearances. These reference measurements describe the space between the gamma’s rightmost visible ink, including its decorative stroke, and the first visible ink of the wordmark. They establish no universal layout gap or spacing token.

Treatment E brings the irregular silhouettes closer while preserving character separation, legibility, optical balance, and the gamma’s identity as an independent symbol. Retain the evaluated proportions, typography, tracking, colors and decorative stroke; apply the separately approved elevated gamma alignment below. Responsive header composition, narrow viewport behavior and native accessibility remain open. Interim local Georgia use, portable artwork licensing and exact Studio revision acceptance remain separate from this spacing approval.

#### Approved horizontal gamma alignment

The owner approved the elevated-gamma direction on December 18, 2026 after comparing a static homepage header with a wordmark-only alternative and the previous descender-aligned lockup. Elevating Gamma B makes its decorative accent project above the wordmark while keeping the glyph’s form and independent identity. In the comparison specimen, Gamma B was translated upward by 11 raster px (approximately 5.5 CSS px at the depicted 390 CSS px viewport); this is reference evidence, not an alignment offset token. Use the visible bottom ink of the L as the anchor in exact future specimens. Preserve the horizontal gap decisions (Treatment E for the full wordmark, Treatment D for the abbreviated lockup), proportional scale, tracking, colors, glyph and stroke geometry. The short lockup has no lowercase descenders, so verify rather than assume it needs a vertical shift. Standalone symbols, tiled and stacked layout rules, and earlier sealed references remain unchanged. Exact new Studio revision, licensing, physical-device behavior, accessibility, and publication remain separate.

#### Approved Libertinus gamma and standalone direction (December 18, 2026)

The owner selected the Libertinus Serif Regular lowercase gamma to replace Georgia-derived Gamma B as the direction for new brand artwork, after evaluating alternatives to the unresolved Georgia portable-artwork permissions. The looped descender resembles the owner's own handwritten gamma (a downward-pointing fish); the owner explicitly approved the enlarged, optically balanced r02 standalone icon after comparing it with r01. This supersedes the previous glyph geometry for new artwork only, not the Fraunces Bold lettering, brand colors, learning typography, or historical sealed references. Do not retrospectively relabel earlier Georgia assets as cleared.

The approved standalone vector specimen is LGG-Libertinus-Gamma-Standalone-Icon-Candidate-r02.svg (SHA-256 cdd0d051387a6929d43531e555682582a3f4293232699ee45d32a6cda877dddc); its reviewed comparison is LGG-Libertinus-Gamma-Standalone-Refinement-r02.png (SHA-256 4452c1061fd76bebf680737efaf89ea3381d38dc2f69e1f41048d0740a0ff330). Both remain in the owner's private design records. In the 100-unit tile specimen the navy #14283F rounded square has radius 16; the copper #D39568 gamma has 56-unit ink height, optical center x=47 and ink top y=29. The independent round-capped accent runs from (65.5, 21.5) to (73.5, 13.5), stroke width 3.8. These are artwork coordinates, not platform spacing tokens. The loop remains delicate at 16 px; verify native favicon/app-icon rendering and required export sizes before replacement.

Source: Libertinus Serif Regular v7.051, Google Fonts ofl/libertinusserif/LibertinusSerif-Regular.ttf, blob 3312de54add3209f9a590dd75a2209c1e4c61d9f, SHA-256 81ea17858245163742c9f5ddf19e9c54667ee5e026708556fb1bf5dce7f92fae; SIL Open Font License 1.1. The OFL permits finished vector logo artwork from glyph outlines (see https://openfontlicense.org/ofl-faq/ and https://github.com/google/fonts/blob/main/ofl/libertinusserif/OFL.txt). The candidate contains no font program. If font software is distributed later, preserve the applicable notices and license; this approval does not authorize font redistribution or replacement of the learning fonts.

Carry the new glyph into the full and short horizontal lockups for separate visual approval, retaining elevated capital-L ink alignment, tight optical spacing direction E/D, established Light and Dark colors including the mixed Dark short lockup, and standalone all-copper LGG option. Recheck scale, visible gaps and accent placement against the new silhouette; old specimen measurements remain historical evidence rather than new universal tokens. No new lockup artwork, Studio publication, runtime asset replacement, student-staging deployment, or production release is approved by the standalone decision.
