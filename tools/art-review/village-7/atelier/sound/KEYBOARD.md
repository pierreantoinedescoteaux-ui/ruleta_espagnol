# Orquesta · keyboard listening draft

**Pending human review.** At 100 BPM, compare the piano solo, the four parts up through Piano and the full band. Listen through the first two horn calls, the longer passage around 2.5–4.6 seconds, and the return to the opening. The previous separated keyboard nearly vanished under those calls. The new take keeps a flowing piano underneath. Some plucked strings and percussion remain audible in the solo because the original source was a stereo mix.

## What changed

[keyboard.py](keyboard.py) adds a new stereo upright part to the original Orquesta estimates. It uses the full, local [VSCO 2 CE upright recordings](https://github.com/sgossner/VSCO-2-CE/tree/52ceb8232052f43e60090dbdccc6eff7d0252ac2/Keys/Upright%20Piano) by Simon Dalzell / Ivy Audio and Versilian Studios, [CC0 1.0](https://github.com/sgossner/VSCO-2-CE/blob/52ceb8232052f43e60090dbdccc6eff7d0252ac2/LICENSE). Each raw source is verified against [instruments.json](instruments.json). Stereo releases overlap and wrap around the seam. The original keys estimate sits underneath at 38% amplitude. During brass rests a crossfade returns some of the keyboard texture that had leaked into the horn track.

The 32 attacks follow [the pianist’s hands](../ensemble_keys.py). In each group of eight 150 ms subdivisions, counted from zero, one hand plays 1 and 5 and the other plays 3 and 7. Fingers within a chord land a few milliseconds apart. The bass, hands, pulse, tempo and original horn entrances are unchanged.

## Repeat the check

From the repository root, run `python3 -B tools/art-review/village-7/atelier/sound/keyboard.py` with NumPy, SciPy, FFmpeg and ffprobe. It checks the packaged files without rebuilding. Each new MP3 is 193,004 bytes at 160 kbps, with gapless trim metadata. Both decode to 460,800 stereo frames at 48 kHz.

Compared with commit `7a923ef`, the 5th and 95th percentiles of keyboard level in 50 ms windows changed from −56.1 and −23.7 dBFS to −31.2 and −24.1 dBFS. The quiet passages filled in while the upper level stayed similar. A listening pass across the join found no audible click in the keyboard or full mix. Phone playback and listener preference remain open.

For a deliberate rebuild, `loops.py --export` calls `keyboard.rebuild` before writing [loop.json](loop/loop.json). This rewrites the review loop bank. It requires the original 28.8-second stereo WAV estimates from [parts.py](parts.py) under Village 7’s ignored `.work/atelier/Orquesta-parts`, plus the four untrimmed `Player_dyn3_rr1_` WAVs numbered 016, 020, 024 and 028 in `.work/atelier/one-shots`. A checkout with the packaged MP3s alone can run the check and play the review.

## Upright bass · second unlock

[bass.py](bass.py) keeps the original low register at 81% amplitude and adds 18 plucks from [VSCO 2 CE solo contrabass](https://github.com/sgossner/VSCO-2-CE/tree/52ceb8232052f43e60090dbdccc6eff7d0252ac2/Strings/Solo%20Contrabass/Pizz) by Versilian Studios / Sam Gossner and contributors, CC0 1.0. For export, keep the original G0 and E1 v3 rr1 WAVs beside the piano recordings. The script verifies their hashes, follows the existing pitch changes and writes the attack positions to `parts.upright.pluckSteps` in quarter-beat units. Only the upright track carries the added plucks.

Run `python3 -B tools/art-review/village-7/atelier/sound/bass.py` to check the packaged mix and model silence until unlock two. With the repeated percussion and two-stage entrance, the first 150 ms of isolated bass measured −30.9 dBFS RMS through a 265–5100 Hz mono filter, up from −56.4 using the prior bass. The first pitched attack was distinct in that filtered comparison. The five-track peak was 0.715 at unity. Actual phone audibility remains open.
