# Movement and editable exports

**Default arrangement.** For an interactive animation, art supplies the movable pieces and alignment. The frontend drives them from one event. This keeps delays, speed, interruption and motion preferences editable without rendering again. Use Blender to create missing viewpoints, deformation, new surfaces and lighting. Never condition a score, a result or the ability to continue on a decorative animation.

|Owner|Decision and handoff|
|---|---|
|Strategic design|Name the cue and its purpose. Approve the range, still, restraint and alternate behavior.|
|Art|Identify every moving piece before modeling. Supply local sources, fallback still, clean plate, occlusion layers, anchors, sample extremes, texture rights, crop and byte cost. Show the grounded rest state.|
|Frontend / F|Own the timeline, playback rate, DOM text, layering, masks, events, cancel/restart, reduced motion, focus, resize, theme and offline fallback. If design and implementation are separate, the frontend designer specifies these states and the UI builder implements them.|
|Backend|Own any authoritative input and result rules. Return the ordered result and event identity where required. Do not run visual frames, choose screen coordinates, or wait on a decorative completion event. Local-only practice can use its existing local state.|
|Coordinator / X|Check compatibility and approvals across the four groups. Confirm lost-image, repeated-event, device performance and offline budgets with G before release.|

### Three classes, ten presets

Use [ROLES.md](ROLES.md) and [motion/presets.json](motion/presets.json) to choose the motion class. Run `python3 -B tools/art-review/village-7/atelier/motion_lab.py` to build and test Motion.html under the ignored sibling .work/atelier folder. Each selection loads one isolated local example. Replacing it ends the old timeline. A preset is a set of initial values. The controls change the current example without changing the checked-in file.

|Class|Preset IDs|Change independently|
|---|---|---|
|Ambient|harbor, quiet, breeze|Drift, height and roll each have their own period and amplitude. Each returns to its starting value and velocity. Avoid identical short loops for every channel.|
|Activation|village, lively, short|Pace, first stop, stagger, lever time and extra turns. For a longer faster roll raise pace and time together.|
|Performance|finale, jump, slip, encore|Band cycle length and repeats, pair delay, pair cycles, pose column, accent duration and hold row. The encore starts the pair after 440 ms.|

The performance tab opens on the new cast and Cartagena in a still matched to the selected cue. The collapsed timing test uses the existing four-by-eight band and three-by-sixteen pair sheets. The 3 s finale runs five 600 ms band cycles and three 1 s pair passes. The final pair pose holds. Only the historical timing test uses the v1 terrace. The newly dressed ensemble currently has four whole-group stills. Independent movement in those clothes requires separately aligned performers and pose clips. No new rig has been approved or rebaked.

**Sprint quality check.** For a future Sprint upgrade use the new duo, four musicians and geography-specific setting. The old sheets and gradient are timing and compatibility references only. Require a short approved motion sample at phone size before expanding the sequence. Animate weight transfer through the hips, knees and planted foot, follow through with skirt and hair, keep the pair’s hands together where intended and settle naturally into a held expression. Stagger the drummer strikes, bass fingering and maraca arcs. Check grips, feet and shadows at contact and between beats. Reject a repeated arm lift, sliding feet or a translated whole-group still as the finished dance. Keep the existing shipped behavior until the replacement is reviewed.

### Edit now without Blender

- **Cabinet.** See [review.html](review.html). Call `setReelMotion({rate:1.5,reelMs:2500,staggerMs:320,handleMs:680,extraTurns:1})` for a lively long draw. The nominal settings are pace 1, 1800 ms for the first drum, 300 ms of additional travel per drum and a 680 ms lever pull. `setReelSpeed(1.25)` changes only drum pace. A live pace update preserves upcoming deadlines and the current rotation. Change the remaining fields before the next draw. Supported ranges are pace 0.25–4, first stop 500–6000 ms, stagger 0–1000 ms, handle 250–2000 ms, pull 15–65 degrees and 0–8 additional turns. Choose smooth or linear easing. The visible speed control is only a review fixture. Edit the host timeline without changing the decision or counting another result.
- The modeled fixed headers live on the cabinet. Their captions and rolling words are live text. Rotations use perspective transforms on 60° sectors. The knob stays circular while the shaft pivots around its axle. Register both transparent layers at full width on a 1072 × 620 canvas centered over the shell. The four-position body adds 125 source pixels above and below. Pivot and tip are [977,381] and [998,207], from the top left. Keep the lever decorative. A lost part hides the handle. A missing body falls back to the host treatment. The angled inspection still intentionally has no overlays.
- **City.** Edit [boat.json](motion/boat.json). The complete Cartagena still, empty bay and transparent boat are 1080 × 648. A waterline pivot at [796,275] allows small heave and roll. On wide displays the boat travels 29 source pixels each way over 12.2 seconds. It rises and falls by 2 pixels over 3 seconds and rolls 1.3 degrees over 3.9 seconds. At preview widths up to 480 CSS px, the default uses 42 source pixels each way, 5 vertically and 2.4 degrees. Timing stays constant. Inspect at 320 and 412 px in portrait and increase the range of one cue if motion disappears. Keep the entire composition at one scale. Change rate, amplitude or timing in the JSON, then package and test. The example has no interactive map nodes. When adapting to a map, preserve the route's logical anchors, repeat period, wash, clipping and input regions. For a repeating trail, supply a separate plate with matching edges and room for the full movement.
- Changes in position, speed, delay, path, easing and opacity normally need only code. Kit swaps or new lighting use the editable Blender recipes. A flat old image cannot reveal scenery hidden behind its subject. Look up its builder, emit a clean plate once, and reuse it. If no source is available, add independent details only in unoccupied space, or keep the still. For complex character motion prepare a rig or ordered poses in Blender and let the frontend play them.

Run from the repository root. Python, Pillow, Playwright and Chromium suffice for the bay. The gallery needs ImageMagick too. Only the optional video needs FFmpeg.

```sh
A=tools/art-review/village-7/atelier
python3 -B "$A/boat.py"
python3 -B "$A/check.py"
python3 -B "$A/motion_lab.py"
python3 -B "$A/clip.py"
```

The offline files appear under `../.work/atelier` relative to the atelier folder. The browser packages contain local embedded art. Rebuild geometry only when it changes.

```sh
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$A/layers.py"
python3 -B "$A/library.py" build one two three four angle lever knob
```

### Delivery check for a new family

1. Identify what moves, what stays fixed, what must be visible behind the mover and what can pass in front. Include attachment points, shadow and a stable rest still. For a new pose, record feet, instrument grips and overlap.
2. Specify source pixel size, normalized or pixel pivot with units, shared camera, supported crop and physical movement envelope. Show both extremes on light and dark phones. No uncovered holes, doubling, clipped tips, stretched faces or detached pieces.
3. Simulate repeated starts, cancellation, delayed or missing images, reduced motion during playback, speed changes, resize and a still-only path. No late asset may overwrite a newer selection. For always-on decoration provide a pause option and stop offscreen work. Keep the text and action available immediately. Test these in the actual host before integration.
4. Keep adaptation opt-in. The cabinet study's settings version 2 and the bay's local recipe are private review fixtures. Neither extends the public artwork contract. A future adapter can accept a still plus aligned local layers, anchors and a named behavior implemented by F. Keep executable animation code out of the manifest. The v1 fallback continues to work without that adapter.
