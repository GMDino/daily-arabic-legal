# Daily Arabic — Soft Graphite / Flat Pastel

## Status and reference

This is the selected direction from the single-character test `comic-pencil-refined-final.png`, not a claim that earlier full carousels met this standard. The base reference is `.hoplite/artifacts/local-illustration/comic-pencil-refined-final.png`; the current master with the requested stronger nose and mouth is `.hoplite/artifacts/local-illustration/comic-style-master-stronger-features.png`. Use it as a style anchor; preserve the actual output alongside this document. The user has requested one refinement: give the nose and mouth more line weight than in that master.

## Drawing language

- Original expressive comic illustration, not geometric SVG avatars or a paper-grain filter over weak anatomy.
- Fine, irregular graphite contours in warm charcoal/brown. Allow short broken contours and restrained exploratory pencil echoes. Avoid uniform thick black outlines.
- Flat opaque pastel marker fills: warm peach/tan skin, muted teal, mint, dusty coral, soft blue and cream. White paper stays visible. No airbrushed gradients, photographic skin, glossy 3D shading or painterly blur.
- Localized hatching belongs inside hair, an open mouth, or a focal shadow—not across the entire scene. Background stipple is sparse and subordinate.

## Faces and construction

- Retain coherent eye size, baseline, spacing and shared gaze. One pupil per eye; highlights must not resemble extra pupils. Perspective may narrow the far eye without moving it to an inconsistent facial plane.
- Nose: one clear curved bridge/tip and a small nostril mark. Mouth: a deliberate smile/neutral curve or a simple readable open shape. **Nose and mouth should have stronger definition than the latest test: approximately the weight of the eyelids, not faint disappearing marks.** Do not restore the former heavy triangular nose or black wedge mouth.
- Character sheets anchor identity: hair, silhouette, skin, clothing, head proportions and distinguishing features remain stable across panels. Expression changes through brows, lids, mouth and posture rather than replacing the face.
- Connect neck to collar and shoulders to arms. Show credible wrist/hand/prop contact. Feet share the room's floor plane. No floating torsos, misplaced thumbs, enormous real-world props, doubled limbs or detached paws.

## Composition and storytelling

- One focal action or reaction per slide, legible at a glance.
- Use genuine camera variation: establishing view, two-shot, over-the-shoulder, consequential prop close-up, expressive reaction, quiet payoff. Do not simulate perspective by placing miniature full-body figures beside giant props on the same floor.
- Foreground crops may leave the frame deliberately; do not terminate anatomy in empty space. Detail the focal face/hand/object and simplify everything behind it.
- Keep a stable room map, palette, costume and recurring props. A window edge, counter diagonal or doorway usually supplies enough context. Background lines must not cross the text's reading path.
- Humor should read in the expression or staging without requiring explanatory labels.

## Lettering and branding

- Add all dialogue, Arabic, translations, watermark and CTA after raster illustration. Never ask an image model to generate Arabic letters.
- Arabic: real Unicode, IBM Plex Sans Arabic, correct `lang="ar"` and isolated RTL direction, normal letter spacing, diacritic-safe line height of at least 1.5. Preserve independently reviewed wording.
- English dialogue: Patrick Hand or similarly readable restrained hand lettering. Keep balloons sparse, comfortably padded and correctly attributed.
- Only `@dailyarabicapp` as the small watermark. No separate app logo/name treatment.
- The last slide must continue its carousel's illustration style, colors, character and setting. CTA: “Download the app to learn Arabic on your Lock Screen.” Follow with “Link in bio.”

## Reference-guided production

The local working renderer is `stable-diffusion.cpp`, using Comic Diffusion V2 and IP-Adapter Plus SD1.5. The runtime, models and provenance are under `.hoplite/artifacts/local-illustration/`. Model license/provenance must be retained; do not imply a skill installation supplies an image model or guarantees its quality.

1. Use the selected portrait as a style reference and the scene's storyboard as composition guidance. Keep reference strength low enough not to transfer the original reference woman's identity.
2. Generate illustration without lettering; preserve reviewed lettering through a separate composition layer.
3. Inspect identity, eye construction, nose/mouth readability, anatomy, perspective, prop continuity and background restraint before accepting a panel.
4. Inspect a full sequence in order, then at phone size. A PNG dimension check or successful render is not visual approval.
5. Keep native render dimensions in provenance. Upscaling is delivery formatting, not newly generated detail.

## Acceptance gate

Do not describe an image as matching the requested style merely because it has pastel colors or rough edges. If identity, anatomy or line quality fails, flag the failure and repair it rather than batch-producing that error. Never silently substitute the earlier programmatic character drawings for reference-guided illustrations.
