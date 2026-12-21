# C01 · Nombres et quantités

Search for *nombres*, *numbers* or *números*. The abacus opens 47 Spanish/French cards with English lookup cues. Five smaller lists cover counting to ten, eleven to twenty-nine, tens and hundreds, prices in pesos, and portions. This is a practical selection. It skips some intermediate numbers.

The first 20 meanings include the 0–10 sequence, questions, quantities and everyday Colombian prices. The next two levels widen the pool to 33 and 47. Libre exposes all 47 from the start. A learner who needs to order for a group can try *Una mesa para tres, por favor*. At the gym the same number can appear in *¿Hacemos tres series?* Numbers requiring a change before nouns, including *uno* and *veintiuno*, have individually reviewed examples. Their notes contrast *un café*, *una serie*, *veintiún minutos* and *veintiuna personas*. Prices illustrate language and carry no claim about current local prices.

## What carries over

The shared practice engine uses the book example plus any optional `moreExamples` pairs. Each pair supplies a complete Spanish sentence and French translation with an observable target. The 152 bilingual examples and 16 additional role prompts retain their source meaning across full practice, word-class lists and subcategories. This mechanism is for cards using the standard example path. Cards with extra examples keep them alongside their specialized role. A change to the extra pairs triggers editorial review.

The Spanish microphone can return digits. A transcription such as *2* or *5.000* is expanded only when the entire resulting label or sentence matches an expected target or one of the displayed options. This uses a bounded list of taught numbers. Typed spelling exercises and French recognition keep their previous checks. Confirm real-device dictation separately from the simulated microphone tests.

## Trial record

- Initial discovery with *répétition*, *distance* and *prix* found distance language but missed coffee and sets. Explicit links to Entraînement, Paiement and Boissons now surface *la serie*, *la cuenta* and *un tinto* for review. Reviewed 47/47 meanings, zero flags.
- *Beber* belongs near drinks but cannot fill a plural count slot. Only the reviewed plural numbers feed the four frames for each number range. The initial planner found no fitting role. Added a reusable sets role for two through five gym sets. In Libre the partner can counter with three sets after the learner proposes four. Check that both accepting and keeping four lead to the agreed count in the recap. Ordering by price still needs separate agreement checks.
- Use the regular shared feedback. The 320 px transparent abacus reuses the Blender studio. Its WebP costs 17,160 bytes. Regenerate with `blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-quantities.py`.
- Run `node --test tests/quantities.test.mjs tests/group-practice.test.mjs tests/voice-input.test.mjs`. Coverage includes a lookup for every word, every cloze answer, paired translations, all five child lists, starter scope and digit transcripts.
