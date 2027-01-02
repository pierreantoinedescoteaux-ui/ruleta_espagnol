---
name: ruleta-art
description: Create, adapt and review Ruleta Village illustrations, lottery cabinets, city settings, character performances and motion layers with the repository's Blender library. Use for asset sourcing, detailing, isolated renders, artwork contracts or visual QA. Review-only by default.
---

# Ruleta art studio

Use the closest approved model as the starting point. Preserve its identity across map, lesson, search and reward sizes. A single master model can have different crops, lighting adjustments or detail levels for distinct uses.

For scene extraction, isolation, modular layouts and repeated props, read [EXTRACT.md](../../../EXTRACT.md). Run `python3 -B "$A/scout.py" CITY` first and open the one-page contact sheet. Read [the city procedure](../../../EXTRACT.md#city-procedure) before choosing. Compare the full landscape and map miniature. When both model a similar landmark, trial both at 54 px in one batch before choosing. If a sheet fails, restore the missing comparison before signing off. Inspect the other cities and collections for an existing silhouette. Check the actual builder for repeated calls and hidden dependencies. Prefer a small trial to splitting an uncached city. Look at the original, individual layers and combinations on both themes. Use one instance source for similar variants. Finish, bundle or withhold dependent fragments. Record the reason and visual inspection before library export. Tint RGB while preserving alpha.

For every new reusable part, follow [registration and layout](../../../CUTOUTS.md#add-a-useful-part-once). Save an editable source and a named library asset with its rights, tags, consumer, pivot, size and retrieval test. Reuse it across lessons. Default to transparent sky, a separate cloud and removable scenery groups. Give the frontend independently placeable performers, shadows and optional procedural supports. Show wide and portrait layouts from the same files. Use the existing [Cartagena study](../../../motion/cutouts/catalog.json) first.

Prefer rounded, gently asymmetric contours for assets and especially layouts. Inspect the whole silhouette at phone size. Preserve functional geometry and stable text alignment. For a layered scene compare the same foreground on plain and scenic backgrounds. Check which subject reads first and where each foot lands. Test a quiet fade separately from new geometry. Keep the performers vivid and avoid spotlight pools. For future animation provide separate floor, shadow and performer passes or reliable masks. See [art direction](../../../DIRECTION.md#directed) and the reusable [platform profiles](../../../platforms.py).

For any scored character or prop, use the [sync protocol](../../../SPRINT-AUDIO.md#sync-protocol-for-a-new-phrase). Compare the same backing phrase before and after each entry on a small speaker. Review windup, contact, follow-through, rest and the last beat independently for every part. Run `python3 -B "$A/sound/check_sync.py" --film --inspect` for the current Orquesta proof. Test both editable exits with `python3 -B "$A/sound/test_endings.py"`. MP4 is for review only.

Use [coverage and recurring fixes](../../../DIRECTION.md#coverage-and-recurring-fixes) for compound scenes and revisions. If a gesture disappears, compare the same pose alone and in the smallest composite. Check scale, crop and occlusion before remodeling. Try the opposite extreme and a different background. Keep the repeatable visual check here and link any shared timing decision.

## First action on a new brief

For a new screen, sound, model or movement, show a cheap meaningful proof or a complete in-context test and ask for user confirmation. If reusing a proven reference for the same use, cite the evidence and scope. Record decisions and pending checks separately. For synchronized work read the sibling ruleta-sound skill and SOUND-STUDY.md. Music owns the arrangement. Hand over beat contacts and inspect one complete result. Check the audience-facing smiles, one burst of group applause, silent ambient hold and separate embarrassed reaction after a silent landing.


Locate tools/art-review/village-7/atelier on the art branch. From the repository root run `python3 -B tools/art-review/village-7/atelier/start.py "brief in English"`. Open the images it names. Read DIRECTION.md for settled choices, GUIDE.md for palette and ownership, and SOURCES.md when a part is missing. Keep this file usable from a different starting directory by resolving those paths against the atelier directory.

For the next city, use the original full landscape or trail and remove foreground clutter. Never use the complete map miniature as a stage. For a character, begin with cast.py, wardrobe.py and the hold and retry proofs. For movement, inspect the new Blender sequences and the performance study. For abstract topics use an arrangement of real objects or an action, such as two settings and flowers for an invitation. Test the subject next to a plausible near miss.

Check local motion clips, rigs, architecture and props first. For gaps, search licensed motion and architecture libraries as well as creator catalogs. Compare one intact source and one adaptation at the target size. Use 56 px for a small object, a portrait crop for a venue and a full cycle for a performance. Verify retargeted contacts and the right to redistribute clips or meshes separately from renders. Save the exact rights, revision, cost and acceptance or rejection. Add the working recipe and a retrieval test. Run test_routes.py before handoff. No silent remote fetch or approval is implied by a search result.

Use the restaurant terrace as a venue reference. Keep the facade, furniture and teaching props callable independently. For a subunit, look up the finished prop first, then isolate the entire object from restaurant.py. Preserve its origin, scale and material family. Reframe it without cropping the flattened location image. Follow GUIDE.md for the bowl example. For motion, follow MOTION.md, check portrait-size visibility and use the new cast and city stage as the Sprint target. Treat old sheets as timing fixtures only. For ownership, repository hygiene and escalation read ROLES.md.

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
|Character reference|scripts/topic-market.py, js/plaza.js, scripts/pair.js, band.js and render-reward.py|Keeper's face proportions, instrument order, legacy timing|
|Choreography|atelier/duet.py, ensemble.py, dance_render.py, dance_pack.py and motion/stage.html.in|New cast, independent gestures, choreography, pose order, contacts and beat controls|
|Location and subunit|atelier/restaurant.py, plaza.py and GUIDE.md|Reusable venue parts, individual props and their origins|
|New cabinet or concert study|tools/art-review/village-7/atelier|studio.py, machine.py, cast.py, plaza.py, review.html and check.py|

If the repo lacks a part, evaluate a licensed library before constructing one. First consider the same creator or kit. Verify permission to redistribute the exact source and output, pin a revision and attribution, and test scale, pivots, topology, palette and export. Trial one example and a second use. Compare rights research, cleanup, retargeting and visual review effort separately from render time and bytes. Use a local part if repeated repairs erase the value of reuse. Avoid estimating token savings from file size. Prefer existing compatible geometry when importing adds work. Document accepted and rejected trials. Keep unapproved third-party art out of the pack. Avoid image-generation substitutes, emoji and new audio. The isolated performance may reuse the existing local Classic player and its licensed cues.

## Design for change

Read ROLES.md and MOTION.md before building the first model. Ask which parts might move later and which layers need to stay fixed. Emit a clean plate, aligned transparent moving parts with pivot units and a full still. Keep the art and front-end timeline separate. Choose ambient, activation or performance and use motion/presets.json. Treat a continuous loop, an interaction and a complex performance separately. Movement pace and duration are independent. Prefer a small place or arrangement to a giant food icon for a place. A single running shoe can work in a small slot. Use the isolated motion builds below to check the current samples without Blender. Show start, peak and rest. A reused complete flat render can be a still until its source supplies hidden geometry. For a gap use gaps.py with the reason, add the reusable resolution to the shortest relevant route and run test_routes.py. Check every noun in a compound request even when a city or object matched.

## Motion checks

For Sprint read SPRINT-AUDIO.md first. The current candidate has five musicians in four entrances. Reuse the paired conga and maracas in rhythm_render.py and the keyboard and trumpet builders in ensemble_keys.py. Keep the instrument at rest when its part is silent. Join solo and partner steps with the 32-frame approach. Inspect the dancers in front of both stage wings. Keep the earlier four-player cast separate. Confirm drummer, keyboard, bass and horn contacts with Music at phone size. F controls the shared beat clock in timed and free play.


- **Ambient.** At portrait size the Cartagena flag ripples at a fixed hoist, the boat rocks with minimal travel, and a gull crosses the frame periodically and leaves it fully. Inspect two cycles, including the quiet interval. If a small movement disappears, modestly increase one amplitude in the phone preset, then check both extremes at 320 and 412 px. Preserve the anchors and timing.
- **Activation.** One draw drives one separate lever pull and one staggered sequence of rotating drums. Keep category plates and captions fixed. Vary `handleMs` alone, then vary `rate` while holding `reelMs` and `staggerMs` constant. Verify separate lever and reel timing, pivot contact, interruption and settlement.
- **Every moving subject.** Before sharing, compare body and object sizes at equal depth, floor contact, anchor, shadows and clearance at the extreme poses, including transitions. At both pilot widths verify the finished composite and visibility of each gesture over time. For Sprint run `python3 -B "$A/check_staging.py"` and repeat with `--film` on the encoded capture. Follow SPRINT-AUDIO.md for the five-player arrangement. An empty stage stays silent. The bass must visibly pluck. Leave the band unobscured through the whole turn.
- **Performance.** Art owns physical choreography and reveals hidden surfaces with Blender. Inspect the step into the partner turn, stumble, comic seated landing and shy glance, both solos and each instrument’s own gestures. In Orquesta check palm strikes, shaker reversals, bass plucks, key presses and horn lifts. The bongo belongs to the earlier comparison. Check contacts, weight transfer and expressions. F owns playback, crop, beat-map retiming, solo variation, band loops and cancellation. Compare the 100 BPM review salsa and selectable classic player at 112 BPM against a silent custom beat map. With playback stopped, pass `setBeatMap(ms)` one timestamp per beat plus the end, starting at zero. Use uneven intervals and check the accents. Changing tempo or bars resets the map. Test beat trims, independent solo and band offsets and a held ending. Check the portrait crop separately. Keep the original stills and reduced-motion fallback available.
- **Status.** Examples aligned with an approved style remain review proposals. Record which scenes and transitions were actually observed. Keep runtime approval separate.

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

For a final build remove `draft` and list only changed jobs. A change to one pose costs one foreground render. A change to one backdrop costs one city render. Rebuild both sides after a camera or shared transform change. These commands rebuild the cabinet, city views and static pose references.

```sh
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/studio.py" -- three angle four two one lever knob
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/studio.py" -- cartagena medellin salento cali bogota leticia
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/studio.py" -- hold jump slip retry
python3 -B "$A/check.py"
```

For motion review from existing assets, set `A` as above and run these packaging commands. Inspect the offline results as described in MOTION.md.

```sh
python3 -B "$A/performance.py"
python3 -B "$A/verify_motion.py"
# Optional video with the original Village salsa study and FFmpeg
python3 -B "$A/salsa_clip.py"
python3 -B "$A/motion_lab.py"
python3 -B "$A/boat.py"
```

Only rebuild the dance geometry and sheets after a change to the modeled choreography or geometry. For a full rebuild run the following, then repeat the packaging commands. A timing or crop change can use the existing sheets.

```sh
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/dance_render.py" -- deck band rest applause solos join turn stumble turn_alt stumble_alt cheer cheer_alt
python3 -B "$A/dance_pack.py"
```

## Inspect and hand off

Apply the [human review](../../../DIRECTION.md#human-review-before-handoff) before reporting a pass. Watch once muted on a portrait phone. Can a viewer point to the player who just joined, see the pluck during the widest turn and tell a win from a miss without captions? Then watch with sound. Compare the last playing gesture, release and hold in editable playback and the review film. Keep the moving parts and timing available to F.

1. Check dimensions, alpha, cropped corners, seams, contrast and byte cost. Inspect the real composites at 320 × 660 and 412 × 915, light and dark. Include a whole silhouette at 56 px for topic art. Check edges at natural and enlarged scale.
2. Exercise rapid redraw, reduced motion, missing art, long text, 200% reading size and stable fallback. Confirm height, timer, input and response controls in the actual layout before any future integration. A study page cannot certify device behavior or the app.
3. Compare baseline and candidate visually. Check that the subject reads at phone size, the setting supports the subject and feet stay on the right surface across all scenes. Reject a technically correct border if the brief requires a sculptural object. Record the evidence and unresolved choices in ART-PROGRESS.md.
4. Deliver the model sources, filenames, local preview, measurements, licenses, reproducible commands and any exact contract incompatibilities. Distinguish simulated movement from exported clips. Only explicit approval can change the selected default. Check the diff and branch before any authorized push.
5. For repository-wide discovery or cleanup, route the branch, paths, unresolved links and duplication risks to X. X can request a read-only GitHub auditor review and verify central role registration before any authorized update. Keep one authoritative entry and test discovery from a fresh checkout. See ROLES.md.
