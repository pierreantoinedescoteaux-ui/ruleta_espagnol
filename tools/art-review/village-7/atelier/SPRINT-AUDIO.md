# Orquesta · music that follows the learner

**Review only.** The fuller sound of Orquesta received positive feedback. This five-person arrangement, playback policy and mix still need review. The previous Plaza, Patio and Teatro auditions missed the requested feel. Keep them as experiments. No new recording, animation or instrument order has been adopted by the app.

## Start here

From the repository root, set `A=tools/art-review/village-7/atelier`. Run `python3 -B "$A/sound/test_mixer.py"` to build and exercise the offline mixer. Use Python with NumPy, SciPy, Playwright, Chromium and FFmpeg with the Rubber Band filter. The smaller build command is `python3 -B "$A/sound/loops.py"`. Both read the [checked-in loop](sound/loop/loop.json). No downloads, model inference, Blender or audio generation are required. Open `tools/art-review/village-7/.work/atelier/Orquesta.html` offline. The file contains all three tempo banks for comparison. It is intentionally self-contained.

Select 11 and play through two complete cycles. A slow learner can remain at this stage. Select 18 halfway through a beat. The pianist enters at the next schedulable beat without resetting either percussion or bass. Select 26 and listen for brass. Solo any track to hear what the separation retained. The 45-second setting is a test of the transport lifetime. It has no effect on learning results.

## Four arrivals, five visible musicians

| First-try successes | What the listener hears | What the viewer sees |
|---|---|---|
| 0 | Quiet guide pulse at 32% of its normal level. No piano or brass track. | Empty stage |
| 5 | Open up the pulse and add the hand percussion track | Conga and maracas together, sharing one entrance |
| 11 | Add the bass | Bassist joins |
| 18 | Add the syncopated piano and plucked harmony | Keyboard player joins |
| 26 | Add the brass section | Trumpeter plays and lowers the instrument during rests |

These thresholds come from [sprint-plan.js](../../../../js/sprint-plan.js). The proposed five-person lineup changes the visual assignment of those four events. It requires a separate F decision. Keep the existing arrangement and player names together in the baseline. The practice engine supplies progress. F must never invent new success thresholds to fit the assets.

## Frontend handoff · apply in timed and untimed practice

1. Use one Web Audio transport and one beat clock. Decode before scheduling. Start all buffers at one time and offset with inactive tracks at zero gain. Keep a fixed loop length of 16 beats. At 100 BPM it lasts 9.6 seconds. Continue through any number of loops at the current level. A wrong or slow answer leaves every active player alone.
2. On a new eligible milestone queue the gain and character change for the earliest beat beyond the device scheduling margin. The [mixer](sound/mixer.html.in) uses the larger of 55 ms and base latency plus 30 ms. Use a short gain ramp. Preserve playhead, musical rests and existing layers. Do not cut, seek or restart on a click. If an asset misses the deadline, keep playing and arm a later safe beat. Discard obsolete callbacks after cancellation. One player can arrive during a written rest. Keep the instrument down until its first attack.
3. Count progress independently of tempo. Re-time the visuals from elapsed audio beats, including the bass pluck, keyboard contacts and horn rests. For tempo changes prepare aligned pitch-preserving loops, then change the entire group on a bar boundary with a short crossfade. The proof offers 90, 100 and 110 BPM. Adding another tempo requires rendering that audio bank with the local utility. No Blender changes are required. Changing the actual musical phrase needs revised contacts and a new listening check.
4. End on the authoritative result or timer. Never wait to update the result while a bar finishes. Play the result cue once. On a win stop the music and playing gestures, raise the hands, then play the group applause and Spanish calls once. Hold in gentle motion. On a miss let the music and gestures stop at the landing. Keep the response, pronunciation and microphone higher priority than the band. Follow [the app audio rules](../../../../docs/SOUND.md).
5. Pause, hide, mute, retry, missing media and reduced motion need explicit handling. The mixer stops on page hide, supports silence and solo, and freezes poses under reduced motion. It has no live answers, microphone or persistence. Production needs G to check headphone latency, background recovery, speech priority, clock drift and decode budgets on real phones. Missing media must leave practice usable. Preserve the old compatible pack intact.

