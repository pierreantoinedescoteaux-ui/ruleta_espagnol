# Ritmo · from practice to conversation

## Current private trial · 1.41.2

The [review log](REVIEW.md) is the status record. The [worked example](CONNECTIONS.md) explains how three levels differ, how replay preserves decisions and how one template draws relevant nouns in two settings. One compact screen opens the topic, shows exposure and mastery, and gives access to the level book and related practice. The shared player stores a per-topic bookmark. Named dialogues and automatic handoffs can resume the same turn after a verb detour. Both use saved choices without retaining transcripts.

Run `node scripts/scenario-demo.mjs run 387` for three runs of each goal. Compare `coffee`, `feel` or `theme-18`. Run `node scripts/audit-replay.mjs` for two separate samples, or add `--queue` for the card-by-card routing output. See [metadata](METADATA.md) for the source match, category and slot checks. The audit checks lookup presence and generated structure, not semantic correctness.

A pass carries the word batch through choices and recall. Compatible goals lead into an exchange. Unused meanings can return in another exchange or a sentence. Pace adapts to unaided answers and retries. Finishing a dialogue pauses on the recommended next step. Scenario practice and vocabulary scores stay separate. Mastering the scenarios returns the learner to words at the appropriate tier. Repeated misses can suggest an easier exchange without taking away an award. See [checks and boundaries](FEATURES.md) for unresolved work.

## Evidence from Vuelta and scope

The first phone test ended at a running invitation when the goal was to meet again in an ordinary social situation. The learner liked the compact bilingual preparation. The installed test build remains 1.39. This is a coordinated upgrade on a separate branch. A request or a design proposal below is only complete once verified.

## Work in dependency order

1. **Fair grading and lookup.** Check noun recall in both directions with or without a valid article. A missing accent or wrong supporting article can pass in amber with the corrected form. Do not silently accept a different person, negation, time or direction. Compare *a la orilla del río* for a location and *por la orilla del río* for movement. Protect a correctly produced verb from a noun mistake, correct the rest and revisit the missed word. Investigate missing French lookup for *disfruta*, including conjugated forms and dialogue coverage. The dictionary contains senses, not every surface or phrase.
2. **Shared evidence.** Introduce a new term away from the quiz, hide the model before French → Spanish choice and count first exposure separately. Track identifiable words and phrases across sentences, reuse the same sense for *cerca de* with different landmarks, and show progress in Mes mots. Keep mistakes local, avoid awarding all words on a choice or echo. Preserve existing history and backups. Track family by tense for regular verbs and individual irregular patterns by tense. Give a repeated easy item diminishing influence.
3. **Verbs.** One board, three families × five tenses plus irregular verbs. Select one or mix patterns. Explain the rule before unfamiliar practice, compare endings across families, offer the table and a short natural example. Address bare subject + form prompts where reviewed context is available. Prefer weaker forms, provide access to relevant verbs by topic, and bridge to brief practice from a conversation. Maintain manual access. Do not count a recommendation or a skipped task as mastery.
4. **Practice flow.** Mirror the compact Émotions controls across the topic and location entry points. Diagnose Courir ensemble versus Course à pied. A tense filter on Phrases must retain sentence prompts. Separate a topic’s verb inventory from its sentence filters. Support multiple tenses, families and regularity where selecting a practice pool. Include a clear way to continue words, progress to recall, produce phrases, talk or finish. Keep the independent modes available. Test faster novelty after sustained success above 80%, a retry before slowing below 60%, visible acknowledgment and recovery, and suggestions after exhausting the pool. Avoid targeting failure or speeding up the mic.
5. **One dialogue pilot before expansion.** Make Se revoir discoverable without choosing running. Choose level and conversation length independently. Generate details at run time, persist rotation across interrupted attempts, vary the next exchange, carry commitments forward and add objections, counteroffers and closure at higher levels. Check the same path repeatedly. Keep open attempts available outside strict template scoring. Check partner playback, safe auto-continue, manual controls and settings across old conversations. Reuse the existing engine and move more story surfaces into the shared controls only after testing. Add scenario proficiency when the pilot has evidence of independent production.
6. **Later.** Reuse the Colombia art for a real curriculum once the core works. Keep current navigation reversible. Scale scenario authoring after the pilot with reusable intent sequences, compatible typed slots, reviewed bilingual realizations, verb requirements and checks for contradictory dates, speakers and locations. Avoid adding a separate engine per subject.

## Acceptance checks

