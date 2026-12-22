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

The earlier world arrangement used a 3–2 son clave, syncopated bass and sampled guitar at 104 BPM. The [1.47.0 trial](#camino-de-montaña) uses three guitar recordings. Roulette and classic Sprint retain their own arrangements. Playback starts on request. Music and effects have separate gain paths. Hiding the app silences both. Verify balance on phone speakers and headphones before expanding the arrangement.

## Nylon-string guitar

Version 1.7 uses [FreePats Spanish classical guitar](https://freepats.zenvoid.org/Guitar/acoustic-guitar.html), [2019-06-18 SFZ + FLAC bank](https://freepats.zenvoid.org/Guitar/SpanishClassicalGuitar/SpanishClassicalGuitar-SFZ+FLAC-20190618.7z). Roberto recorded the guitar in 2008 for FreePats and released the bank under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), confirmed in the archive readme. The 11 local WAV files use the original SFZ MIDI key numbers 36, 40, 45, 48, 53, 60, 64, 67, 72, 76 and 79. They are peak-normalized, trimmed to at most 1.4 seconds with a short tail fade and converted to 24 kHz mono 16-bit PCM. The nearest string is transposed for in-between notes. Each phrase, celebration and chord is sequenced locally. The backing music is instrumental. Separate human voice cues are credited below.

## Musique adaptative

- **Accueil et Plaza** — *Camino de montaña* en 6/8. Le réglage **Musique · Monde** est désactivé par défaut. Au premier chargement, une préférence enregistrée attend si besoin un clic ou une touche.
- **Carte** — Le bouton de musique sur Accueil et **Musique · Monde** commandent aussi la carte et les anciennes rondes. La carte passe à *Calma* au même endroit dans la mélodie. Ouvrir une activité coupe cet accompagnement. Le retour reprend le morceau dans le même onglet. La position disparaît au rechargement.
- **Roulette** — Le réglage `sessionMusic` active un accompagnement plus discret à 90 BPM, sans mélodie principale. Les bonnes réponses ajoutent successivement les congas, la basse, les maracas et le bongó. La fin de la ronde et la victoire au défi ont deux conclusions distinctes.
- **Sprint** — Le groupe classique accélère de 96 à 112 BPM. Avec **Réglages → Audio → Guitare · Sprint**, les musiciens suivent le tempo de *Carrera*. Le score du premier essai détermine les instruments. La boucle continue pendant les corrections, le bilan et les reprises sans chrono. La pause conserve la position. Le bouton « Rythme » permet de couper cet accompagnement.
- **Priorité à la parole** — Le micro interrompt la synthèse. La synthèse baisse la musique du Sprint à 36 % et coupe les effets. Hors Sprint, elle coupe aussi la musique. La reconnaissance coupe les effets et les voix de récompense. Elle garde la musique déjà active à la moitié du gain choisi, y compris dans le Sprint. L’enregistrement local de prononciation coupe aussi la musique. Passer à un autre onglet arrête la lecture. Le volume musical `musicVolume` va de 0 à 100, avec 60 par défaut. Le réglage `sound` contrôle les effets et le rythme du sprint.

Lancer `node --test tests/audio.test.mjs` pour vérifier les transitions, les échantillons et les coupures avec une horloge simulée. Sur téléphone, vérifier aussi la clarté des exemples parlés, la reprise après une autorisation refusée et le silence immédiat en arrière-plan.

## Ritmo playtest

Sprint keeps one transport through answers. The band advances at 5, 11, 18 and 26 first-try successes. Slow or missed responses keep the current layers. Recognition halves the gain of an existing backing track. It cannot enable a disabled accompaniment. A spoken model lowers the Sprint backing to 36%. Local pronunciation recording still silences music. Keep the clock through Continue, score and study breaks. Pause and mute preserve the next beat. Replay and closing the session reset it.

Some mobile systems interrupt Web Audio during microphone changes. For an audible track in the foreground, the scheduler requests a resume once per interruption and can retry on a tap or mic transition. A missing permission or a system that denies simultaneous playback can still silence the music. Keep the band and transport intact. The recovery code never opens the microphone.

Phone check — start a short Sprint, compare the clave with the mic open and closed, then enable model answers. The answer should be clear and the clave should be audible throughout. Compare phone keyboard dictation with the app microphone. Continue at the score and check the beat carries across. Try Pause, Rythme off, volume zero, headphones and a return from another tab. Repeat with the quiet Roulette accompaniment enabled.

A voice search turned up [Bogotá street audio](https://freesound.org/people/proyectosonidosias/sounds/447168/) and [VamosPorEl](https://freesound.org/people/Envywolf/sounds/392806/). The first preview narrates directions with a quiet vamos at the end. The second is a chuckle. Neither is used. Seek short expressive recordings with creator permission and clear redistribution terms. Keep pronunciation separate from celebrations.

## Récompenses dans la pratique libre

- Dans une même fenêtre de pratique libre, les retours positifs font apparaître un danseur après cinq réussites, un duo après dix, puis un tour après quinze. Les duos et les tours alternent ensuite toutes les cinq réussites. Une erreur conserve le compte. « Continuer » le garde aussi. Fermer la pratique le remet à zéro. Le Sprint conserve ses propres musiciens et ses seuils.
- La feuille `assets/pair.webp` et l’animation du Sprint servent aussi aux petites célébrations. La préférence de réduction des mouvements conserve une pose fixe. Le message espagnol et sa traduction française restent visibles sans son.
- Chaque étape utilise une courte réponse musicale différente de la guitare, des congas et des claves. Les voix de leçon, le micro et la validation d’un niveau sont prioritaires. Les encouragements attendent la fin du modèle parlé. Passer au tour suivant annule le son en attente.
- À l’accueil et dans le Sprint, deux phrases de huit mesures alternent. La seconde déplace les accords de guitare et varie les frappes du bongó. Une nouvelle mélodie répond à la première à l’accueil. La clave reste stable. Les modes utilisent les mêmes fichiers locaux.

Vérifier avec `node --test tests/audio.test.mjs tests/rewards.test.mjs`, puis avec Course à pied → À trous. Réussir quinze exercices et continuer après le dixième. Essayer avec puis sans lecture automatique. Vérifier le mixage sur téléphone et au casque.


## Récompenses parlées · Puentes

Par défaut, le jeu garde la bulle et le son bref. Avec « Encouragements parlés », le jeu fait entendre un encouragement à la première et à la troisième réussite, puis toutes les cinq réussites dans la même fenêtre. La validation d’un niveau en pratique libre donne aussi droit à une voix. La bulle affiche le texte espagnol et sa petite traduction française. Les six [enregistrements de GCompris](VOICE-SOURCES.md) alternent entre *¡Genial!*, *¡Bien!*, *¡Bravo!*, *¡Perfecto!*, *¡Felicidades!* et *¡Maravilloso!*. Les expressions colombiennes intermédiaires gardent leurs sous-titres et leur accompagnement instrumental. La provenance régionale de la voix reste à confirmer.

La lecture du modèle passe en premier. La récompense peut attendre jusqu’à six secondes avant de laisser uniquement la bulle si la lecture dure encore. Une bonne réponse orale courte passe directement au mot suivant une fois la lecture terminée. Aux étapes vocales, le passage automatique attend aussi la fin du bref encouragement. Le bouton Continuer reste disponible. Une nouvelle action, une autre fenêtre ou la mise en arrière-plan annule la récompense en attente. Le micro et les effets désactivés coupent le son. Le réglage de musique reste séparé.

Pour vérifier sur téléphone, activer Réglages → Audio → Encouragements parlés et écouter chaque voix. Ouvrir Mémoire, répondre correctement au micro, puis attendre la fin de la lecture. Vérifier que la voix correspond à la bulle et se termine avant le retour du micro. Recommencer avec les effets coupés, puis avec le passage rapide et le bouton Continuer. Dans le Sprint, vérifier aussi la reprise du rythme après le modèle parlé.

## Camino de montaña

The listener identified sound 4 on the old comparison, the high transposed melody, as the part that sounded electronic. They liked the new original arrangement and its variations in tempo. Keep that middle take and use quieter and quicker performances for different scenes. See [R96 and R97](REVIEW.md#camino-de-montaña--1470-under-review).

All three performances combine sampled steel and nylon strings in a 32-bar 6/8 tune with contrasting groups of two and three. They share a pitch and a tempo curve. Softer attacks, rests and more fingerpicking give the map space. Short picked replies, bass accents and offbeat strums drive the timed take. The final chord leads into the first, with the room sound carried over the join. The listening versions have separate introductions and endings.

| Place in the trial | File in assets/sounds | Relative tempo | Loop length |
|---|---|---|---|
| Carte | calma.mp3 | 85.7% | 42.1115 s |
| Accueil and Plaza | camino.mp3 | 100% | 36.0895 s |
| Sprint with Guitare enabled | carrera.mp3 | 116.5% | 30.9781 s |

[The player](../js/camino.js) starts the next recording at the current fraction of the loop and fades between takes. A pause saves the position for that session. At 5, 11, 18 and 26 first-try successes the conga, bass, maracas and bongó join Carrera. The first beat is 74 ms into each loop. A fixed metronome would drift, so the added parts follow the tempo of each bar. Keep the tempo and root arrays aligned with the recorded arrangement when revising it. Sprint uses the existing band by default and if Carrera fails to decode.

The three compressed stereo recordings add about 1.9 MiB to the offline cache. The player keeps only the most recent decode for reuse. The master files and individual sample banks stay outside the app. The downloadable music pack has the score, sources, timings and 24-bit WAV loops. Check the sound on phone speakers alongside the spoken model.

The steel-string samples are from [FSS Steel-String Acoustic Guitar](https://freepats.zenvoid.org/Guitar/steel-acoustic-guitar.html#FSS), FlameStudios Seagull recordings via FreePats, 2020-05-21. The bank uses GPL v3 or later with the [composition exception](https://freepats.zenvoid.org/licenses.html#GPL_exception). The nylon source is listed above.
