# Ruleta · A five-minute Spanish lesson in a living Colombian plaza

**Historical pilot brief.** See [the current handoff](project.md) and [roadmap](ROADMAP.md) for the implemented version.

See the current [learning north star](LEARNING-DESIGN.md#north-star). The original pilot envisioned a playful, slightly surreal 3D game that teaches practical Spanish. Judge it by the new things the learner can say tomorrow. The first investment is vocabulary in context. The game gives practice a place, a rhythm and a visible payoff.

The published baseline is v1.4 at f587d34. A separate local prototype includes an additional 92 cards and experimental art, map and sound. Those files are absent from the published baseline. Treat the art and exact palette as pending creative review. [Research, measurements and reuse terms](REUSE.md).

## What to build first

**One playable place, Cartagena.** A flower-covered street leads into a plaza beside a small café, a mango tree and a sliver of sea. A bright awning ripples, a tiny dancer marks time, and a bird lands when a word comes back to you. Tap the café or the always-visible **Continuer** button. No walking tutorial, resource management or hunt for the next exercise.

The lesson opens instantly even if the 3D scene hasn't loaded. French is the teaching language. The learner hears and produces Latin American Spanish, with Colombian usage labelled. Use Speak for longer conversations. Ruleta prepares a useful pattern and checks whether the learner can vary it independently.

### A first session to playtest

| Time | Learner experience | Evidence to keep |
|---|---|---|
| 0:00–0:30 | Try one familiar form and one saved or due word. Allow “Je connais déjà” to move quickly to a harder prompt. | Skipping is a preference, not proof of recall. |
| 0:30–1:15 | At the café, hear and tap **un tinto** (un café noir en Colombie), **la leche** (le lait), **la cuenta** (l’addition). Introduce **con / sin** together. Show the meaning before testing. | Track first exposure and useful-word saves. Start with three new nouns, adjustable after playtesting. |
| 1:15–2:00 | Compare **tomar → tomo, tomas, toma**. Explain the ending in one line. Keep the full table one tap away. Select what the barista offered, then retrieve one item without choices. | Separate recognition from recall. |
| 2:00–4:00 | Run five roulette prompts with familiar objects. Start with “Je prends un café noir” → “___ un tinto.” Switch the person, object or question one at a time. “¿Qué tomas?” → “¿Qué toma usted?” Offer a vocabulary hint separately from a conjugation hint. | A missing noun shouldn't cause a verb lapse. A verb hint counts as assisted practice. Typing, speech transcript and self-check keep distinct evidence. |
| 4:00–5:00 | A new situation tests transfer. Ask a friend what they drink without milk. Accept “¿Qué tomas sin leche?” and natural variants for the target. Finish with a line to try in Speak and an optional next round. | In open speech, show a model and let the learner compare. Only automatically judge bounded targets. Recheck a changed prompt the next day. |

Times and counts are design hypotheses. In a later session, reuse the scene to compare **¿Qué tomaste ayer?**, **¿Qué tomas normalmente?** and **¿Qué vas a tomar mañana?**. Introduce these time shifts early for a rusty speaker through an optional short check. Keep the initial five regular-present prompts within the intended pattern. Let the learner choose a practical past or future preview without grinding through all present-tense units.

### How a large library stays manageable

- **One next action.** Show the current goal, progress and one optional saved-word shortcut. The full catalogue lives in Lexique. Search and previews stay accessible regardless of level.
- **Small active pool.** Rank candidates by an upcoming situation, saved interest, usefulness across situations, review need and fluency level. Use frequency as a tie-breaker. Begin with café, directions, paying, asking for clarification, making plans and talking about last night. Reuse familiar nouns while teaching new grammar and familiar grammar while teaching new nouns.
- **Adaptive pacing.** Give a quick route past known material using unseen prompts. During a difficult session, reduce new items and reveal supports. After two misses on one pattern, return to a worked example and try a different object. Never remove already earned progress. If many reviews are due, offer a short batch with the rest optional.
- **Learning versus game state.** Keep the current 4/5 game threshold for now. Show successful rounds separately from independent recall on different days. Multiple choice, a same-session retry or a perfect dance cannot mark a word mastered. Preserve honest self-rating as a fallback. Treat uncertain speech recognition as a reason to retry, never proof of a language error.
- **Useful to me.** Star a word, phrase or rule from any reveal. Mes mots filters by use case, type, saved and due. The same saved sense can be practised as listening, recognition or production. Saving adds no automatic debt. An optional “Acquis” mark is a learner note. Keep grammar rules in their own section initially.
- **Practical rules.** Contrast *llegar → la llegada* with *alojar → el alojamiento*. Ask for a noun with a precise meaning, e.g. “Avec grabar, forme le nom de l’appareil” versus “le résultat”. Show *grabadora* and *grabación* in context. Explain suffixes as clues with exceptions. Teach a French bridge, then vary the word. Include a counterexample, e.g. information → información, question → pregunta in everyday conversation.

### One explanation per concept

At first use, open a short French sheet. Reopen the very same sheet from the correction or **Lexique → Règles et astuces**. Give it a stable rule ID, a purpose, a pattern with the changing part highlighted, a translated example, a limit or common mistake and **Pratiquer**. Search by the rule, its endings or a linked example. Saving a rule and saving a word are independent. Track practice by rule and direction. Offer a fresh example before counting independent recall.

- **Build a sentence.** For *ir a + infinitif*, show *Je vais manger → Voy a comer*. Change one thing at a time, first *vas a comer*, then *vas a bailar*. Only *ir* agrees with the subject. Keep *a*. Reuse the full conjugation table. Later compare *tener que + infinitif*, *acabar de + infinitif* and *poder + infinitif* in their own sheets.
- **Build a word.** Teach one useful family, then select a few reviewed examples by sense. Reverse the same link to ask for a verb from a noun. Include the target meaning, the article and a short context. Never grade a guessed ending as a general law. See [French examples](WORD-BUILDING.md).
- **Use French as a clue.** Start with *-tion → -ción*, *-ité → -idad* and *-eux / -euse → -oso / -osa*. Label each as a tendency. Ask the learner to predict, check the meaning in a sentence and reuse a different word later. Keep rare matches outside the active pool.
- **Browse by purpose.** Reuse existing topic memberships as initial tags. A sense can belong to several situations, speech functions and grammar patterns. For example *¿Podrías…?* fits both polite requests and conditional forms. Keep *would*, *could* and *should* as search cues with context. Filter by relationship, region or register only when supplied. Later, feed a filtered set to the existing quiz when it has enough unambiguous choices. Defer affectionate nicknames until a reliable source maps the intended sense.

## Art brief and economy

The first three references set the palette. The fourth sets the physical feel and camera. The fifth sets the map's sense of depth. The later learning app examples inform hierarchy, compact tiles and filters.

- **World.** Soft, chunky, low-poly miniature with an elevated three-quarter orthographic camera, softly baked shadows and exaggerated silhouettes. Street colors include cobalt doors, mango façades, turquoise awnings, coral, fuchsia flowers and warm plaster. Deep indigo holds the shadows. Green belongs to vegetation. No single green brand field. Keep saturated accents in clusters around a calm focal point.
- **A little surreal.** Suspended umbrellas sway like a school of fish. Oversized flowers open in time. Use a single whimsical event at a time. Water and trees move slowly. Stop decorative motion when a question requires attention.
- **World map.** Use the existing Colombia outline as a geographic base. Extrude it into a small relief map with Caribbean and Pacific edges, the Andes, dense forest and river ribbons. Keep the country's land connections legible. Use original icons, clear city labels and a scrollable chapter list. An avatar shows the current stop. Locked stops preview verbs, vocabulary and rules. Provide a list alternative. Leticia can use real parrot ambience and a river dock, Salento wax palms and mist, Medellín hillside terraces and a cable car, Cali a dance plaza and Bogotá mountain light. Verify each local detail before producing city art.
- **Inside.** Keep high-contrast cream practice panels with one scene edge or a city token. Lexique gets distinct shapes for words, rules and situations, plus text labels and filters. Keep keyboard, tap, screen-reader and reduced-motion support. Don't force a 3D camera into search, tables or typing.
- **Reuse.** One façade with replaceable doors, balconies, awnings and paint, one prop set, one tree family and one shared adult skeleton with two character instances. Keep separate meshes or material slots for future clothing. Test existing CC0 meshes against silhouette and rig requirements first. Reserve original authoring for the regional details and dance. No costume economy, free-roaming camera or generated full-screen paintings.
- **First creative checkpoint.** Before producing finished assets, compare a single phone-sized composition and its reduced-motion state against the supplied references. Use the same untextured layout for an alternate lighting or palette pass if needed. Confirm proportions, saturation, daylight, readability and amount of motion. Exact hex values await access to the original pixels. Never present estimated colors as sampled values.

## Music, dance and learning

Treat a unit as three lessons and a final dance challenge. Learning determines the unlocks. Music remembers the journey. A tap starts audio. Give music, effects and Spanish speech independent controls. All tasks work in silence.

| Event | Sound | Visible payoff |
|---|---|---|
| Enter the plaza | Optional local ambience and a short exploration melody | One idle character, slow foliage and water |
| Correct answer | Brief beat-aligned instrument response, after speech or in a quiet gap | Short recognisable weight transfer or step. Respond immediately and never block the next tap. |
| Personal streak milestone | One short solo call in a gap between prompts | A Spanish exclamation with a smaller French line |
| Pass lesson 1 | Clave and conga motif in the plaza | A percussionist joins |
| Pass lesson 2 | Add a syncopated bass part | A dance partner arrives |
| Pass lesson 3 | Add a short piano montuno | Plaza lights and dancers prepare for the challenge |
| Unit challenge | Five changed prompts, one phrase of choreography for each success. Resolve in a short arranged musical ending on a pass. | Partner turn and a city souvenir. Below threshold, keep earned layers, show the missed pattern and offer a targeted retry. |

**One musical theme.** Let a short, curious travel melody follow the learner from the map into the plaza. Leave space for the region's ambience and musicians. Bring that melody back in the dance arrangement at the end of the unit. Try a Colombian Caribbean percussion color in Cartagena and make Cali the salsa focal point. Use distinct guest nights for Dominican bachata and merengue, with their own steps and arrangements. Start with one salsa arrangement and test it on phone speakers.

**Spoken rewards.** Most successes get a step and a musical reply. Rotate expressive, recorded solo calls on streaks, a longer compliment after lessons and a group response at the unit finale. Pair each take with exact Spanish text and a small, upright French gloss. Examples include *¡Eso!* (Voilà !), *¡Vamos!* (Allez !), *¡Qué nota!* (Trop bien !), *¡Uy!* (Oh !) and *¡Lo lograste!* (Tu as réussi !). Save *¡Salud!* for a toast and *¡Suave!* for a playful “Doucement !” in dance practice. Teach *peligroso* (dangereux) in context. Avoid using it as generic praise.

Choose from a few safe positions, colors, scales and slight rotations. Vary the speaker and line, skip immediate repeats and never cover feedback or buttons. Keep one visible message, with a fixed position for reduced motion. Cancel queued calls on navigation or microphone use. Let the learner mute cheers separately. Until a cleared human take is available, pair the bilingual text with a short instrumental response. Reserve synthesized speech for lesson content.

**Salsa first.** Use a two-bar 3–2 son clave as the rhythmic reference. A 120 BPM prototype phrase lasts four seconds in 4/4. Schedule all stems from the same Web Audio clock. Change the arrangement on musical boundaries, show the response instantly, and synchronise dance clips by musical phase. Don't stack the old fanfare, applause, voice and a new groove. Duck music under speech and pause it for the mic. Stop when the app is hidden. Reward verified answers on reveal and self-assessed ones on grade, once each. No lost instruments or angry sound on a miss.

**Bachata later.** A separate, optional Dominican dance night in the Colombian world, with its own guitar, bass, bongó and güira parts, side steps and fourth-beat tap. Don't simply change the speed of the salsa clip. Verify the genre and partner timing with a knowledgeable listener or dancer. Test foot contact, turns and hand alignment at game speed. No claim that the current sprite experiment is reusable 3D choreography.

## Architecture and sequencing

1. **Vocabulary pass.** Start from the published code and review the local learning changes separately. The prototype's vocabulary commit also needs its service worker manifest updated independently of the visual experiment. Keep hand-reviewed French content. Give each sense a stable ID, part of speech, noun article, region, examples, tags, prerequisite patterns, source and rights. Track form, concept, rule and saved-item records separately. Existing verb keys, XP, streak, progress, export and restore must survive. Never read a generic vocabulary key as a verb in the existing session picker.
2. **A single data experiment.** Use an offline Python preparation step to filter public data against a small café whitelist, deduplicate, join examples, check licenses and produce a compact reviewed static pack. Keep the browser app build-free. Only feed ambiguous shortlists to a model. Keep imported content separate from code and reference materials. New imported strings must render as plain text. Test backup round trips, missing downloads, accents, alternative answers and stale cached versions.
3. **Creative checkpoint, then one plaza.** After approval, test the smallest viable scene with a locally pinned Three.js module and glTF assets on the target Pixel. Load it after the core learning UI. Cache city assets on demand instead of adding every city to the current all-or-nothing service-worker installation. Keep an offline, lightweight home with identical lesson controls. Aim for a first optional scene under 3 MB transferred and a stable 30 fps on device. Measure before scaling. Fall back to fewer visible objects, simpler lighting or a fixed viewpoint if needed.
4. **Separation of concerns.** Lessons emit answer, round and unit outcomes. World, sound and progress consume them. Country → region → city describes locations. Course → unit → skill describes learning. Refer to them by stable IDs through a mapping. Today 24 rounds and several six-city assumptions are hard-coded. Migrate existing numeric progress through a documented lookup before reordering. A second country should reuse the same skills and saves. Avoid a backend switch.
5. **Decision to expand.** Try the café session on three separate days. Can the learner retrieve a word without options, form a new question with a changed subject, and remember a form after a delay? Can they find a saved item in two taps from Lexique? Does the music encourage a voluntary extra round without masking Spanish? Collect these observations locally. If the tests fail, adjust content and pacing before adding cities.

**Optional later experiments.** Retain the existing opt-in es-CO transcription and its privacy notice, keyboard and manual fallbacks. Test real speech on a Pixel before considering a replacement. A timed sprint could reuse familiar items in an optional review round if a low-cost implementation becomes available. Offer untimed play, pause in the background and never use timeouts as mistakes. Leave first exposure, speech and progression gates untimed.

**Deferred** — full South America, avatar editor, multiplayer, AI tutor, real-time pronunciation scoring, large automated imports and more than one fully produced 3D city. No new dependency or asset purchase has been approved.
