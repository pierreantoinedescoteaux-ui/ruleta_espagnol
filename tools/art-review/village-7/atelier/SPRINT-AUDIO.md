# Orquesta · music that follows the learner

**Review only.** The fuller sound of Orquesta received positive feedback. This five-person arrangement, playback policy and mix still need review. The previous Plaza, Patio and Teatro auditions missed the requested feel. Keep them as experiments. No new recording, animation or instrument order has been adopted by the app.

## Start here

From the repository root, set `A=tools/art-review/village-7/atelier`. Run `python3 -B "$A/sound/test_mixer.py"` to build and exercise the offline mixer. Use Python with Pillow, NumPy, SciPy, Playwright, Chromium and FFmpeg with the Rubber Band filter. For a smaller offline player run `python3 -B "$A/sound/loops.py" --mobile`. Both read the [checked-in loop](sound/loop/loop.json). No downloads, model inference, Blender or audio generation are required. Open `tools/art-review/village-7/.work/atelier/Orquesta.html` offline. The file contains all three tempo banks for comparison. It is intentionally self-contained.

Select 11 and play through two complete cycles. A slow learner can remain at this stage. Select 18 halfway through a beat. The pianist enters at the next schedulable beat without resetting either percussion or bass. Select 26 and listen for brass. Solo any track to hear what the separation retained. Solo explicitly overrides the score and shows its corresponding player. The rhythm pair shares the first two tracks. At full band choose 4, 8 or 16 beats of lead time before the free steps loop, or hide the dancers. This control only affects the review. Use the mobile build to check both endings. The 45-second setting is a test of the transport lifetime. It has no effect on learning results.

## Four arrivals, five visible musicians

| First-try successes | What the listener hears | What the viewer sees |
|---|---|---|
| 0 | Silence. All five gains at zero. | Empty stage |
| 5 | Start both rhythm tracks together | Conga and maracas together, sharing one entrance |
| 11 | Add the bass | Bassist plants both feet, frets and plucks with a contrasting cuff |
| 18 | Add the sustained stereo piano and quieter plucked harmony | Keyboard player joins |
| 26 | Add the brass section | Trumpeter plays and lowers the instrument during rests |

These thresholds come from [sprint-plan.js](../../../../js/sprint-plan.js). The proposed five-person lineup changes the visual assignment of those four events. It requires a separate F decision. Keep the existing arrangement and player names together in the baseline. The practice engine supplies progress. F must never invent new success thresholds to fit the assets.

## Frontend handoff · apply in timed and untimed practice

1. Use one Web Audio transport and one beat clock. Decode before scheduling. Start all buffers at one time and offset with inactive tracks at zero gain. Keep a fixed loop length of 16 beats. At 100 BPM it lasts 9.6 seconds. Continue through any number of loops at the current level. A wrong or slow answer leaves every active player alone.
2. On a new eligible milestone queue the gain and character change for the earliest beat beyond the device scheduling margin. The [mixer](sound/mixer.html.in) reserves 1.35 beats for a soft visual entrance before the attack, with a minimum of 55 ms and base latency plus 30 ms. The newcomer waits in a preparation pose. Open gain to 56% over 12 ms and settle to unity over the first 460 ms. Preserve playhead, musical rests and existing layers. Do not cut, seek or restart on a click. If an asset misses the deadline, keep playing and arm a later safe beat. Discard obsolete callbacks after cancellation. One player can arrive during a written rest. Keep the instrument down until its first attack.
3. Count progress independently of tempo. Re-time the visuals from elapsed audio beats, including the bass pluck, keyboard contacts and horn rests. For tempo changes prepare aligned pitch-preserving loops, then change the entire group on a bar boundary with a short crossfade. The proof offers 90, 100 and 110 BPM. Adding another tempo requires rendering that audio bank with the local utility. No Blender changes are required. Changing the actual musical phrase needs revised contacts and a new listening check.
4. End on the authoritative result or timer. Never wait to update the result while a bar finishes. Play the result cue once. On a win stop the music and playing gestures, raise the hands, then play the group applause and Spanish calls once. Hold in gentle motion. On a miss let the music and gestures stop at the landing. Keep the response, pronunciation and microphone higher priority than the band. Follow [the app audio rules](../../../../docs/SOUND.md).
5. Pause, hide, mute, retry, missing media and reduced motion need explicit handling. The mixer stops on page hide, supports silence and solo, and freezes poses under reduced motion. It has no live answers, microphone or persistence. Production needs G to check headphone latency, background recovery, speech priority, clock drift and decode budgets on real phones. Missing media must leave practice usable. Preserve the old compatible pack intact.

