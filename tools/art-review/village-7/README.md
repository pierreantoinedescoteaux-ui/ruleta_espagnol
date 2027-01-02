# Ruleta · Village 7 art review

[Six-city asset sheet](review/city-parts.webp) · [Blender collection](atelier/native/Ruleta-parts.blend) · [Split a Blender scene](atelier/EXTRACT.md) · [Individual pieces and bundles](review/scene-parts.webp) · [Medellín](review/medellin-kit.webp)

[Editable components](atelier/CUTOUTS.md) · [Sky-free kit](review/cartagena-kit.webp) · [Lighting](review/cartagena-focus.webp) · [Depth](review/cartagena-depth.webp) · [Plain background](review/stage-depth.webp) · [City stage sheet](review/city-stages.webp) · [Latest Sprint mixer and video instructions](atelier/SPRINT-AUDIO.md) · [Team directory](atelier/ROLES.md) · [Copyable prompts](atelier/PROMPTS.md) · [Salsa listening study](atelier/SOUND-STUDY.md) · [Playback](atelier/MOTION.md)

**Latest review** · [3D cabinet, concert and reusable library](atelier/README.md) · [Visual decisions](atelier/DIRECTION.md) · [Agent entry](AGENTS.md). The comparisons below document the original v1 trim.

[Comparison sheet](review/contact.webp) · [Trim study](review/trim.webp) · [Alpha detail](review/alpha.webp) · [Static states](review/static.webp) · [Manifest](pack/manifest.json) · [Checkpoint](ART-PROGRESS.md)

**For human review only.** Keep the Village CSS treatment and original performers available. The five opt-in WebPs require no live 3D engine. Production asset and offline cache delta is zero. F owns the renderer, interactive geometry and any future fallback or selection decision.

![Existing and proposed casing, reaction, misstep and finale](review/contact.webp)

## Choice and tradeoffs

At 320 px the teal enamel follows the pale casing in C4 and 46. The clay return echoes the village roofs, but adds another warm band beside the red and yellow surfaces. The trim study runs from CSS through teal to clay on identical reel content. The two Blender studies share a rail profile, with different material assignments. Only teal is in the manifest. Its undercut gives more depth than the CSS shadow. Check whether the stronger bottom edge remains quiet enough.

The Sprint terrace borrows Rumbo's palms, mountain and cloud forms. The back of the curved floor reaches the musicians' feet in the finale. Keeping detail in the wings preserves the sight line to the hands and the space below for a separate result. The center stays deliberately plain. Review the palm tips near the outer musicians and the original bass player's partial overlap with the front dancer in 72d. No change to the cast, grid, timing or award logic.

## Exchange

The pack root is [pack/](pack/). Total new art **103,912 bytes**, plus 1,614 bytes of v1 JSON, **105,526 bytes** together. These are on-disk sizes. Screenshots, scripts and notes are separate review material.

|Role and variant|Baseline and fallback|Local source|Pixels|Bytes|Crop|
|---|---|---|---:|---:|---|
|roulette.frame · one|C4 CSS, one slot|[one.webp](pack/one.webp)|528 × 322|11,022|Nine-slice|
|roulette.frame · two|C4 CSS, two slots|[two.webp](pack/two.webp)|640 × 322|12,136|Nine-slice|
|roulette.frame · three|46 CSS, all verb levels|[three.webp](pack/three.webp)|744 × 328|13,358|Nine-slice|
|roulette.frame · four|C4 CSS, two by two|[four.webp](pack/four.webp)|744 × 440|14,436|Nine-slice|
|sprint.stage · terrace|72e/f or 72d gradient|[stage.webp](pack/stage.webp)|960 × 640|52,960|Cover at 50% 32%|
|sprint.band · unchanged|Existing sheet, still or sign|assets/band.png|384 × 768|+0|96 × 96 cells|
|sprint.pair · unchanged|Existing sheet, still or sign|assets/pair.webp|720 × 2560|+0|240 × 160 cells|

All new entries are static and theme-neutral. Use a matching theme first, then any. The source trim has a centered anchor, RGBA corners and a completely clear aperture. Its conservative fractional safe insets round 36 source pixels outward on each side. Keep the independent underlying shell color. The fixture replaces only the outside CSS border and shadow. It draws a pointer-transparent border over the reserved footprint, including the existing 5 px lower shadow. Slice at 64 source pixels on every side and display the corners at 32 CSS px for this 2× export. Stretch straight portions only. Omit the center fill. Keep the original CSS when nine-slicing is unavailable. The letters, colored reels, seams, level, answer and controls belong to the host.

The opaque terrace may crop at the top and bottom. Its anchor is the alignment point for cover, independent of the performers' ground pivots. The pinned styles set the cast geometry. Keep a common bottom edge for the band and reaction, and a separate forward row for the finale. The measured contact references below use alpha above 80/255. They describe the current sheets, without adding entries for them.

|Source|Columns × rows|Reference ground in cell|Review cue|
|---|---|---|---|
|band.png|4 × 8|48, 88|Conga, bass, maracas, bongó in order. Three present in 72e/f and four in 72d.|
|pair.webp|3 × 16|120, 150|Solo, duet, finale. Duet [1,6] at −12 px and [1,11] at −7°. Hold [2,15].|

