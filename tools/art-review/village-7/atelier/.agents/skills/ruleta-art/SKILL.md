---
name: ruleta-art
description: Create, adapt and review Ruleta Village illustrations, lottery cabinets, city settings and cast poses with the repository's Blender library. Use for asset sourcing, detailing, isolated renders, artwork contracts or visual QA. Review-only by default.
---

# Ruleta art studio

Use the closest approved model as the starting point. Preserve its identity across map, lesson, search and reward sizes. A single master model can have different crops, lighting adjustments or detail levels for distinct uses.

## First action on a new brief

Locate tools/art-review/village-7/atelier on the art branch. From the repository root run `python3 -B tools/art-review/village-7/atelier/start.py "brief in English"`. Open the images it names. Read DIRECTION.md for settled choices, GUIDE.md for palette and ownership, and SOURCES.md when a part is missing. Keep this file usable from a different starting directory by resolving those paths against the atelier directory.

For the next city, use the original full landscape or trail and remove foreground clutter. Never use the complete map miniature as a stage. For a new character, begin with cast.py, wardrobe.py and the revised hold and retry proofs. For abstract topics use an arrangement of real objects or an action, such as two settings and flowers for an invitation. Test the subject next to a plausible near miss.

When the current collection is insufficient, search creator catalogs, compare one intact licensed input and one adaptation at 56 px. Save the exact rights, revision, cost and acceptance or rejection. Add the working recipe and a retrieval test. Run test_routes.py before handoff. No silent remote fetch or approval is implied by a search result.

Use the restaurant terrace as a venue reference. Keep useful props callable independently and document their origins. See GUIDE.md for isolating a prop. For motion, follow MOTION.md, check portrait-size visibility and use the new cast and city stage as the Sprint target. Treat old sheets as timing fixtures only. For ownership, repository hygiene and escalation read ROLES.md.

## Establish authority

1. Find the repository root, read AGENTS.md, the north star in docs/LEARNING-DESIGN.md, docs/areas/F.md, docs/IMAGES.md, docs/TOPIC-WORKFLOW.md and the relevant learner decisions. Inspect the current branch, changes and review checkpoint before editing. Protect concurrent work.
2. Resolve origin/main and origin/design/plan. Record exact commits and any requested pin. Keep design in a separate read-only checkout. Read design-plan/README.md, COMPOSANTS.md and village/exigences.md and inspect the actual screens for the role in both themes. Check any newer visual guidance against the pin. Record conflicts and use the pin for reproducing older evidence. Do not import archived directions.
3. Identify the role, consumer, space, focal point or foot line, allowed crop, live text, motion envelope, source license and fallback. For Roulette inspect C4, 45r, 46, 48 and 49. For Sprint inspect C7, 72d–f and mouvement.html. F owns components, accessibility, UI state and playback. The practice engine or backend owns outcomes. Follow ROLES.md for responsibilities. Check actual acceptance at the smallest display size.
4. The atelier study is a proposal. Neither the 3D cabinet nor the performer grouping changes the approved design or the v1 contract. Use fixtures independently of production. Work within the authorized art directory. Do not alter approved captures, production paths, cache manifests or app code, or publish any preview.

## Start from a library

Search the actual repo for the role or silhouette before modeling. Inspect an existing render at native size and mobile size, its source, imports, entry point and writes. Try the working asset or its builder in isolation. Change the smallest reusable part that improves the outcome.

|Need|Start here|Reuse first|
|---|---|---|
|Map landmark or venue|scripts/render-cities.py and scripts/kit/README.md|Original named builder, paint, disk light, neutral transform, CC0 Kenney meshes and UV remapping|
|Hills, plants, scenery|scripts/render-rumbo.py, render-trails.py and render-postcards.py|Rumbo mesh batches, place transforms, cloud and mountain recipes, local city colors|
|Topic or prop|scripts/topics.py and topic-language.py, topic-world.py, topic-people.py|Orthographic frame, lathe, tubes, polished outlines, rounded volumes|
|People and motion|scripts/topic-market.py, js/plaza.js, scripts/pair.js, band.js and render-reward.py|Keeper's face proportions, clothing cues, instrument order, pose references, sheet timing|
|New cabinet or concert study|tools/art-review/village-7/atelier|studio.py, machine.py, cast.py, plaza.py, review.html and check.py|

If the repo lacks a part, evaluate a licensed library before constructing one. First consider the same creator or kit. Verify permission to redistribute the exact source and output, pin a revision and attribution, and test scale, pivots, topology, palette and export. Compare adaptation time, render time, disk cost and style fit on one small example. Prefer existing compatible geometry when importing adds work. Document accepted and rejected trials. Keep unapproved third-party art out of the pack. No image-generation substitutes, emoji or audio.

