# Brand Identity r01 verification and asset rights

This is the reviewable specification collection reconstructed from the approved Issue #54 decisions. The three owner-held visual boards were unavailable for direct comparison. The record carries their approved evidence digests. The matched captures show the actual cleared specimens and are new implementation evidence.

## What ships in this package

The runnable views cover palette, full wordmark specification, LGG specification, revised Gamma B specification, optical lockup geometry, brand language and Cerby usage. The palette and language are usable as structured values in the sealed record. Wordmark and lettermark names in the specimen are review copy in system UI. No artwork or font is embedded.

## Asset provenance and holds

- Fraunces upstream is SIL Open Font License 1.1. The retrieved upstream license text matched the approved SHA-256. The upstream release 1.000 static Fraunces 72pt Bold TTF hashes to `acc35c0f1844526ea632fdb415b89f4596feebac551b47ff9bd1c6947d5db699`. Upstream static files and tested instances of the variable build did not match the handoff hash. Chromium CDP confirmed the alternate static file rendered as Fraunces 72pt Bold with no fallback in the private probe. At 62 CSS px, its measured full-mark advance/ascent/descent was about 466/49/15 px. That is a different build and only a diagnostic measurement. Exact wordmark bounds, lockup alignment, artwork clear space and minimum size remain unverified. [Upstream release](https://github.com/undercasetype/Fraunces/releases/tag/1.000) · [OFL text](https://github.com/undercasetype/Fraunces/blob/7ccdec31c6028118dce3e47fe864e3744460371d/OFL.txt)
- Georgia outline licensing remains unresolved. The existing approved favicon and public exclusion are unchanged. The local-only Chromium probe preserved the original glyph, changed only the decorative stroke path, and rendered original, B and no-stroke fallback at 16, 32, 48, 64 and 180 device pixels over light and dark surround colors. At 16 px the stroke is subpixel and visually weak. At 32 px and larger the revised stroke remains separately rendered from the glyph. No default fallback or application favicon recommendation is inferred. Exact lockup and native tab/icon tests remain open. The probe's SVGs and rasterizations stay outside Git and public Studio.
- PR #53 contains the owner-approved Cerby master. Its retrieved file is 108610 bytes, 1535 × 1024 and hashes to `b29afac6961586bbd4c06b71d5533e30674f238f4f10d2f3bb45e32305301028`. The brand collection records the usage and composition. PR #53 remains the source preservation dependency. Public redistribution and any display derivative need separate clearance. [Cerby master PR](https://github.com/beethovenday/lets-get-greeky/pull/53)

## Browser checks

Matched Light/Dark captures cover 390 px palette and Cerby, 1080 px lockup specifications, and 320 px brand language at 200% text. Review checks cover all seven views across those appearance and scale boundaries, accessible names, keyboard appearance switching, standalone access, Back to Design Studio and search. Base-ink contrast on brand surfaces is 12.60:1 Light and 13.74:1 Dark. Copper on brand surfaces is 5.21:1 Light and 5.89:1 Dark.

[Canonical handoff](https://github.com/beethovenday/lets-get-greeky/issues/54#issuecomment-7798472300)
