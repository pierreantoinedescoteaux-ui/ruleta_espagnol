# Salsa for the Village stage

**NON-VALIDATED · first iteration for listening and motion review.** These are ideas to audition. No learner approval, production audio change or standing design rule is implied.

## Latest decision

**Orquesta is the current sound-quality reference.** Read [the five-person Sprint brief](SPRINT-AUDIO.md) first. The full original recording sounded much better to the user. It was delivered as one stereo mix. The later separation into performance layers needs its own listening decision. Never treat the three short programmed variations as the target sound.

## What we can build on

[The app’s sound notes](../../../../docs/SOUND.md) record a specific reaction to the old high, transposed melody. It sounded electronic. The listener liked the new guitar arrangement and its tempo variations. In *Camino de montaña*, the three 6/8 performances share a pitch and a tempo curve. [The player](../../../../js/camino.js) follows recorded bar timings. For this separate salsa trial, the useful precedent is to vary the playing while keeping the dancers and band on one clock.

[Classic Sprint](../../../../js/audio.js) already has a two-bar 3–2 son clave and answering phrases. In [the local bank](../../../../assets/sounds), `clave.wav`, `conga.wav`, `muted.wav`, `bongo.wav` and `maracas.wav` come from [FreePats World Percussion, 2020-09-05](https://freepats.zenvoid.org/Percussion/world-and-rare-percussion.html#WorldPercussion), CC0. Xavimart, Gonzalo and Roberto recorded the collection, with clave and conga from Versilian. Eleven CC0 [FreePats nylon guitar](https://freepats.zenvoid.org/Guitar/acoustic-guitar.html) notes supply pitched parts, including the classic bass line. The app bank lacks dedicated upright bass, piano and brass one-shots. The three guitar MP3s are finished performances. The files under `cheers/` are spoken encouragements.

## What real arrangements suggest

Ochoa, Zapata and Santamaría-Delgado of Universidad de Antioquia studied Grupo Niche’s recordings and interviewed its musicians. They describe moderate tempos, prominent maracas, economical percussion fills and changing combinations of trumpet and trombone. Their discussion of the brass in *Sin sentimiento* shows how accents can move against the underlying clave. These observations concern one evolving Colombian orchestra. [Read the study in Revista Musical Chilena (2020)](https://doi.org/10.4067/S0716-27902020000200175).

[Liberty Park Music’s percussion lesson](https://www.libertyparkmusic.com/salsa-drum-rhythms/) describes a change from bongó to handbell as the arrangement lifts, a horn-led mambo and a closing return to earlier material with coordinated band accents. Its discussion of *Plástico* illustrates how changing the accompaniment can make a section boundary audible. Our instrumental miniature can borrow that principle with its own material.

## A form to audition · unvalidated

| Stage action | Musical proposal | What to watch |
|---|---|---|
| The pair finds the pulse | Introduce plucked bass and a light piano figure with maracas. Keep the conga restrained. | The bass player prepares the pluck, then releases the string on the attack. Shaker hands reverse in alternation. |
| Partners trade steps | Let the piano call and the brass answer, taking the conversational roles of soloist and chorus. Leave a breath between them. | Use a glance or change of weight to hand off the phrase. Keep drum contacts tied to the actual strokes. |
| Turn | Bring the horns forward for a compact mambo. Thin the piano and open up the conga tone. Try the lift at the same tempo and master volume. | Reserve the largest gesture for the turn. A switch to handbell would need a visible instrument change or a separate player. |
| Victory | Recall the opening idea in a shorter answer, land one ensemble accent and leave its decay clear before the applause. | Stop new strikes together. Let arms rebound and the pair hold the finish. |
| Stumble | Cut the band at the seated landing with a brief click-free ramp. Leave the reaction silent. | Let hands settle and eyes turn toward the pair while the dancers finish reacting. |

For this test, carry the two-bar clave phase through pickups and rests. Drive both the sound and the poses from the same beat positions. At a tempo change, check the contact just before the change and the first one after it. Scrub across the [stage’s landing cue](motion/stage.html.in) and listen for any late pluck or shaker tail. The victory ending and the stumble are separate alternatives.

## First listening comparison

Try an original two-bar piano montuno against plucked bass. Let the bass anticipate the next harmony and leave the following downbeat open. Keep the clave audible through the change. Alternate open and muted conga strokes, then leave a hole in the piano for a short horn reply. Compare the same passage with the horns muted. If the steps read more clearly in the quieter take, shorten the reply or move it to the turn.

Use the visible players as a timing check. Watch for palm contact on the drum attack, a bass pluck before the change and alternating shaker hands. Check the second phrase too, where a bongó answer can move. For the ending, try a clean release, hands settling and one audience response. Repeat the loop twice without applause to hear any seam. Compare on a phone speaker and headphones at matched volume. Listen for a disappearing bass attack, repeated identical drum hits, brittle upper notes and any crowd sound masking the finish.

## Reusable source shortlist

[The sample index](sound/sources.json) pins 13 isolated recording examples by publisher revision, source URL, original byte count and Git blob ID. They are leads for local use. The paths and licenses were checked against the publishers’ repositories. The index does not fetch files or establish listening approval.

| What to compare | Source and rights | Why try it |
|---|---|---|
| Upright, solo contrabass pizzicato, staccato trumpet and tenor trombone | [VSCO 2 Community Edition](https://versilian-studios.com/vsco-community/) by Versilian Studios / Sam Gossner, [CC0 1.0](https://github.com/sgossner/VSCO-2-CE/blob/52ceb8232052f43e60090dbdccc6eff7d0252ac2/LICENSE). [Upright by Simon Dalzell / Ivy Audio](https://github.com/sgossner/VSCO-2-CE/blob/52ceb8232052f43e60090dbdccc6eff7d0252ac2/Keys/Upright%20Piano/Info.txt). | Compare a real pluck to the classic low nylon note. Use the [piano key chart](https://github.com/sgossner/VSCO-2-CE/blob/52ceb8232052f43e60090dbdccc6eff7d0252ac2/Keys/Upright%20Piano/MappingChart.txt). File 020 maps to MIDI 61. Check the sounding octave of brass and bass by ear and tuner. |
| Alternate conga and bongó takes, open and muted cowbell, two güiro scrapes, Kawai grand | [Versilian Community Sample Library](https://github.com/sgossner/VCSL/tree/7f9e4b50cf48d03092cbcb8091c77bc67cd81409) by Versilian Studios LLC, [CC0 1.0](https://github.com/sgossner/VCSL/blob/7f9e4b50cf48d03092cbcb8091c77bc67cd81409/LICENSE). | Try two performances of a repeated stroke before adding another instrument. Compare a single bell accent with the güiro at the same point. Try the grand if the upright attack gets lost. |
| Victory applause | [Small Auditorium Crowd Applause and Cheering](https://freesound.org/people/ElevatorFan2020/sounds/859009/) by ElevatorFan2020, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). | The publisher’s stereo preview was auditioned. Around 0.14–3.94 s, claps and nonverbal cheers are audible without discernible music or identifiable words. A short fade can avoid the later room murmur. |

The CC0 dedications allow editing and redistribution of these recordings at no license cost. Keep the credits with any local edits. The [VSCO readme](https://github.com/sgossner/VSCO-2-CE/blob/52ceb8232052f43e60090dbdccc6eff7d0252ac2/Readme.txt) also asks people to avoid selling the raw samples directly. For any selected excerpt, record its trim, fades, pitch mapping and conversion separately from the upstream metadata. The unresolved question is how naturally the ensemble plays together at dance speed. A source check cannot answer that.

## Gap audit and listening decisions

**Salsa · Essai 1, 100 BPM · awaiting human review.** Use the [sound workflow](.agents/skills/ruleta-sound/SKILL.md) for the short comparison with Classic. The first bank added 16 mono 24 kHz PCM WAVs (392,384 bytes) and [one trimmed audience effect](sound/crowd.mp3) (38,924 bytes). [The inventory](sound/instruments.json) records original input hashes and local output sizes. These files support offline playback as checked in.

- **Repetition and register.** Single takes and sparse pitch coverage can sound mechanical. Compare alternate strokes or a closer recorded note before adding layers. For brass masking the dance, compare with Cuivres off.
- **Rebuild inputs.** [prepare.py](sound/prepare.py) expects the pinned VSCO recursive Git tree as `one-shots/tree.json`, the original WAVs by basename in `one-shots/` and `audience/859009.mp3`, all under Village 7’s ignored `.work/atelier/`. Verify input hashes before rebuilding with NumPy, SciPy and FFmpeg. A fresh checkout can package the existing bank without these inputs.
- **Listening evidence.** Phone balance, repeated listening and the emotional fit of each ending remain open. Until reviewed, offer Classic or silence as alternatives.

For each decision append a dated entry with reviewer, exact commit or file digest, cue and settings, device, reference compared, feedback or link, status (pending, revise, rejected or explicitly approved), scope of reuse and next check. Keep earlier decisions visible when reopening a cue.

### Listening record

First test SHA-256 `40609b704988955d393e57fed2152d5a377db683eba4854a8e6709fef044fddb`, 100 BPM, four players. User feedback in this review session requested earlier full-band brass, a warmer alternative to the clicking sound and more Spanish audience character. Device unspecified. **Revise.** The remainder was promising. No approval for reuse as a standard.

### Later listening decisions and gap handling

- The second sampled arrangement opens with brass, uses a lower soft woodblock and adds two real group calls. The user preferred the organic audience and requested a longer decay. The current response runs 6.6 seconds. The selected edits in [accents.json](sound/accents.json) use a CC0 VCSL woodblock and CC0 [G28-33 Audience Cheers and Applauds](https://freesound.org/people/craigsmith/sounds/438393/) from craigsmith and USC Cinema. They include “¡Bravo!” and “¡Olé!” with no claim of Colombian origin. These sit over the 3.8-second CC0 auditorium excerpt. Reproduce via [accents.py](sound/accents.py) with the verified inputs in the ignored audience and one-shots-alt folders.
- The expanded [sample bank](sound/instruments.json) has 20 WAVs (538,480 bytes) including held trumpet and trombone notes. The older local [three-way test](sound/choices.js) can be reproduced with `python3 -B tools/art-review/village-7/atelier/listen.py`. **Rejected as musical direction.** All three used the same short attacks and limited sample palette. The provisional Patio selection was withdrawn. Do not record it as an approval.
- [Celia Cruz article](https://sabrositadigital.mx/nota-sabrosa/la-vida-es-un-carnaval-autor-victor-daniel-celia-cruz/), [Frankie Ruiz article](https://sabrositadigital.mx/nota-sabrosa/historia-de-tu-con-el-de-los-iracundos-a-frankie-ruiz/) and [Fantasmas personnel](https://salsa.today/album/fantasmas) informed questions about tone, lead, ensemble and contrast. These sources are descriptions and credits. The three reference recordings were unavailable for listening. No song audio, score or transcription was imported. Use an authorized recording for direct listening comparisons. Review the phrase leading into a chorus and its release together.
- Original Orquesta WAV SHA-256 `677782bd3dc824dfea94021fe64847f9b10caa8481c7f00d9719f1921f29ff93`. User heard a major improvement and called this sufficient for this iteration. **Positive reference for orchestral tone.** The app still requires distinct instrument control. Group applause, the five-person version and the new loop are pending review. Device and real session checks remain open.
- For a new score request simultaneous separate tracks, a full reference mix, common sample zero and length, tempo map, section markers, rest poses, transitions and a loop pickup. Test isolated arrivals before commissioning more music. When given only a stereo recording, budget for separation artifacts. If a melodic line remains audible before its player enters, regroup the estimated tracks, replace the affected part with an independently recorded one or ask for a fresh multitrack performance. Avoid promising clean instrument isolation.

### 2027-01-02 · listening and movement review

The user liked the revised piano and brass sync in v6 and rejected the indistinct second entrance, thinning groove, hurried gestures and abrupt ending. The v7 review at `d3776f5` repeats the same percussion under the second entrance. The bassist plays a newly audible pitched line. Music fades into the held result and the room builds gradually. Listen around 9.6 s and 48 s in Orquesta-Sprint-7.mp4. The review used a decoded stereo source, a mono listening copy and a small-speaker filter. Actual handset playback and the user's acceptance are open. Follow the [sync protocol](SPRINT-AUDIO.md#sync-protocol-for-a-new-phrase) before making another arrangement.