## Design for change

Read ROLES.md and MOTION.md before building the first model. Ask which parts might move later and which layers need to stay fixed. Emit a clean plate, aligned transparent moving parts with pivot units and a full still. Keep the art and front-end timeline separate. Choose ambient, activation or performance and use motion/presets.json. Movement pace and time are independent. Prefer a small place or arrangement to a giant food icon for a place. A single running shoe can work in a small slot. Use motion_lab.py, boat.py and check.py to test the isolated samples without Blender. Show start, peak and rest. A reused complete flat render can be a still until its source supplies hidden geometry. For a gap use gaps.py with the reason, add the reusable resolution to the shortest relevant route and run test_routes.py. Check every noun in a compound request even when a city or object matched.

## Detail from large to small

- **Silhouette.** Sketch in geometry first. Match viewing elevation, ground plane, bevel scale and line of sight to the nearest approved example. A recognizable profile must survive the intended crop. Review a front and oblique clay or color proof. If the final view loses all volume, change the model or light before increasing samples.
- **Construction.** Build load-bearing parts as volumes. Use rounded corners, stepped reveals, real recesses and overlapping material layers. Give hands something to hold and feet a visible floor. Use soft shadows with a short, dark contact region. Check both the top and underside, including where a curved object enters a housing.
- **Material.** Sample palette choices from the source script. Keep a consistent key direction, broad highlight, warm material bounce and dark plum recesses. Use the city disk light and Khronos PBR Neutral as a starting point. Tune roughness selectively on paint, enamel, polished metal and cloth. Inspect bright whites and shadow detail.
- **Local identity.** Derive detail from the specific place or object, such as Cartagena's arches, Medellín's cable supports, hand-painted chiva trim or a drum's tension hardware. Place the strongest accents at structural transitions. Remove details that disappear into noise, look interactive or compete with the lesson.
- **Characters.** Preserve individual identity, proportions, clothing, skin tones and instrument grip. Check gaze, joints, shoes, hair, facial expression and hand contact in each pose. Sample the apex and landing separately. A raised foot needs plausible support or visible separation from a stationary ground shadow. Never translate a whole stage to fake a jump.
- **Type.** Keep words, numbers, results and controls out of art. Check word length, accents and enlarged type on the real host. Use the CSS fallback if the fixed windows cannot provide comfortable reading. Never shrink or stretch a character to make a word fit.

## Build safely

From the repository root with Blender 4.3.2, Python 3, Pillow, Playwright, Chromium and ImageMagick installed, set the review path. Inspect paths again if working at a different revision.

```sh
A=tools/art-review/village-7/atelier
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/studio.py" -- draft three hold cartagena
```

This uses the original city render function in an ignored sandbox. Importing render-cities.py creates its output directory. The sandbox keeps that side effect away from production. Read all unguarded scripts before considering direct execution. Never invoke a live exporter from the app root during isolated review. The draft job halves both dimensions and uses six samples. Inspect its output under the sibling .work/atelier directory. Do not commit intermediates.

For a final build remove `draft` and list only changed jobs. A change to one pose costs one foreground render. A change to one backdrop costs one city render. Rebuild both sides after a camera or shared transform change. These are the full commands for the atelier.

```sh
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/studio.py" -- three angle four two one lever knob
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/studio.py" -- cartagena medellin salento cali bogota leticia
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/studio.py" -- hold jump slip retry
python3 -B "$A/check.py"
```

## Inspect and hand off

1. Check dimensions, alpha, cropped corners, seams, contrast and byte cost. Inspect the real composites at 320 × 660 and 412 × 915, light and dark. Include a whole silhouette at 56 px for topic art. Check edges at natural and enlarged scale.
2. Exercise rapid redraw, reduced motion, missing art, long text, 200% reading size and stable fallback. Confirm height, timer, input and response controls in the actual layout before any future integration. A study page cannot certify device behavior or the app.
3. Compare baseline and candidate visually. Check that the subject reads at phone size, the setting supports the subject and feet stay on the right surface across all scenes. Reject a technically correct border if the brief requires a sculptural object. Record the evidence and unresolved choices in ART-PROGRESS.md.
4. Deliver the model sources, filenames, local preview, measurements, licenses, reproducible commands and any exact contract incompatibilities. Distinguish simulated movement from exported clips. Only explicit approval can change the selected default. Check the diff and branch before any authorized push.
