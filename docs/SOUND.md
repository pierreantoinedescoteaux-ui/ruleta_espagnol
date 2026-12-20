# Plaza music and sound effects

[FreePats World percussion](https://freepats.zenvoid.org/Percussion/world-and-rare-percussion.html#WorldPercussion), [Hydrogen archive dated 2020-09-05](https://github.com/freepats/world-percussion/releases/download/2020-09-05/WorldPercussion-20200905.h2drumkit), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The FreePats team credits Xavimart (Javier), Gonzalo and Roberto for recording the collection and Versilian Studios LLC for the clave and conga recordings from the Versilian Community Sample Library.

| Original recording | Local file under assets/sounds |
|---|---|
| Claves_02.flac | clave.wav |
| LowConga_v3_01_02.flac | conga.wav |
| BongoHigh_1_07.flac | bongo.wav |
| Maracas_01_03.wav | maracas.wav |
| MutedConga_v1_02_02.flac | muted.wav |

FFmpeg converted each selected recording to 24 kHz mono. The samples were peak-normalized, trimmed, faded over the last 420 frames and stored as 16-bit PCM WAV.

The original eight-bar arrangement in js/audio.js uses a 3–2 son clave, syncopated bass and synthesized plucked notes at 104 BPM. Playback starts on request. Music and effects have separate gain paths. Hiding the app silences both. Verify balance on phone speakers and headphones before expanding the arrangement.
