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

The original eight-bar arrangement in js/audio.js uses a 3–2 son clave, syncopated bass and sampled guitar at 104 BPM. Playback starts on request. Music and effects have separate gain paths. Hiding the app silences both. Verify balance on phone speakers and headphones before expanding the arrangement.

## Nylon-string guitar

Version 1.7 uses [FreePats Spanish classical guitar](https://freepats.zenvoid.org/Guitar/acoustic-guitar.html), [2019-06-18 SFZ + FLAC bank](https://freepats.zenvoid.org/Guitar/SpanishClassicalGuitar/SpanishClassicalGuitar-SFZ+FLAC-20190618.7z). Roberto recorded the guitar in 2008 for FreePats and released the bank under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), confirmed in the archive readme. The 11 local WAV files use the original SFZ MIDI key numbers 36, 40, 45, 48, 53, 60, 64, 67, 72, 76 and 79. They are peak-normalized, trimmed to at most 1.4 seconds with a short tail fade and converted to 24 kHz mono 16-bit PCM. The nearest string is transposed for in-between notes. Each phrase, celebration and chord is sequenced locally. No vocals or commercial music recordings are bundled.

## Musique adaptative

- **Accueil** — Le motif mélodique circule entre deux phrases de quatre mesures. La basse anticipe le prochain accord. Le réglage `worldMusic` est désactivé par défaut. Au premier chargement, une préférence enregistrée attend si besoin un clic ou une touche.
- **Roulette** — Le réglage `sessionMusic` active un accompagnement plus discret à 90 BPM, sans mélodie principale. Les bonnes réponses ajoutent successivement les congas, la basse, les maracas et le bongó. La fin de la ronde et la victoire au défi ont deux conclusions distinctes.
- **Sprint** — La même horloge Web Audio accélère de 96 à 138 BPM. Le score du premier essai détermine les instruments. Le son s’arrête pendant les corrections, la pause et les reprises sans chrono. Le bouton « Rythme » permet de couper cet accompagnement.
- **Priorité à la parole** — Le micro interrompt la synthèse. Le micro et la synthèse rendent l’accompagnement et les effets silencieux. Passer à un autre onglet arrête la lecture. Le volume musical `musicVolume` va de 0 à 100, avec 60 par défaut. Le réglage `sound` contrôle les effets et le rythme du sprint.

Lancer `node --test tests/audio.test.mjs` pour vérifier les transitions, les échantillons et les coupures avec une horloge simulée. Sur téléphone, vérifier aussi la clarté des exemples parlés, la reprise après une autorisation refusée et le silence immédiat en arrière-plan.

## Ritmo playtest

Sprint keeps one transport through answers. The band advances at 5, 11, 18 and 26 first-try successes. Slow or missed responses keep the current layers. Microphone input ducks the mix. Test this on a real phone before changing the balance.

A voice search turned up [Bogotá street audio](https://freesound.org/people/proyectosonidosias/sounds/447168/) and [VamosPorEl](https://freesound.org/people/Envywolf/sounds/392806/). The first preview narrates directions with a quiet vamos at the end. The second is a chuckle. Neither is used. Seek short expressive recordings with creator permission and clear redistribution terms. Keep pronunciation separate from celebrations.
