# Spanish celebration audio review

**Rituales.** Six recordings ship, including ¡Felicidades! and ¡Maravilloso! from the same source. Tap each in Réglages → Audio → Encouragements. The two newer clips expand the selection without establishing a region.

**Palabras.** Four [solo recordings](#solo-reference-recordings) with Spanish praise ship as a starter set. The performer’s region is unconfirmed. Keep searching for distinctly Colombian voices. The Bogotá crowd reaction remains outside the app because the voices overlap. See the [sound library](SOUND.md) for timing and controls.

## Bogotá crowd candidate

[smith_carlos_antropo_fonia_futbol_parque.wav](https://freesound.org/people/artesmediales/sounds/385747/) by [artesmediales](https://freesound.org/people/artesmediales/) on Freesound, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The contributor describes a goal in an amateur football game at Parque Nacional in Bogotá. Location is documented. Individual speakers and their backgrounds are unknown.

I listened to the [full preview](https://cdn.freesound.org/previews/385/385747_5848334-hq.mp3). A burst at 16.03–16.89 s has useful group energy for a Sprint milestone. Other sections contain overlapping conversation and rough language. Use the short interval only for evaluation. Check the original recording, words, background, rights and in-game mix before any public use. Never hotlink a preview.

For the audition excerpt, the source and license above accompany this change note. The MP3 preview was trimmed to 0.86 s, faded in for 40 ms and out for 160 ms, and converted to mono 24 kHz PCM. Update that note if the final edit changes.

## Solo reference recordings

I listened to eight Spanish [GCompris reward recordings](https://invent.kde.org/education/gcompris-data/-/tree/b60244df94720d226638ddb9a13a4407d1ccc935/voices/es/misc). The four below are useful for comparing timing. They sound like clear classroom praise. The source does not establish Colombian provenance.

| Clip | Spoken text | French caption | Duration |
|---|---|---|---|
| [super.ogg](https://invent.kde.org/education/gcompris-data/-/raw/b60244df94720d226638ddb9a13a4407d1ccc935/voices/es/misc/super.ogg) | ¡Bravo! | Bravo ! | 0.87 s |
| [great.ogg](https://invent.kde.org/education/gcompris-data/-/raw/b60244df94720d226638ddb9a13a4407d1ccc935/voices/es/misc/great.ogg) | ¡Genial! | Génial ! | 0.85 s |
| [good.ogg](https://invent.kde.org/education/gcompris-data/-/raw/b60244df94720d226638ddb9a13a4407d1ccc935/voices/es/misc/good.ogg) | ¡Bien! | Bien ! | 0.78 s |
| [perfect.ogg](https://invent.kde.org/education/gcompris-data/-/raw/b60244df94720d226638ddb9a13a4407d1ccc935/voices/es/misc/perfect.ogg) | ¡Perfecto! | Parfait ! | 1.03 s |

**Source and notices.** The original Ogg files credit Eva Romero, 2015, GPL v3 or later in their embedded tags. The project's [voice catalog](https://invent.kde.org/education/gcompris-data/-/blob/b60244df94720d226638ddb9a13a4407d1ccc935/voices/LICENSE#L4364) lists Zohra Coudoin, 2001, GPL. Keep both notices with the audio. These credits do not establish the speaker’s identity. The six unmodified upstream originals, [credits and change notice](../assets/sounds/cheers/CREDITS.txt), [GPL](../assets/sounds/cheers/COPYING.txt) and corresponding PCM copies are distributed together in `assets/sounds/cheers/`. Preserve this set in offline builds and redistributions. The copy for mobile playback uses a widely supported codec. Reproduce each with `ffmpeg -i great.ogg -ar 24000 -ac 1 -map_metadata -1 -c:a pcm_s16le great.wav` and substitute the corresponding name.

## Additional solo auditions

Rechecked the other four Spanish GCompris praise files by ear against the [same revision and credits](https://invent.kde.org/education/gcompris-data/-/blob/b60244df94720d226638ddb9a13a4407d1ccc935/voices/LICENSE#L4364). Each has the same embedded 2015 GPL v3+ notice and 2001 catalog credit as the starter set. Preserve both credits, originals and conversion notes for any files used. None establishes Colombian provenance.

- [congratulation.ogg](https://invent.kde.org/education/gcompris-data/-/raw/b60244df94720d226638ddb9a13a4407d1ccc935/voices/es/misc/congratulation.ogg) · **¡Felicidades!** / Félicitations ! · 1.30 s. Brightest delivery, first choice for completing a round.
- [awesome.ogg](https://invent.kde.org/education/gcompris-data/-/raw/b60244df94720d226638ddb9a13a4407d1ccc935/voices/es/misc/awesome.ogg) · **¡Maravilloso!** / Merveilleux ! · 1.32 s. Warm alternative. [fantastic.ogg](https://invent.kde.org/education/gcompris-data/-/raw/b60244df94720d226638ddb9a13a4407d1ccc935/voices/es/misc/fantastic.ogg) · **¡Fantástico!** / Fantastique ! · 1.57 s. Reserve for longer pauses. Hold captions through playback. Skip *waytogo.ogg* pending confirmation of the exact wording.

## Rejected matches

- Auditioned four additional Freesound previews. [vamos.wav](https://freesound.org/people/proyectosonidosias/sounds/447168/) ends with a quiet *vamos* after directions. [VamosPorEl.wav](https://freesound.org/people/Envywolf/sounds/392806/) is a chuckle. [sebastian colombiano.MP3](https://freesound.org/people/milton./sounds/136990/) contains a personal holiday message with background noise. [colombian_barcelona.wav](https://freesound.org/people/digarna/sounds/190873/) says a city name.
- In the Spanish Tatoeba audio export checked for this pass, the 11 clips explicitly marked CC BY 4.0 were unrelated sentences. Empty license fields provide no basis for redistribution.

- [Vamos.wav by eZZin](https://freesound.org/people/eZZin/sounds/585662/) is CC0. The contributor describes Swedish speakers. The brief delivery is flat.
- [Feedback positivo by o_ultimo](https://freesound.org/people/o_ultimo/sounds/277410/) has the right energy and a CC BY 4.0 license. The spoken language is Brazilian Portuguese.
- The [Tatoeba Spanish audio index](https://downloads.tatoeba.org/exports/per_language/spa/spa_sentences_with_audio.tsv.bz2) lists [¡Vamos! ¡Tú puedes!](https://tatoeba.org/en/audio/download/943082), [¡Bravo!](https://tatoeba.org/en/audio/download/503252) and [¡Lo lograste!](https://tatoeba.org/en/audio/download/68082) by arh under CC BY-NC-ND 3.0. The delivery is instructional and the restrictions are a poor fit for an editable reward pack.

## Next recording pass

Prioritize short, consented solo takes of **¡Eso!** (Voilà !), **¡Vamos!** (Allez !) and **¡Así se hace!** (C’est comme ça qu’on fait !). Ask for one relaxed and one energetic take, then a small group call for a milestone. Reserve **¡Suave!** (Tout doux !) for easing the pace. Verify the phrasing and local use with each performer. Keep their chosen credit, editing and distribution permissions, transcript, French meaning and intensity with the original file. A phrase and its matching pop-up should fire together. Delay or skip the cheer when pronunciation or microphone capture would overlap. Keep the caption when muted.