These stills follow the plates, including band row zero. The silent motion reference steps through 8 band and 16 pair frames in 480 ms for a reaction, with a separate 410 ms transform. The finale spans 3 s with five 600 ms band cycles and three 1 s pair passes. The host owns motion and cancellation. Static review uses stable row zero without the jump or tilt, the finale hold, and a separate sign when the cast is absent.

## Reproduce from the repository root

Use the recorded main revision plus this branch's review files. Use a clean detached plan checkout at the pinned revision. If one already exists, supply its path to the last command. The script verifies its HEAD and cleanliness. Only the comparison step needs the design checkout.

```sh
git worktree add --detach ../v7-reference 0051ccf13e2df36732e8cc99d30d056103d656f0
D=tools/art-review/village-7
for job in proof three roof one two four stage; do
  blender -b -t 2 --factory-startup --python-exit-code 1 -P "$D/model.py" -- "$job" || exit 1
done
python3 -B "$D/verify.py"
python3 -B "$D/compare.py" ../v7-reference
```

Blender 4.3.2, Cycles CPU, fixed seed 7, standard Rumbo daylight and Khronos PBR Neutral. The proof uses the 23° Rumbo inclination and 12 samples. Final exports use 64 samples with a face-on orthographic camera for the trim and 23° for the terrace. The optional `study` job produces a small stage proof. [model.py](model.py) imports the guarded [Rumbo studio](../../../scripts/render-rumbo.py) under a non-main name. It uses its mesh and material builders, with the daylight setup reproduced locally to avoid the production writer. The proof, clay trial and raw captures stay under ignored `.work/`. No external assets, downloaded artwork, synthesized imagery, audio or sheet rebakes.

Tested with Python 3.12.14, Pillow 13.0.0, Playwright 1.62.0, system Chromium 156 and ImageMagick montage. The browser intercepts a synthetic local origin. No listening server, profile, app navigation or external fetch is needed. The harness uses the repository's Nunito and Baloo files under their existing vendor licenses and the original plaza art. It reads the pinned design templates and styles without editing them.

## Evidence and limits

|Phone viewport|Light|Dark|
|---|---|---|
|320 × 660|[Compare](review/320-light.webp)|[Compare](review/320-dark.webp)|
|412 × 915|[Compare](review/412-light.webp)|[Compare](review/412-dark.webp)|

In each pair the CSS reference is on the left. Read the top row as 46, the other C4 layouts and a 200% type fixture. The lower row shows 72e, 72f and 72d. The separate alpha sheet shows the normal 2× asset at CSS size and a 4× source-pixel detail. Review images include live composited labels. The pack files contain no text.

These are local comparisons, separate from approved screenshots. Both sides use the same host adjustments. The fixture removes reader chrome and inertness, groups the other C4 layouts, compacts short-screen spacing, keeps the timer together and lets enlarged headings wrap. At 200% it uses sentence case for reel labels, discretionary syllable breaks and extra room for the middle column. The long infinitive still needs four lines at 320 px. Check reading comfort with a person. All three verb positions remain in one row. The separate stress input uses a synthetic draft.

- [verify.py](verify.py) checks local paths, unique variants, file budgets, sizes, opacity, clear safe rectangles, corner alpha and continuous rails across the slice cuts. It checks all 80 performer cells and their contact envelopes.
- [compare.py](compare.py) exercises 46, 48, 49, 45r, C4, the stress case and 72e/f/d in both themes and sizes. Checks include label fit, stage clearance, the result and response areas, focus identity, input value, displayed timer and selection, location, accessibility snapshots and event counts before and after replacement. The lowest sampled flat-fill text contrast was 5.29∶1. Minimum transformed cell clearance was 4 CSS px. Gradient edges and silhouettes also received visual inspection.
- [fixture.js](fixture.js) simulates another pack with existing Rumbo and Cali assets, different crops, both real sprite geometries, theme priority, bad metadata, unsupported versions, cycles, missing images and stale loads. Optional image defaults are contain, centered anchor and zero insets. The fixture accepts only explicitly mapped local sources. A failed image restores the baseline. Pixel checks allow fewer than 100 one-step channel differences for browser edge rounding.
- No v1 blocker surfaced for these static roles. This harness does not certify F's resolver, live scores, device keyboards, screen readers, real timers or animation playback. No default switch, app integration, service worker change, preview, release or deployment.

## Follow-up supported by evidence

- **sprint.pair and sprint.band · Sprint reaction and results.** If the rear-row occlusion in 72d is unacceptable, compare a small host spacing change against C7 before commissioning new poses. Recheck headroom and the final hold at 320 px.
- **unit.object and reward.object · Lexique, lesson headers and medals.** No missing illustration was established in this scope. The catalog in `js/topic-art.js` supplies existing subjects. `js/medallion.js` already keeps rank, frame and fallback separate. Reuse these paths. No new sculpt or city-search work is proposed.
