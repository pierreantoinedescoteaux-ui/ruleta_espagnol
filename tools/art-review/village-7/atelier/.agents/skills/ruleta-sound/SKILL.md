---
name: ruleta-sound
description: Find, audition and document original music, isolated instrument samples and sound effects for Ruleta Village reviews. Covers source rights, playback cues, timing and listening decisions.
---

# Village sound review

**Start at [Orquesta](../../../SPRINT-AUDIO.md).** The user liked its full-band tone. Its separated layers remain a review study. Work in the Village atelier on `art/village-7-pack`. Keep production code, app assets, caches and release decisions separate. From the repository root run the following with the actual brief.

```sh
git status --short --branch
A=tools/art-review/village-7/atelier
python3 -B "$A/start.py" "salsa sound and victory applause"
```

Read the root and Village `AGENTS.md`, `docs/SOUND.md`, then [roles](../../../ROLES.md), [the study and decisions](../../../SOUND-STUDY.md) and [motion guide](../../../MOTION.md). Define the learner action, vocal overlap, duration, loop or ending and fallback. Music owns original material and provenance. Art owns physical contacts. F owns playback, synchronization and cancellation. G checks interruption, decoding and offline cost. The practice engine chooses the outcome.

For any scored character or prop, use the [sync protocol](../../../SPRINT-AUDIO.md#sync-protocol-for-a-new-phrase). Compare the same backing phrase before and after each entry on a small speaker. Review windup, contact, follow-through, rest and the last beat independently for every part. Run `python3 -B "$A/sound/check_sync.py" --film --inspect` for the current Orquesta proof. Test both editable exits with `python3 -B "$A/sound/test_endings.py"`. MP4 is for review only.

Use [coverage and recurring fixes](../../../DIRECTION.md#coverage-and-recurring-fixes) for layered sound and revisions. If a note breaks up, compare the same short phrase solo, in the mix and in the encoded proof at matched loudness. Isolate the first stage where the defect appears before changing the source. Retest a quieter passage and the ending. Keep reusable listening checks here and link any shared timing decision.

## Listen before expanding

Run `python3 -B "$A/sound/test_mixer.py"` for the current five-person mixer. The 16-beat loop in sound/loop is the first listening reference. Require silence on an empty stage. Compare all four thresholds. Check each new sound against the visible hand contact in the encoded video. Listen for separation dropouts during horn calls. Run `python3 -B "$A/sound/keyboard.py"` and follow sound/KEYBOARD.md before any rebuild. Test two loops at bass, then request piano between beats. Test the horn rests, free and timed use, 90/100/110 BPM, muted tracks, a stop mid-transition and the visual response. The score controls eligibility. One audio clock controls all instrument gains and the matching character entries. Preserve this clock through mistakes and waiting.

For a new arrangement, require distinct entrances and synchronized stems as part of the brief. A stereo render alone requires a separation test. A reference with strong production can still fail as an interactive soundtrack. Include a lead-in and the full chorus in listening tests. The early Plaza, Patio and Teatro variations failed the sound-quality review. See SOUND-STUDY.md for the decisions.

For the older four-player comparison reuse the existing sheets and player. With Python, Pillow and Playwright installed, run `python3 -B "$A/performance.py"` from the same shell. Open `tools/art-review/village-7/.work/atelier/Salsa.html` offline.

Offer an opt-in test with **Jouer**. Choose **Groupe seul**, two measures and 100 BPM. Compare **Sprint classique** with **Salsa · Essai 2** at matched perceived loudness. Toggle **Cuivres** for one more pass. For an effect, play one occurrence in context. Ask which take to keep and where the sound distracts.

Seek explicit human approval before expanding or adopting a new direction. Skip repeat approval only for an exact previously validated reference in its approved use. A new edit, mix, timing, cue or context needs its own decision. Record the decision in the study using the template below its gap audit. Link the evidence from the relevant Village checkpoint. Tests, an existing app sample and lack of feedback confer no approval.

## Resolve a gap

1. Search `assets/sounds`, `js/audio.js` and the review bank first. [instruments.json](../../../sound/instruments.json) lists the packaged WAVs. [salsa.js](../../../sound/salsa.js) schedules the original parts. [crowd.mp3](../../../sound/crowd.mp3) is a separate victory effect.
2. [sources.json](../../../sound/sources.json) lists candidate examples and audience provenance. Compare an existing take with a creator-published CC0 single note, hit or nonmusical effect. Verify rights to the recording, raw redistribution, edits and project use. Record creator, URL, license, revision, input checksum, trim, pitch, processing, local bytes and decision. Check for unintended speech, music and consent issues. Never download external music, loops or song transcriptions.
3. [prepare.py](../../../sound/prepare.py) overwrites the review bank. Run it only for an intentional rebuild with verified originals as described in the study. If blocked, reuse a local sound, omit the layer or offer muted playback. Record the unresolved gap and next comparison.

## Check and hand off

Apply the [human review](../../../DIRECTION.md#human-review-before-handoff) to Orquesta. Play the editable version with a late entrance, an early exit and a full ending, then compare the review film at normal speed. Follow the piano from its first note through the horn calls on speaker and headphones. Listen for clipped decay, pumping, a missing pickup or an extra attack after the final gesture. Keep individual layers, cue times and the release editable by F. Record any outcome the player cannot yet demonstrate.

### Earlier four-player comparison

Run `python3 -B "$A/test_routes.py"` and `python3 -B "$A/verify_motion.py"` with Chromium available. Check offline start, stop, replay, mute and two loop seams. At 76, 100 and 140 BPM check palm strikes, plucks and shaker reversals against sound. At 100 BPM with zero offsets and a full two-measure window, check one optional cheer at 4.8 s for the completed turn and silence at 3.45 s for the stumble with the cut enabled. Check a shortened ending too.

### Evidence for either version

Report what was heard on phone and headphones, measured bytes, missing checks and exact fallback. For future app integration, separately verify speech priority, microphone, background silence and recovery on device.