## Provenance and limits

Orquesta is an original 28.8-second Sound instrumental, SHA-256 `677782bd3dc824dfea94021fe64847f9b10caa8481c7f00d9719f1921f29ff93` for the stereo WAV. The audition used a full studio orchestra at a requested 100 BPM, rolling acoustic piano, anticipating bass, hand percussion and conversational low and high brass. It ends mid-phrase. The middle four bars from 9.6 through 19.2 s form the repeatable section. A 40 ms pickup crossfade keeps the next attack intact.

The five 112 kb/s MP3s total 675,580 bytes. Each is an estimate derived from a stereo mix. There are no isolated recording-session originals. The piano and brass have independent gains and different audible phrases, with some leakage. The keys layer includes plucked notes. The trumpet represents a brass section. The rhythm players enter together. Soloing a track may reveal artifacts. Use the lossless aligned WAVs in the private handoff for further mixing. A new commission should request separate synchronized instrument recordings or stems from the outset and retain a full performance mix for comparison.

### Rebuild the estimates only if necessary

The ordinary mixer build needs only the compact committed clips. For the original separation, place the original source WAV under `.work/atelier/Orquesta.wav` inside Village 7. Keep source and model out of Git. The offline script checks both SHA-256 hashes before use. Use an isolated CPU environment with Python 3.12, torch and torchaudio 2.6.0 CPU, Demucs 4.0.1, NumPy and FFmpeg. The [Demucs project](https://github.com/facebookresearch/demucs) lists its experimental six-source model in [its registry](https://github.com/facebookresearch/demucs/blob/main/demucs/remote/files.txt). Its filename is `5c90dfd2-34c22ccb.th`. Place that exact official model in `.work/atelier/separation/torch/hub/checkpoints/`. Do not load untrusted model files.

Run [separate.py](sound/separate.py) in the isolated environment, then [parts.py](sound/parts.py) with NumPy and SciPy. The latter preserves the previous percussion comparison as a separate study. Bass and drums use Demucs estimates. The piano and guitar estimates share one harmonic layer. The remaining signal includes the horns. Overlapping spectral masks divide the drum bus. Run `python3 -B "$A/sound/loops.py" --export` only for a deliberate replacement of the five compact candidates. Recheck audio and phone views. Do not infer isolated instrument quality from reconstruction error alone.

### Rebuild the movement proof

The new right wing supplies independent keyboard and horn crops at 112 and 104 px. The left wing groups conga and maracas in the first 145 px, with 71 px for bass. Both atlases use 216 × 148 cells, eight columns, five rows, mounted at y 132 on the 600 × 360 stage. Cells 0–31 repeat. On the right, 32 is the win and 33 is the horn rest, with 34–39 for lowering and raising. Left cells 32–39 carry the ambient hold. See [the full motion guide](MOTION.md) for the existing deck, duo and camera.

```sh
A=tools/art-review/village-7/atelier
blender -b -t 2 --factory-startup --python-exit-code 1 -P "$A/keys_render.py" --
python3 -B "$A/keys_render.py" pack
blender -b -t 2 --factory-startup --python-exit-code 1 -P "$A/rhythm_render.py" --
python3 -B "$A/rhythm_render.py" pack
python3 -B "$A/sound/test_mixer.py"
python3 -B "$A/salsa_clip.py" --band
```

Orquesta-Sprint-5.mp4 compresses four score events to 4.8-second intervals to show the sequence in one short film. The mix continues over the boundaries. The pair joins through a modeled two-count approach. This capture is a separate victory example, independent of the rehearsal controls.
