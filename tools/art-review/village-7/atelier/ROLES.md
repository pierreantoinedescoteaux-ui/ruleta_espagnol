# Who owns art and motion

This is a proposed handoff on [art/village-7-pack](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/tree/art/village-7-pack/tools/art-review/village-7/atelier). It does not change the production team's authority.

|Role|Owns|Hand off before implementation|
|---|---|---|
|Strategic designer|What the learner should notice, world identity, illustration density and the purpose of movement|Intent, target size, closest approved example, neighboring concept, motion class, desirable rest state and rejection criteria|
|Art and Blender|Editable components, reuse research, source rights, camera, clean plates, movable layers, poses and proof|Source revision, recipe, still, transparent parts, crop, pivot, range, licensing, sizes, mobile proof and any missing view|
|Frontend designer and builder · F|Layout and interactive geometry, overlays, semantic text, actual playback and cancellation|Prototype with independent channel timing, interruption, missing image and reduced motion. If the roles are separate, the designer specifies states and the builder implements them.|
|Backend or local practice engine|Authoritative result, validation and event identity where applicable|One outcome per action with no dependency on render speed or animation completion. No server work needed for purely visual timing.|
|Coordinator · X|Cross-team acceptance, dependencies and release readiness|Confirm who owns outstanding issues, ensure G has checked offline and performance impact, obtain explicit product sign-off before any promotion|

Course B and language A help decide ambiguous meanings. Practice C checks that motion cannot affect scoring, retry, input or timing. Platform G covers packaging and delivery. Design review and passing tests alone never ship art.

### Pick a class before asking for files

|Class|Starts and stops|Independent controls|Ask art for|
|---|---|---|---|
|Ambient|Quiet loop while visible. Pause on request and use a still for reduced motion.|Travel, bob, roll, phase, amplitude, quiet intervals|Clean plate, anchored boat or flag, optional foreground mask. A bird enters from outside the crop and exits before resetting.|
|Activation|One action, one bounded response. Recover from interruption without replaying the event.|Lever pull, reel pace, duration to first stop, spacing between stops, extra turns, settling|Fixed body, label casing, separate lever and knob, positions, anchors and clearance envelope|
|Performance|Play named clips for an event. End in a defined pose. Loops have counts or a cancellation owner.|Separate starts, cycle lengths, loop counts, pose accent, cut and hold for each performer or group|Registered pose sheet or rig, ground contact, frame order, stable still, grips, shadows and occlusion order|

Start with one quiet cue for an always-visible scene. A flag edge can flutter while the hoist stays fixed. A bird can glide across open sky, then wait offscreen. Avoid simultaneous constant activity. For an activation, let the decisive action read even if a related animation is long. For a performance, keep one timeline with independent channels. The [preset file](motion/presets.json) and [browser demos](MOTION.md) show current options. Flag and bird are examples for future art, not exported clips.

### Copy into a new designer chat

> Read the GitHub branch art/village-7-pack under tools/art-review/village-7/atelier, starting with DIRECTION.md and ROLES.md. Prefer a small Colombian scene for a place or interaction and a clear object for a tiny slot. Give the closest existing reference, target size, what stays still, motion class and acceptance checks. Keep it review-only.

### Copy into the designer and coordinator chats

> Review the latest GitHub branch art/village-7-pack at tools/art-review/village-7/atelier. Use ROLES.md, DIRECTION.md and MOTION.md. Design defines intent and motion class. Art supplies editable layers and stills. Frontend owns independent timing and accessibility. Backend owns outcomes. Coordination checks fit, interruption, fallback and approval. Run start.py with the brief, record any coverage gap and keep production unchanged.

### Proposed next handoff

When authorized to change shared tooling, publish the reviewed instruction entry point at the scope used by new chats, with a clean-checkout smoke test. Promote only accepted assets and their usage metadata to the design library. Until then, a session on main has to be pointed to this branch.