## Sync protocol for a new phrase

1. **Music** delivers aligned isolated parts, a common beat origin, tempo, loop length and a table of attack and rest times. Keep the accompaniment identical on either side of an unlock. Listen to the preceding bar and then the same bar with one new part. Name what entered without looking. If that is hard, repair the sound before modeling. Compare level-matched mono through a small-speaker filter, headphones and a real device. Check masking at the loudest point.
2. **Art** identifies the windup, contact, follow-through and neutral position per performer. A hand reaching a string, a palm landing and a shaker changing direction each need their own marker. Isolate the moving subjects and inspect the maximum reach, crop and rest frame. Mark foreground accents rather than miming every faint subdivision. Use an even number of alternating strokes across a loop. Keep the torso quiet enough for the wrist to read.
3. **Music and Art** listen together against the map. In [staging.json](motion/staging.json), contacts are zero-based quarter beats for conga, maracas and bass in that order. The 64-step phrase uses the denser two-bar rhythm twice. This avoids losing percussion detail just as the bass arrives. The shaker and drum alternate cells 0 and 16. For a sustained instrument, test the attack separately from the sound level. A ringing note can mask a missing or late pluck. The optional `--controls` test deliberately removes a bass note and shifts it by 80 and 150 ms in memory. A different instrument needs its own calibrated onset check. Bass winds up at 11, meets strings at 16 and follows through at 21. The revised sampled bass writes its 18 actual note starts into [loop.json](sound/loop/loop.json). Inspect the local band energy with `sound/check_sync.py --inspect` to suggest accents. Recheck by ear. The estimates contain other instruments.
4. **F** derives phase from the audio playhead. [band.js](motion/band.js) samples each gesture between successive accents and holds between widely spaced notes. Skip missed frames instead of advancing a separate timer. A tempo-only change reuses the contact map. A new arrangement requires new accent and rest markers. Preserve the same phase through long waits, late unlocks and tempo changes. F and G check output latency on devices.
5. **Reviewer** watches silently, listens without video, then combines them. Check one whole isolated phrase at phone size and half speed, including each entrance, rests, loop wrap and both endings. Follow one hand at a time. Reject playing through a rest, a disappearing part, a weaker texture on unlock or a gesture preparing the next loop on the final beat. `check_sync.py --film` compares filmed hand regions against the original pose cells for the first three players. A one-frame and two-pose tolerance accounts for camera sampling. Inspect any misses. See the [human review](DIRECTION.md#human-review-before-handoff).

## Editable endings and phone delivery

Open Orquesta-Mobile.html, select a [city](MOTION.md#home-city-backdrops) and 26, start playback, then choose the success or misstep control. Stop to cancel or replay. Both outcomes reuse the same live performance. [ending.js](motion/ending.js) chooses the next compatible free-step pose, then the two-beat join and the turn or stumble. The optional lead is counted from a bar line. An early result can shorten it. Feedback appears immediately. A full win uses a cosine fade over the final 840 ms, an eight-pose salute, a single gradually rising crowd and a gentle hold. The miss fades at the seated landing and uses eight rest poses. Each release strip has eight 432 × 148 cells, left then right wing. A short deadline uses a quick dissolve to the held result. Reduced motion uses a still. Stop cancels scheduled calls. The timed review also tests plain expiry without an outcome.

MP4 is review evidence only. The single-tempo mobile rehearsal uses a 600 × 360 canvas, 188 × 132 foreground cells, 3,916,424 bytes of WebP including six scenery plates, two floor sets and the optional Cartagena study, one 849,244-byte music bank and 103,812 bytes of crowd audio. Embedded HTML adds base64 overhead. For a future adapter, load individual local resources by role, keep one decoded bank plus the next only during tempo transitions, prepare the ending before the result, and release obsolete bitmaps and audio buffers. Five decoded stereo loops at 100 BPM occupy about 17.6 MiB before runtime overhead. The three-tempo comparison page is a development tool. Device profiling and app integration remain open.

### Compare the classic and candidate performances

After building Orquesta-Sprint-7.mp4, run `python3 -B "$A/compare.py"`. The [comparison script](compare.py) uses the classic Sprint strip from Ruleta 1.97.0 at `ff1a774`, the original local assets, CSS animation clocks, score milestones, arrangement and fanfare. It isolates the band area at 360 CSS pixels and uses simulated progress. The live quiz, speech and answer effects are omitted. Both performances reach the same unlocks at 1.2, 9.6, 19.2 and 28.8 seconds, with the result at 48 seconds. The classic accompaniment continues behind the salute. Both mixes are adjusted for listening level. French titles and milestone markers belong only to the editorial frame.

The full comparison is Sprint-Avant-Apres.mp4. The second performance starts at 52 seconds. Sprint-Finales.mp4 compares the last 9.6 seconds of play and each ending. Its second performance starts at 13.6 seconds. Use `--verify` to recheck both outputs with their source files in place, or `--reuse` to repeat only the edit from an existing classic capture. Keep the files in the ignored work directory.

## Provenance and limits

Orquesta is an original 28.8-second Sound instrumental, SHA-256 `677782bd3dc824dfea94021fe64847f9b10caa8481c7f00d9719f1921f29ff93` for the stereo WAV. The audition used a full studio orchestra at a requested 100 BPM, rolling acoustic piano, anticipating bass, hand percussion and conversational low and high brass. It ends mid-phrase. The middle four bars from 9.6 through 19.2 s supply the repeatable section. Both percussion tracks repeat the latter two bars to preserve density. A 40 ms pickup crossfade keeps the next attack intact.

The two rhythm estimates use 112 kb/s and 135,116 bytes each. Bass, keys and brass use 160 kb/s and 193,004 bytes each. The five MP3s total 849,244 bytes. [Keyboard repair](sound/KEYBOARD.md) covers the licensed stereo upright part added after separation and the new horn rests. There are no isolated recording-session originals. The piano and brass have independent gains and different audible phrases, with some leakage. The keys layer includes plucked notes. The trumpet represents a brass section. The rhythm players enter together. Soloing a track may reveal artifacts. The previous separation WAVs predate this revision. For lossless work, repeat the second two bars of percussion and apply keyboard.restore and bass.render to those sources before remixing. A new commission should request separate synchronized instrument recordings or stems from the outset and retain a full performance mix for comparison.

### Rebuild the estimates only if necessary

The ordinary mixer build needs only the compact committed clips. For the original separation, place the original source WAV under `.work/atelier/Orquesta.wav` inside Village 7. Keep source and model out of Git. The offline script checks both SHA-256 hashes before use. Use an isolated CPU environment with Python 3.12, torch and torchaudio 2.6.0 CPU, Demucs 4.0.1, NumPy and FFmpeg. The [Demucs project](https://github.com/facebookresearch/demucs) lists its experimental six-source model in [its registry](https://github.com/facebookresearch/demucs/blob/main/demucs/remote/files.txt). Its filename is `5c90dfd2-34c22ccb.th`. Place that exact official model in `.work/atelier/separation/torch/hub/checkpoints/`. Do not load untrusted model files.

Run [separate.py](sound/separate.py) in the isolated environment, then [parts.py](sound/parts.py) with NumPy and SciPy. The latter preserves the previous percussion comparison as a separate study. Bass and drums use Demucs estimates. The piano and guitar estimates share one harmonic layer. The remaining signal includes the horns. Overlapping spectral masks divide the drum bus. Restore the verified local instrument takes listed in [KEYBOARD.md](sound/KEYBOARD.md). Run `python3 -B "$A/sound/loops.py" --export` only for a deliberate replacement of the five compact candidates. Recheck audio and phone views. Do not infer isolated instrument quality from reconstruction error alone.

### Rebuild the movement proof

The new right wing supplies independent keyboard and horn crops at 112 and 104 px. The left wing splits into conga at x 0–73, maracas at 74–144 and bass at 145–215. Both atlases use 216 × 148 cells, eight columns, five rows, mounted at y 132 on the 600 × 360 stage. Cells 0–31 repeat. On the right, 32 is the win and 33 is the horn rest, with 34–39 for lowering and raising. Left cells 32–39 carry the ambient hold. See [the full motion guide](MOTION.md) for the existing deck, duo and camera.

```sh
A=tools/art-review/village-7/atelier
blender -b -t 2 --factory-startup --python-exit-code 1 -P "$A/keys_render.py" --
python3 -B "$A/keys_render.py" pack
blender -b -t 2 --factory-startup --python-exit-code 1 -P "$A/rhythm_render.py" --
python3 -B "$A/rhythm_render.py" pack
blender -b -t 2 --factory-startup --python-exit-code 1 -P "$A/rest_render.py" --
python3 -B "$A/rest_render.py" pack
python3 -B "$A/sound/test_mixer.py"
python3 -B "$A/sound/test_endings.py"
python3 -B "$A/sound/bass.py"
python3 -B "$A/sound/keyboard.py"
python3 -B "$A/check_staging.py"
python3 -B "$A/salsa_clip.py" --band
python3 -B "$A/check_staging.py" --film
python3 -B "$A/sound/check_sync.py" --film --inspect --controls
```

Orquesta-Sprint-7.mp4 lasts 55.2 seconds. The first 1.2 seconds are silent. The players fade in ahead of their first sounds. The demo plays rhythm at 1.2, bass at 9.6, piano at 19.2, brass at 28.8 and the dancers at 38.4 seconds. The pair links through a two-count approach into the turn. At 48 seconds music gives way to applause, then a quiet hold. [staging.json](motion/staging.json) is the timing and placement source for this demonstration. Keep 16 beats for the victory phrase. The demo times are synthetic milestone inputs. In the app the practice engine determines eligibility and the result.

The current [app](../../../../js/sprint.js) shows one dancer at the second unlock and two from the third. This study deliberately lets every musician establish a part before the dancers enter. F and Design own any future change to that rule. The mixer demonstrates a repeatable free-step wait and two exits. The production adapter would connect these to the real outcome.

### Reject a poor composite before sharing

Run the geometry check before a long capture. Use `salsa_clip.py --band --proof` for quick stills. At the 600 × 360 design size the five musicians share rig scale 0.611. The duo uses its existing 1.135 source at 60%, about 11.5% larger on the lower step. Preserve the pivot at the shoes. Test the full opaque envelope, including the skirt, raised hand and instrument neck. Local review bounds are a 5–18% foreground lift and an eight-pixel minimum horizontal gap. These tolerances belong to this camera and cast. Measure again with another rig or surface.

Check the film after encoding too. The test decodes the actual audio and verifies silence, arrivals and applause. At 320 and 412 pixels it compares each entrance against the empty stage and each instrument against the same musical phase across the dance. Inspect human scale, shadows, grips and musical attacks by eye and ear on a phone before acceptance. v5 failed the size, overlap, opening sound and keyboard checks. Keep it out of references.
