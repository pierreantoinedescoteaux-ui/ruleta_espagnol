# Movement and editable exports

**Default arrangement.** For an interactive animation, art supplies the movable pieces and alignment. The frontend drives them from one event. This keeps delays, speed, interruption and motion preferences editable without rendering again. Use Blender to create missing viewpoints, deformation, new surfaces and lighting. Never condition a score, a result or the ability to continue on a decorative animation.

|Owner|Decision and handoff|
|---|---|
|Strategic design|Name the cue and its purpose. Approve the range, still, restraint and alternate behavior.|
|Art|Identify every moving piece before modeling. Supply local sources, fallback still, clean plate, occlusion layers, anchors, sample extremes, texture rights, crop and byte cost. Show the grounded rest state.|
|Frontend / F|Own the timeline, playback rate, DOM text, layering, masks, events, cancel/restart, reduced motion, focus, resize, theme and offline fallback. If design and implementation are separate, the frontend designer specifies these states and the UI builder implements them.|
|Backend|Own any authoritative input and result rules. Return the ordered result and event identity where required. Do not run visual frames, choose screen coordinates, or wait on a decorative completion event. Local-only practice can use its existing local state.|
|Coordinator / X|Check compatibility and approvals across the four groups. Confirm lost-image, repeated-event, device performance and offline budgets with G before release.|

### Edit now without Blender

- **Cabinet.** See [review.html](review.html). In the review page, `setReelSpeed(1.25)` updates the active and subsequent draws. Accepted multipliers are 0.25–4. Change `settings.motion` for default timing, stagger and the 62° lever pull. The current nominal durations are 1140 ms for the first reel, 185 ms additional per reel and 680 ms for the handle. The visible speed control is only a review fixture. Edit the host timeline without changing the decision or counting another result.
- The modeled fixed headers live on the cabinet. Their captions and rolling words are live text. Rotations use perspective transforms on 60° sectors. The knob stays circular while the shaft pivots around its axle. Register both transparent layers at full width on a 1072 × 620 canvas centered over the shell. The four-position body adds 125 source pixels above and below. Pivot and tip are [977,381] and [998,207], from the top left. Keep the lever decorative. A lost part hides the handle. A missing body falls back to the host treatment. The angled inspection still intentionally has no overlays.
- **City.** Edit [boat.json](motion/boat.json). The complete Cartagena still, empty bay and transparent boat are 1080 × 648. A waterline pivot at [796,275] allows small heave and roll. The boat moves 45 pixels each side of its resting point, 2.4 pixels vertically and 1.6 degrees in 8.2 seconds. Keep the entire composition at one scale. Change rate, amplitude or timing in the JSON, then package and test. The example has no interactive map nodes. When adapting to a map, preserve the route's logical anchors, repeat period, wash, clipping and input regions. A repeating trail needs a separate motion-safe plate rather than this panorama.
- Changes in position, speed, delay, path, easing and opacity normally need only code. Kit swaps or new lighting use the editable Blender recipes. A flat old image cannot reveal scenery hidden behind its subject. Look up its builder, emit a clean plate once, and reuse it. If no source is available, add independent details only in unoccupied space, or keep the still. For complex character motion prepare a rig or ordered poses in Blender and let the frontend play them.

Run from the repository root. Python, Pillow, Playwright and Chromium suffice for the bay. The gallery needs ImageMagick too. Only the optional video needs FFmpeg.

```sh
A=tools/art-review/village-7/atelier
python3 -B "$A/boat.py"
python3 -B "$A/check.py"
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
