# Who owns art and motion

This is a proposed handoff on [art/village-7-pack](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/tree/art/village-7-pack/tools/art-review/village-7/atelier). It does not change the production team's authority.

|Role|Owns|Hand off before implementation|
|---|---|---|
|Strategic designer|What the learner should notice, world identity, illustration density and the purpose of movement|Intent, target size, closest approved example, neighboring concept, motion class, desirable rest state and rejection criteria|
|Art and Blender · choreography lead|Dance and instrument choreography, body mechanics, expressions, editable components, reuse research, source rights, camera, clean plates, movable layers, poses and proof|Source revision, recipe, still, named moves, beat markers, contact and release frames, transparent parts, crop, pivot, range, licensing, sizes, mobile proof and any missing view|
|Music and sound designer|Original arrangement, sound search, licenses, phrase boundaries, mix, accents, stop and audience response|Start with [the sound skill](.agents/skills/ruleta-sound/SKILL.md) and [the unvalidated study](SOUND-STUDY.md). Give Art and F a listening sample, beat map, looping or one-shot intent, cue points, rights and approval status.|
|Platform · G|Delivery, cache, audio focus, latency, media budgets and device checks|Confirm decoding, interruption, offline fallback and local cost with F.|
|App component library maintainer|Coordinate with Art and F on references by stable ID, layout examples, missing art, reusable supports, themes and performance budgets.|Review [the transparent kit](CUTOUTS.md) and propose where shared interfaces should live. Keep canonical artwork and rights with Art. Promotion requires a separate decision.|
|Frontend designer · F|Layout, states, motion cues, fit and fallbacks|Give the builder target sizes, focus, reading order and acceptance examples. Ask Art for specific reusable parts.|
|Frontend builder · F|Interactive geometry, overlays, semantic text, beat synchronization, clip trimming, playback and cancellation|Use the [sync protocol](SPRINT-AUDIO.md#sync-protocol-for-a-new-phrase). Verify transformed sizes, visible contacts, interruption, both editable exits and reduced motion on the completed phone composite.|
|Backend or local practice engine|Authoritative result, validation and event identity where applicable|One outcome per action with no dependency on render speed or animation completion. No server work needed for purely visual timing.|
|GitHub auditor|Keep the repository clean and navigable. Inspect tracked files, duplicates, stale instructions, generated artifacts, broken links, branch overlap and discoverability from a fresh checkout.|Report paths and revisions, impact, owner, recommended location or cleanup, dependencies and verification to X. Flag uncertain ownership. Audit is read-only unless a specific change is separately authorized.|
|Coordinator · X|Cross-team acceptance, dependencies and release readiness|Confirm who owns outstanding issues, ensure G has checked offline and performance impact, obtain explicit product sign-off before any promotion|

Course B and language A help decide ambiguous meanings. Practice C checks that motion cannot affect scoring, retry, input or timing. Platform G covers packaging and delivery. Design review and passing tests alone never ship art.

### Finding a teammate

Use the [area index](../../../../docs/areas/README.md) to find the accountable lead. Language A checks meaning, Course B checks placement, Practice C checks answers, Tutor D checks adaptive behavior, Plan E checks credit, Experience F checks screen behavior and Platform G checks delivery and saved data. [Coordinator X](../../../../docs/areas/X.md) resolves shared decisions. The specialists above work across those areas. A role identifies whom to involve. Check the current assignment before assuming someone is active.

Hand off the learner need, exact branch and path, decision needed, evidence and what remains blocked. If the right thread is unavailable, leave that handoff with X and continue independent work. Never assume another chat saw this one.

**Repository hygiene.** Ask the GitHub auditor to compare current main and the candidate branch, check existing guidance first and give X a short list of files to keep, link, relocate or retire. Include an owner and a check for each. Flag possible duplicates without deleting any. X checks for active work and assigns one writer per shared file. X should confirm whether the auditor is already listed in the shared team guide, then register or update the role under the existing coordination workflow when authorized. Keep one authoritative entry and link to it. Verify a fresh session can find the roles and the art workflow from the repository root. A local entry in this folder is only visible to agents who reach this branch.

### Pick a class before asking for files

|Class|Starts and stops|Independent controls|Ask art for|
|---|---|---|---|
|Ambient|Quiet loop while visible. Pause on request and use a still for reduced motion.|Travel, bob, roll, phase, amplitude, quiet intervals|Clean plate, anchored boat or flag, optional foreground mask. A bird enters from outside the crop and exits before resetting.|
|Activation|One action, one bounded response. Recover from interruption without replaying the event.|Lever pull, reel pace, duration to first stop, spacing between stops, extra turns, settling|Fixed body, label casing, separate lever and knob, positions, anchors and clearance envelope|
|Performance|Play named clips for an event. End in a defined pose. Loops have counts or a cancellation owner.|Separate starts, cycle lengths, loop counts, pose accent, cut and hold for each performer or group|Registered pose sheet or rig, ground contact, frame order, stable still, grips, shadows and occlusion order|

**Who creates the dance?** The Blender artist owns the physical choreography, including solos, turn, release and reconnection, fall, recovery, gaze, separate instrument gestures and where each contact happens in the music. Music supplies the pulse, arrangement and licensed sound palette. Design evaluates tone and movement quality. The user confirms new directions after seeing or hearing the proof. The frontend designer specifies how it fits a learner action. The frontend builder owns cue selection, trimming, independent playback, the music clock, changes of tempo and cancellation. The local practice engine supplies the result. Platform G checks sound policies, decoding, interruption and offline costs. No server animation service is required.

For a landscape, check at least three visible, credible cues with different rhythms. In Cartagena the flag ripples at the hoist, the boat rocks on the water and the gull glides out before a long break. For activation, keep one lever pull per draw and change reel speed without changing its pull. For practice, the band can continue while a cropped dance holds. On a full win the music stops, a crowd claps and cheers once and the whole ensemble settles into ambient motion. A miss lands in silence. Use [the presets](motion/presets.json) and [motion guide](MOTION.md). All three are examples awaiting human review.

### Sprint assignment for F, Music and Art

Follow [SPRINT-AUDIO.md](SPRINT-AUDIO.md). The latest review study has five people and four audible arrivals. Music owns the aligned loop and separated estimates. Art supplies the new instrument models, the approach and rest poses. F schedules sound and motion together on the first reliable beat. Both timed and free practice must survive indefinite repeats without score changes or retriggers. X should verify the new lineup with the product owner before scheduling adoption.

### Copyable prompts for each role

Use [PROMPTS.md](PROMPTS.md) for individual handoffs including Art, the GitHub auditor and a new chat.

### Copy into a new designer chat

> Read the GitHub branch art/village-7-pack under tools/art-review/village-7/atelier, starting with DIRECTION.md and ROLES.md. Prefer a small Colombian scene for a place or interaction and a clear object for a tiny slot. Give the closest existing reference, target size, what stays still, motion class and acceptance checks. Keep it review-only.

### Copy into the designer and coordinator chats

> Review the latest GitHub branch art/village-7-pack at tools/art-review/village-7/atelier. Use ROLES.md, DIRECTION.md and MOTION.md. Design defines intent and motion class. Art supplies editable layers and stills. Frontend owns independent timing and accessibility. Backend owns outcomes. Coordination checks fit, interruption, fallback and approval. Run start.py with the brief, record any coverage gap and keep production unchanged.

### Copy into the coordinator chat

> On GitHub, inspect art/village-7-pack under tools/art-review/village-7/atelier, starting with ROLES.md. Ask the GitHub auditor responsible for repository hygiene to check where the team directory, art skill and guides belong. Confirm the auditor role is registered in the shared team guide or add it when authorized. Recommend what to link, add, push, merge or keep in review, with owners and a fresh-checkout test. Act only within existing approvals. Keep art adoption and release separate.

### Proposed next handoff

When authorized to change shared tooling, publish the reviewed instruction entry point at the scope used by new chats, with a clean-checkout smoke test. Promote only accepted assets and their usage metadata to the design library. Until then, a session on main has to be pointed to this branch.