Test a new profile and a returning Vuelta profile. Ask for five past-tense answers across different verbs, leave and resume. Check a spoken answer with a missing accent and an unrelated noun error. Produce two sentences with a shared landmark expression. Compare the individual word evidence in Mes mots. Confirm an unfamiliar word disappears before the answer options. Find Se revoir through Parler and search, try the same setup three times, leave midway, resume practice and compare the longest level with the shortest one. Try help and an alternative response. Verify the mic never scores the partner. A real Android check is still needed for audio focus, recognition and perceived difficulty.

## Earlier checkpoint · 1.40.0

The first four replies arrived and are recorded in [learner decisions](LEARNER.md). The learner authorized verb work in the second batch. Changes in the candidate are reversible trials. Keep the public Vuelta install unchanged.

- Verbes includes the 15 regular cells and individual irregular targets, comparison tables, mixed weak-first drills and a route back to the topic. Test the skill weighting and what counts toward each cell. The 1.40 candidate scores independent answers and distinct recall days. It does not infer mastery from a choice.
- The player separates the Spanish model from the choices. It distinguishes assisted use, partial contextual evidence and recall. Mes mots displays estimates. Errors in supporting words and missing accents have a separate passing correction where safe. Only identifiable reviewed senses are tracked. The dictionary does not cover every inflection. Cross-topic and backup tests include *cerca del puente*, *cerca de la puerta* and *disfruta*.
- Courir ensemble routes into Course à pied. Practice for the four venues shares the player. The dedicated vocabulary lists and older activities still exist. Compatible verb families and tenses can be combined. Pace changes can be undone. The progression and amount of extra material are provisional.
- [Se revoir](SCENARIO-PILOT.md) runs live in Parler, with lengths 3, 5 and 8. The running variant tests reuse. Only scheduling has been demonstrated. Open-ended grading, unrelated decision structures and general scenario scoring need more work. Mobile Chromium verified simulated playback and input. Test real phone audio and dictation separately.

## Private trial

- The wall suggests three practices. Rings use one segment per supported tense. One or two exceptional persons in one tense stay with their family. More widespread irregulars have a card. Transfer regular endings across verbs and target the weak pronoun. Timed review on another day matters for retention. Compare *probé* with *pruebo*.
- A single missing skill can use a table and three prompts in place. Several missing skills get direct lessons. Preparation samples two possible routes through the same scene. Additional branch-specific forms may still need help. Opening an entire unit may regenerate the exchange on return. Related books are available to browse, including body parts from running and the gym.
- In Mots the player carries the current batch to recall, then seeks a conversation that uses a target. It can use one or two anchors. A scan of single-card starts at level 1 found 82 of 383 card positions can lead directly to dialogue in 13 of 31 topics. The other 301 use full sentences. This counts topic entries, including overlap, and does not measure the proportion of mixed rounds ending in dialogue. Test every position across all three levels in tests/round-chain.test.mjs. Do not claim a whole batch was produced in conversation.
- Pace uses five answers. Above 80% increase novelty when possible. Below 60% retry before slowing with undo. Keep the current level for the pass and stop at the end of dialogue. A later pass can move up. Confirm timing and motivation on a phone.

## Verb decisions

1. Show three next practices marked Apprendre or Réviser above the wall. Each regular family and each extensively irregular verb has one ring with a segment per supported tense. Later consider growing trophies. Keep unseen irregulars dimmed, grouped and available. Open a ring for tense scores, then a tense for color-coded pronouns, a collapsible table and focused practice. Learn new tenses, review weak people, or mix regular families. Show the table before a new or weak tense. Mastery requires consistent success on every applicable person. Allow unseen regular examples. Start Roulette with Spanish infinitives. Record exposure in Mes mots immediately. Move to French cues progressively when both the verb and conjugation have been practiced. Only independent French → Spanish success earns lexical recall as well as conjugation credit.
2. Keep isolated exceptions in a family with their own progress and an exact practice link. A broad exception pattern merits a separate card. Preserve comparable effort where possible and use separate credit for transferable regular forms. Proposed cutoff for testing is one or two exceptional persons in a single tense versus more persons or multiple affected tenses. Tener has several affected tenses.

## Topic and round decisions

