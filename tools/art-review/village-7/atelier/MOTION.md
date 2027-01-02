# Movement and editable exports

**Default arrangement.** For an interactive animation, art supplies the movable pieces and alignment. The frontend drives them from one event. This keeps delays, speed, interruption and motion preferences editable without rendering again. Use Blender to create missing viewpoints, deformation, new surfaces and lighting. Never condition a score, a result or the ability to continue on a decorative animation.

|Owner|Decision and handoff|
|---|---|
|Strategic design|Name the cue and its purpose. Approve the range, still, restraint and alternate behavior.|
|Art and choreography|Design the physical steps, contacts, solo and ensemble timing, performance accents and facial acting. Identify every moving piece before modeling. Supply local sources, fallback still, clean plate, occlusion layers, anchors, sample extremes, texture rights, crop and byte cost. Show the grounded rest state.|
|Frontend / F|Own the timeline, playback rate, DOM text, layering, masks, events, cancel/restart, reduced motion, focus, resize, theme and offline fallback. If design and implementation are separate, the frontend designer specifies these states and the UI builder implements them.|
|Backend|Own any authoritative input and result rules. Return the ordered result and event identity where required. Do not run visual frames, choose screen coordinates, or wait on a decorative completion event. Local-only practice can use its existing local state.|
|Coordinator / X|Check compatibility and approvals across the four groups. Confirm lost-image, repeated-event, device performance and offline budgets with G before release.|

### Three classes and twelve presets

Run `python3 -B tools/art-review/village-7/atelier/motion_lab.py` to build and test Motion.html from [presets.json](motion/presets.json). Each preset loads an isolated example. Switching cancels the old one. Use these as review references. A successful test does not indicate approval.

|Class|Preset IDs|What to look for|
|---|---|---|
|Ambient|harbor, quiet, breeze|Three movements read on a portrait phone. The hoist stays fixed, the boat follows waves, and the gull has a long offscreen rest. No reset at the visible edge.|
|Activation|village, lively, short|One lever pull per draw. Increase reel speed and duration independently. Fixed labels and result stay readable.|
|Performance|finale, slip, solos, her, him, band|Weight, intent and a landing. Separate dancers in free steps, coordinated grips in paired figures, four instrument gestures on the same clock.|

### Handoff for choreography

The [duo](duet.py) and [band](ensemble.py) use the new wardrobe, heads, studio and deck. They are procedural Blender pose sequences. The previous app sheets remain compatibility references in the original pack. The updated motion lab uses none of their pixels. See [ROLES.md](ROLES.md) for responsibility and [SOURCES.md](SOURCES.md) for sourcing before making another movement.

- The two-person phrase runs eight beats. Start together, transfer weight through the feet, prepare and release around count three. Between roughly four and six the woman turns fully and the skirt flares. Rejoin and hold. In the other take, the man missteps and lands seated. Look for surprise, the lifted hand and the glance toward the audience. The humor belongs to the performers. A miss should never ridicule the learner. These are selectable takes with no scoring rule attached.
- The solos are independent four-beat loops. The dancer in the skirt shifts weight and sweeps her arms. Her partner makes forward taps and bent-arm accents. Play either solo centered or both at their own offsets. The two partner figures are each rendered together to preserve hand contacts. They cannot be split safely like the solos. Check close shoe spacing at the cross and mid-turn, especially under the flared skirt. This is a stylized motion study, with no collision simulation or full skeletal rig.
- The four musicians use a repeating four-beat bar in eight subdivisions. Count subdivisions from zero. Conga accents land on 0, 2 (muted), 6 and 7. Bass attacks follow 3 and 6. Maracas alternate on every subdivision. The bongó strikes on 1 and 4. Distinguish each wrist, grip and upper-body response at normal size. Inspect over two loops, with sound and muted.
- [dance.json](motion/dance.json) locates the four review sheets on a 600 × 360 canvas. Index cells in row order. The pair sheets have 65 frames including the final hold. The solos have 32 frames with independent left and right halves. The band has 32 frames and packs the two wings next to each other. [stage.html.in](motion/stage.html.in) restores the wings to their stage coordinates. No runtime Blender is required. Each beat has eight sampled poses. The movie is 30 fps with held poses between samples, not 30 distinct poses per second.
- [performance.py](performance.py) packages the repository’s local classic Sprint playback functions and licensed samples at build time. The score and samples are unchanged. See [SOUND.md](../../../../docs/SOUND.md), [audio.js](../../../../js/audio.js) and [sprint.js](../../../../js/sprint.js). At main ff1a774, classic runs at 96 + 4 BPM per layer, or 112 with all four players. Music starts on request. The browser reads the Web Audio clock. The video uses the same clock in an offline audio context, six bars of classic accompaniment and a 9 dB level adjustment for listening. The app can overlay a separate result fanfare. This demo does not trigger it, simulate scoring, or implement the optional variable-tempo Carrera theme.
- For a changed tempo, choose 76 to 140 BPM before starting. For shorter sessions set start and end in beats, and one, two, four or eight bars. The band follows the bar count. The couple stops on the selected end pose or cuts at session end. Free steps loop within the chosen window. Prefer contact-to-contact edits and preview the seam. Use the six offsets for conga, bass, maracas, bongó, the pair or first soloist, and the second soloist. These are visual offsets, in milliseconds, relative to audio. Keep paired hands on one clock.
- To test uneven beats in the standalone Salsa.html, stop, select two bars and call `setBeatMap([0,520,1080,1560,2260,2720,3110,3730,4230])`. This silent test takes one timestamp per beat plus the end. Each gap must be 120 to 3000 ms. `setBeatMap(null)` restores even spacing. Re-enable sound explicitly. A future frontend can feed elapsed playback time into `paint(ms)` from its chosen track and supply that track's own markers. For two groups of three, assign six accents to the chosen phrase and test the return. A different meter may need different accents, cuts or choreography. No automatic beat detection or arbitrary audio import is implemented.
- Inspect [Salsa.mp4](salsa_clip.py) by running the capture script below. First both dancers take individual steps, then the turn and finally the stumble. This is an edit of three takes. Interactive playback lets you select them separately, with a static Cartagena plate. The movie also demonstrates the full animated bay.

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
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/dance_render.py" -- band turn stumble solos
python3 -B "$A/dance_pack.py"
```

### Delivery check for a new family

1. Identify what moves, what stays fixed, what must be visible behind the mover and what can pass in front. Include attachment points, shadow and a stable rest still. For a new pose, record feet, instrument grips and overlap.
2. Specify source pixel size, normalized or pixel pivot with units, shared camera, supported crop and physical movement envelope. Show both extremes on light and dark phones. No uncovered holes, doubling, clipped tips, stretched faces or detached pieces.
3. Simulate repeated starts, cancellation, delayed or missing images, reduced motion during playback, speed changes, resize and a still-only path. No late asset may overwrite a newer selection. For always-on decoration provide a pause option and stop offscreen work. Keep the text and action available immediately. Test these in the actual host before integration.
4. Keep adaptation opt-in. The cabinet study's settings version 2 and the bay's local recipe are private review fixtures. Neither extends the public artwork contract. A future adapter can accept a still plus aligned local layers, anchors and a named behavior implemented by F. Keep executable animation code out of the manifest. The v1 fallback continues to work without that adapter.
