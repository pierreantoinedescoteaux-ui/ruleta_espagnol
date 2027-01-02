# Movement and editable exports

**Default arrangement.** For an interactive animation, art supplies the movable pieces and alignment. The frontend drives them from one event. This keeps delays, speed, interruption and motion preferences editable without rendering again. Use Blender to create missing viewpoints, deformation, new surfaces and lighting. Never condition a score, a result or the ability to continue on a decorative animation.

|Owner|Decision and handoff|
|---|---|
|Strategic design|Name the cue and its purpose. Approve the range, still, restraint and alternate behavior.|
|Art and choreography|Design the physical steps, contacts, solo and ensemble timing, performance accents and facial acting. Identify every moving piece before modeling. Supply local sources, fallback still, clean plate, occlusion layers, anchors, sample extremes, texture rights, crop and byte cost. Show the grounded rest state.|
|Music and sound designer|Write the cue, document sample provenance and give Art and F a count grid with contacts, releases, stops and audience timing. Ask for a short listening review.|
|Frontend / F|Own the timeline, playback rate, DOM text, layering, masks, events, cancel/restart, reduced motion, focus, resize, theme and offline fallback. If design and implementation are separate, the frontend designer specifies these states and the UI builder implements them.|
|Backend|Own any authoritative input and result rules. Return the ordered result and event identity where required. Do not run visual frames, choose screen coordinates, or wait on a decorative completion event. Local-only practice can use its existing local state.|
|Coordinator / X|Check compatibility and approvals across disciplines. Confirm lost-image, repeated-event, device performance and offline budgets with G before release.|

### Three classes and twelve presets

Run `python3 -B tools/art-review/village-7/atelier/motion_lab.py` to build and test Motion.html from [presets.json](motion/presets.json). Each preset loads an isolated example. Switching cancels the old one. Use these as review references. A successful test does not indicate approval.

|Class|Preset IDs|What to look for|
|---|---|---|
|Ambient|harbor, quiet, breeze|Three movements read on a portrait phone. The hoist stays fixed, the boat follows waves, and the gull has a long offscreen rest. No reset at the visible edge.|
|Activation|village, lively, short|One lever pull per draw. Increase reel speed and duration independently. Fixed labels and result stay readable.|
|Performance|finale, slip, solos, her, him, band|Weight, intent and a landing. Separate dancers in free steps, coordinated grips in paired figures, four instrument gestures on the same clock.|

### Five people, four score cues

**Scale and visibility check for every animation.** Record the camera, dimensions, natural size relative to a familiar subject, depth plane, pivot, contact point and extremes of motion for each moving object. Compare adjacent subjects at the same depth. Check the smallest portrait crop through the entire loop, transitions and ending. Reject growing or shrinking on a cut, slipping feet, blocked gestures, invisible prop changes or a new sound with no visible source. For different depths, show the reason in the floor, overlap and shadows. Art owns source proportions. F checks transformed bounds and occlusion in the final composition. Design reviews the phone proof. For this specific cast run `python3 -B "$A/check_staging.py" --film` after capture.

Read [the Orquesta handoff](SPRINT-AUDIO.md) first for the five-person lineup, beat scheduling, timed and untimed sessions, loop and pitch-preserving tempo controls. The original four-player roles below describe the alternate earlier player. Retain both sets for reuse. Keep the conga and maracas together at the first threshold when using the new group. The pianist and trumpeter stay behind the couple. Use separate hand and instrument poses and include rests.

### Handoff for choreography

The [duo](duet.py) and [band](ensemble.py) use the new wardrobe, heads, studio and deck. They are procedural Blender pose sequences. The previous app sheets remain compatibility references in the original pack. The updated motion lab uses none of their pixels. See [ROLES.md](ROLES.md) for responsibility and [SOURCES.md](SOURCES.md) for sourcing before making another movement.

