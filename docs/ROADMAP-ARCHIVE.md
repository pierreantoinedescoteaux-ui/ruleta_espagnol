# Práctica · 1.9 candidate

Built on Repaso. [Lesson rules](LESSONS.md) now cover all four locations. Practice starts immediately, with optional reference sheets and one practical goal per set. See [the handoff](project.md).

Next playtest priorities

1. Can a first-time learner order a drink and find the word list without help?
2. After learning present -ar, does a new regular verb feel like one new word? Check that *llegué* still gets a correction.
3. Test recognition and retries on a physical phone. Use the results to tune the hint threshold and progression before expanding the catalog.

# Repaso · 1.8 candidate

The review branch `feature/repaso` adds saved-word recovery, spaced review, spoken or typed recall and bilingual corrections. See [the shared handoff](project.md). The active 1.7 preview remains stable during testing.

After the playtest, prioritize observed blockers. For Repaso, check whether the learner can produce a word the next day after recognizing it in a quiz. Look for unhelpful French cues, valid Spanish variants and overly frequent reminders before expanding the catalog.

# Aventura · 1.7 candidate

The active playtest is on `feature/aventura`. [Shared decisions and verification](project.md) take precedence over the historical briefs below. The two independent routes, adaptive sprint, instrument recordings and conditional drills are available for testing.

## Next playtest

1. Try a lesson, a free irregular round and a plaza conversation. Compare which produces a phrase the learner can recall tomorrow.
2. Test automatic listening and musical balance on a phone. Keep the world and exercise tracks independently switchable. Source expressive Colombian cheers with explicit redistribution permission.
3. Use missed items and learner feedback to prioritize the next context. Review French translations and natural Colombian usage before importing more topics. Add new landmarks and stage variations after feedback on this version.

# Plaza · 1.6 candidate

Test the four locations before extending the world. See [context reuse and practice experiments](CONTEXT-SOURCES.md) and [shared notes](project.md).

# Café pilot · 1.5 candidate

Available on feature/cafe for testing. Try the guided café round, Mes mots, six café quiz directions and reverse word formation. See [handoff](project.md).

# Next · Cartagena café pilot

Start with vocabulary, reusable explanations and a short roulette round. See [the pilot and acceptance checks](NEXT.md), [reuse decisions](REUSE.md) and [French teaching examples](WORD-BUILDING.md). Entries below record earlier releases and ideas.

# Ruleta 1.4 · Lexique

Eight searchable themes with bilingual examples, optional five-question recognition quizzes, missed-answer retries and a phrase for conversation practice. See [Speak research](SPEAK.md). Next, evaluate which themes are useful after a conversation and whether the learner can recall new phrases without choices.

# Ruleta 1.3 · Grammar path

The primary route is now Carte. Six grammar units each have three five-question rounds and a mixed challenge. Open any node for a preview. Passing requires four correct answers. Travel dialogues and free roulette are optional practice. Next, user-test pacing, microphone reliability on Android, and a bold vintage graphic art direction.

# Ruleta 1.2 · Journey preview

Five illustrated stops now offer two four-turn lessons each and a five-turn mixed challenge. Passing the challenge with four self-rated successes opens the next stop early. Existing XP thresholds still work. Free roulette and error review remain available.

Next, check the pacing and value of the French tips with the learner. Remaining Phase 2 work includes targeted review between chapters, more verbs and the imperfect and conditional.

# Ruleta 1.1 · Guided travel practice

Shipped guided bilingual prompts with optional free recall, a matching translated reveal, review restricted to missed items, and a five-stop itinerary based on existing XP. Next, test learner comprehension and pacing before expanding each stop into a chapter. The route below is the original proposal.

# Roadmap

Small waves. Each phase is usable on its own. Stop after any phase if it's enough.

## Phase 1: Roulette core ✅ (v1.0, 2026-12-20)
- Spin verb + tense + subject (yo, tú, él, ella, usted, nosotros, ellos, ellas, ustedes; no vosotros).
- Tenses: presente, pretérito, ir a + infinitivo, futuro simple. 67 common verbs.
- Answer out loud or by typing (accent-tolerant). Hint button (meaning, -ar/-er/-ir family, regular or not, rule type).
- Reveal: answer, rule + plain explanation, template example sentence (questions for tú/usted), full conjugation table.
- 4 self-grades feeding spaced repetition; misses come back 3 spins later and on later days. "Mes erreurs" + review mode.
- XP, combo multiplier (x2 ¡Sabroso! · x3 ¡Qué chimba! · x4 ¡Candela! · x5 ¡Azúcar!), daily goal, streak, ranks.
- Salsa sounds (clave, conga, cowbell) made in code; phone voice with 3 speeds (lent / normal / natif), autoplay toggle.
- Settings, backup export/import, offline PWA on GitHub Pages.

## Phase 2: Journey across Colombia
- Small map: Bogotá → Medellín → Eje Cafetero → Cali → Cartagena. Each city = a chapter with mini-levels + a boss round.
- New verbs and tenses unlock along the way (imperfecto, condicional, more irregulars).
- "Skip test" to jump ahead if the learner already knows a chapter. Review rounds mixed into the climb.

## Phase 3: Lexique (reference)
- Scrollable, collapsible reference: every verb, every tense explained simply with examples ("What is the pretérito?").
- Everyday question forms: ¿Qué hiciste? ¿Cómo estuvo…? ¿Qué vas a hacer? ¿Cómo te sentiste?
- Tip bubbles: how Colombians say it; how to sound casual and smooth.

## Phase 4: Collection + speech check
- Spend XP on Colombian animal / character tokens (images per docs/IMAGES.md).
- Speech check with the Web Speech API (works in Chrome on Android): the app listens and checks the form.

## Phase 5: Beyond verbs
- French → Spanish word-ending patterns (e.g. -té → -dad), not word-by-word pairs. Source: a video the learner will share.
- Grouped lists (question words, prepositions) and scenes (restaurant, meeting people).
- Vocabulary + import of the learner's Anki deck (plain-text export). English/French interface toggle.
