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

## Musique adaptative

- **Accueil** — Le motif mélodique circule entre deux phrases de quatre mesures. La basse anticipe le prochain accord. Le réglage `worldMusic` est désactivé par défaut. Au premier chargement, une préférence enregistrée attend si besoin un clic ou une touche.
- **Roulette** — Le réglage `sessionMusic` active un accompagnement plus discret à 90 BPM, sans mélodie principale. Les bonnes réponses ajoutent successivement les congas, la basse, les maracas et le bongó. La fin de la ronde et la victoire au défi ont deux conclusions distinctes.
- **Sprint** — La même horloge Web Audio accélère de 96 à 138 BPM. Le score du premier essai détermine les instruments. Le son s’arrête pendant les corrections, la pause et les reprises sans chrono. Le bouton « Rythme » permet de couper cet accompagnement.
- **Priorité à la parole** — Le micro interrompt la synthèse. Le micro et la synthèse rendent l’accompagnement et les effets silencieux. Passer à un autre onglet arrête la lecture. Le volume musical `musicVolume` va de 0 à 100, avec 60 par défaut. Le réglage `sound` contrôle les effets et le rythme du sprint.

Lancer `node --test tests/audio.test.mjs` pour vérifier les transitions, les échantillons et les coupures avec une horloge simulée. Sur téléphone, vérifier aussi la clarté des exemples parlés, la reprise après une autorisation refusée et le silence immédiat en arrière-plan.