- The two-person phrase runs eight beats. Start together, transfer weight through the feet, prepare and release around count three. Between roughly four and six the woman turns fully and the skirt flares. Rejoin and hold. In the other take, the man missteps and lands seated. Look for surprise, the lifted hand and the glance toward the audience. The humor belongs to the performers. A miss should never ridicule the learner. These are selectable takes with no scoring rule attached.
- Independent four-beat solos use compact toe and heel changes, kicks and a weighted recovery. See the [Cali cultural overview](https://www.cali.gov.co/cultura/publicaciones/170336/la-salsa-calena-unica-en-el-mundo/) and [step vocabulary](https://www.salsaconestilo.com/6-pasos-aprender-bailar-salsa-calena/). This stylized interpretation needs dance review. Each free step can play alone or with its own offset. Preserve hand contact by playing paired figures together. Inspect shoes beneath the flared skirt. There is no skeletal rig or collision simulation.
- [The atlas map](motion/dance.json) uses row order on a 600 × 360 stage. The two-count approach adds 32 poses after the first six free counts. Select **Pas libres et tour** to see the full sequence. The band has 32 cycling poses, 8 settling poses, 6 celebratory lifts and 8 held variations. Free steps use 32 cells split down the middle. The turn and miss each have 65 poses and 16 alternate cells from frame 49. The win adds two six-frame breathing sequences. The movie holds sampled poses between frames at 30 fps.
- [The stage](motion/stage.html.in) uses the Web Audio clock. Classic cycles the musicians every four displayed beats and the new arrangement every two. Count subdivisions 0–7. Congas accent 0, 2, 6 and 7. Bass anticipates on 3 and 6, maracas alternate and bongó strikes on 1 and 4. Brass, piano, clave and bell are offstage layers. The four visible players remain the existing ensemble. The [source study](SOUND-STUDY.md) explains why the sections differ.
- [The player](performance.py) offers the original review composition at 100 BPM and the app’s [classic player](../../../../js/audio.js) for comparison. Set 112 for Classic with four players. Use the horn and crowd switches separately. Start explicitly. A full turn ends the music, plays one 6.6-second audience response with two optional calls, and holds with small breathing and waving loops until stopped. **Arrêter** cancels playback. A cropped turn can leave the ensemble playing. The miss cuts the sound at beat 5.75 and settles the hands while the woman turns shyly toward the audience. **Réaction** selects a different ending. The app’s score, fanfare and optional Carrera theme remain separate.
- For a changed tempo, choose 76 to 140 BPM before starting. For shorter sessions set start and end in beats, and one, two, four or eight bars. The band follows the bar count until a result cutoff. The couple stops on the selected end pose or cuts at session end. Free steps loop within the chosen window. Prefer contact-to-contact edits and preview the seam. Use the six offsets for conga, bass, maracas, bongó, the pair or first soloist, and the second soloist. These are visual offsets, in milliseconds, relative to audio. Keep paired hands on one clock.
- To test uneven beats in the standalone Salsa.html, stop, select two bars and call `setBeatMap([0,520,1080,1560,2260,2720,3110,3730,4230])`. This silent test takes one timestamp per beat plus the end. Each gap must be 120 to 3000 ms. `setBeatMap(null)` restores even spacing. Re-enable sound explicitly. A future frontend can feed elapsed playback time into `paint(ms)` from its chosen track and supply that track's own markers. For two groups of three, assign six accents to the chosen phrase and test the return. A different meter may need different accents, cuts or choreography. No automatic beat detection or arbitrary audio import is implemented.
- Inspect [Salsa-V5.mp4](salsa_clip.py) by running the capture script below. Solo steps begin at 0 s, the turn at 4.8 s and the audience response at 9.6 s. An independent miss starts at 16.8 s and falls silent at 20.25 s. The 22.8 s capture uses the new score with peak adjustment. This is an edit of three takes. Interactive playback lets you select them separately, with a static Cartagena plate. The movie also demonstrates the full animated bay.

### Edit now without Blender

- **Cabinet.** See [review.html](review.html). Call `setReelMotion({rate:1.5,reelMs:2500,staggerMs:320,handleMs:680,extraTurns:1})` for a lively long draw. The nominal settings are pace 1, 1800 ms for the first drum, 300 ms of additional travel per drum and a 680 ms lever pull. `setReelSpeed(1.25)` changes only drum pace. A live pace update preserves upcoming deadlines and the current rotation. Change the remaining fields before the next draw. Supported ranges are pace 0.25–4, first stop 500–6000 ms, stagger 0–1000 ms, handle 250–2000 ms, pull 15–65 degrees and 0–8 additional turns. Choose smooth or linear easing. The visible speed control is only a review fixture. Edit the host timeline without changing the decision or counting another result.
- The modeled fixed headers live on the cabinet. Their captions and rolling words are live text. Rotations use perspective transforms on 60° sectors. The knob stays circular while the shaft pivots around its axle. Register both transparent layers at full width on a 1072 × 620 canvas centered over the shell. The four-position body adds 125 source pixels above and below. Pivot and tip are [977,381] and [998,207], from the top left. Keep the lever decorative. A lost part hides the handle. A missing body falls back to the host treatment. The angled inspection still intentionally has no overlays.
- **City.** Edit [boat.json](motion/boat.json). The complete Cartagena still, empty bay and transparent boat are 1080 × 648. A waterline pivot at [796,275] allows small heave and roll. The default moves two source pixels each way, seven vertically and rolls 4.1 degrees. At widths up to 480 CSS px, those amplitudes are 2.5, 9 and 5.2 degrees. The flag uses 20 Blender poses over 1.47 s. The gull has 14 wing poses and crosses in 8.1 s of each 26.5 s cycle. A still replaces the whole composite on missing layers or reduced motion. Keep the entire composition at one scale. Change rate, amplitude or timing in the JSON, then package and test. The example has no interactive map nodes. When adapting to a map, preserve the route's logical anchors, repeat period, wash, clipping and input regions. For a repeating trail, supply a separate plate with matching edges and room for the full movement.
- Changes in position, speed, delay, path, easing and opacity normally need only code. Kit swaps or new lighting use the editable Blender recipes. A flat old image cannot reveal scenery hidden behind its subject. Look up its builder, emit a clean plate once, and reuse it. If no source is available, add independent details only in unoccupied space, or keep the still. For complex character motion prepare a rig or ordered poses in Blender and let the frontend play them.

Run from the repository root. Python, Pillow, Playwright and Chromium suffice for the bay. The gallery needs ImageMagick too. Only the optional video needs FFmpeg.

```sh
A=tools/art-review/village-7/atelier
python3 -B "$A/boat.py"
python3 -B "$A/check.py"
python3 -B "$A/motion_lab.py"
python3 -B "$A/verify_motion.py"
python3 -B "$A/clip.py"
python3 -B "$A/salsa_clip.py"
```

The offline files appear under `../.work/atelier` relative to the atelier folder. The browser packages contain local embedded art. Rebuild geometry only when it changes.

```sh
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/layers.py"
python3 -B "$A/library.py" build one two three four angle lever knob
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/dance_render.py" -- deck band rest applause solos join turn stumble turn_alt stumble_alt cheer cheer_alt
python3 -B "$A/dance_pack.py"
```

### Delivery check for a new family

1. Identify what moves, what stays fixed, what must be visible behind the mover and what can pass in front. Include attachment points, shadow and a stable rest still. For a new pose, record feet, instrument grips and overlap.
2. Specify source pixel size, normalized or pixel pivot with units, shared camera, supported crop and physical movement envelope. Show both extremes on light and dark phones. No uncovered holes, doubling, clipped tips, stretched faces or detached pieces.
3. Simulate repeated starts, cancellation, delayed or missing images, reduced motion during playback, speed changes, resize and a still-only path. No late asset may overwrite a newer selection. For always-on decoration provide a pause option and stop offscreen work. Keep the text and action available immediately. Test these in the actual host before integration.
4. Keep adaptation opt-in. The cabinet study's settings version 2 and the bay's local recipe are private review fixtures. Neither extends the public artwork contract. A future adapter can accept a still plus aligned local layers, anchors and a named behavior implemented by F. Keep executable animation code out of the manifest. The v1 fallback continues to work without that adapter.