3. Show a meaning on the spot when a new infinitive uses a familiar family, tense and person. For example, *probé* uses regular -AR past endings even though *pruebo* needs practice. Display skill scores by the relevant verbs. For a single missing pattern, offer its unit or a short local table and practice before resuming. For several, group them by actual missing skills and suggest direct lessons with a way back. Consider carrying these priorities into the wall. Link related categories from the subject, for example body parts from both running and the gym. Only some members will belong in the core.
4. A pass should keep the same words from choices to recall to conversation with room for a little review. Automatically advance after a short 3–5 second opportunity to stay, learn other words or finish. Above 80% accelerate novelty with a small multiplier. Below 60% allow a retry, then slow automatically on another miss with a short undo. Consider editable thresholds later. Avoid asking for confirmation on every step. Always pause at the conversation end with a compact choice of more conversation, new vocabulary, another unit or finish.
5. Do not loop over exhausted words. Advance the mode when the current pool runs out. A level can take many passes. Restart with a new batch at choices. As the learner covers a level, take the next level from words through dialogue including the corresponding complexity and a fresh check of the verbs required. Completion of one easy round alone does not prove mastery. Balance new material and spaced recall without losing the words just learned.

## Open questions

Preserve these exact second-round questions and options. The learner answered 1–8 in their own words. Keep follow-ups open for corrections. Keep this list available without interrupting them.

1. When you open Verbes, what should be front and center?
   - A. The 3 × 5 board, with one weak skill suggested and a tab for irregulars
   - B. My next short lesson, with a button to open the board
   - C. A list of verbs sorted by weakest first
2. For an irregular verb like tener, what should the separate score cover?
   - A. Only its exceptional forms in each tense. Regular forms count toward the family
   - B. All five persons whenever any form is irregular
3. If a topic has several weak verb skills, what should you see before speaking?
   - A. A compact suggested preparation list with a direct start and a skip
   - B. Start talking immediately, with a small expandable list
   - C. Automatically start the weakest verb exercise
4. If a topic is strong enough to move up, how should the end of a round work?
   - A. Make the next mode the main button. Keep “more of this” and “finish” visible
   - B. Switch after a countdown unless I tap stay
   - C. Always keep my current mode first
5. When you continue in the same mode and run out of new words at your level, what should happen?
   - A. Bring in a few words from the next level, without marking the current level complete
   - B. Suggest the next level and wait for me to choose
   - C. Keep repeating the current pool
6. Which repeat test would convince you the dialogue generator works?
   - A. Keep the same goal, change both the situation and what I need to say
   - B. Keep the exact storyline, vary only vocabulary and facts
   - C. Change the goal as well as the situation
7. For Libre dialogue, what matters most in this version?
   - A. Hide choices until requested and let me compare my own answer when the script is unsure
   - B. Always show several answer ideas
   - C. Keep a clear target so every answer can be scored
8. For opening a subject or a location like the gym, which default do you prefer?
   - A. Start in the same compact practice player as Émotions, with a book icon and mode selector
   - B. Show one compact screen with the suggested activity and other modes first
   - C. Resume whichever screen I last used in that subject

## Conversation and subject decisions

6. Keep the same goal on replay. Change the facts, question structures and replies in nested, compatible slots. Start with a short arrangement to meet for a run, including when, where and pace. A location can combine a spatial relation with a suitable landmark. Later negotiate a change and eventually trade experiences, ask follow-ups and tell a longer story. Vary the objective with the situation. A gym visit, coffee outing and emotional check-in have different possibilities. Prove that one recipe generates multiple scenarios from metadata and that unsupported levels are visible. Keep generated text ephemeral. Prefer weaker vocabulary on replay, occasionally introduce new meanings and keep words tappable. Track the scenario separately from its words. Trial three successful days or two perfect independent runs with changed facts.
7. Open the current level, recommend unfinished scenarios, then nudge toward the next vocabulary tier. Allow an override with a visible temporary test label. Repeated difficulty should offer an easier default with an option to stay, without erasing earned progress. Future placement can unlock later tiers. Defer Libre until mastery. It would select weaker scenarios across three levels before weighting the words inside the chosen scenario.
8. One shared topic entry shows compact exposure and proficiency counts for verbs, other words and available scenarios. Offer one-tap practice at the last stage or start learning words. Group a filterable book by bronze, silver and gold, then by type. Choose a dialogue with an unfinished one suggested first. Vocabulary groups such as animals can end after recall and contextual sentences. Do not invent a dialogue to fill the screen.

Later, let the learner keep private notes for stories often told, such as their history with running. Practise conveying the story naturally with different wording each time. This is separate from scoring a scripted dialogue.
