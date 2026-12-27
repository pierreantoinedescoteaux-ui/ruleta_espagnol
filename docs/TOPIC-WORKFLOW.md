# Adding a category, subject or situation

**Conversation reuse** · [Check a practical situation](DIALOGUE-EXPANSION.md#practical-boundaries) against the existing purposes before authoring another story. For compatible tasks bind complete bilingual complements, consider subject changes, prepositions, contraction and adjective agreement and give the learner a choice that changes a later turn. Prove that a correct shorter answer works and that a close but incompatible answer fails. Check the unit, the smallest eligible category, the resume entry and the automatic handoff. Use bilingual nearest neighbours for discovery only. Repeat the [replay checks](DIALOGUE-EXPANSION.md#trial-and-repeatable-checks).

## Choose the learning task first

What decision makes this useful in conversation? Select the smallest meaningful target. For an independent meaning use a French cue, choices and recall. For a verb separate the meaning from person and tense. For a connector, agreement or clitic, [teach the construction](GRAMMAR-PRACTICE.md), explain the French contrast and test placement in a new sentence. Record what the answer can establish, what was visible and what a wrong neighbour should leave intact. Test an alternate valid reading and an example that must fail. Reuse an existing engine whenever the skill is the same.

Start with what the learner should be able to say. Use the [queue](CONTENT-QUEUE.md) for priority, the [learning grid](LEARNING-GRID.md) for practice modes and this workflow for the content and its rewards. A category groups meanings, a subject gives people something to discuss and a situation gives them a goal. They can share vocabulary, dialogue and performers.

For repeatable imports follow the [trial and commands](EXPANSION.md). A reviewed order pattern, a social role and an authored story have distinct compatibility checks. Do not infer a dialogue solely from a category or an available translation.

## Production checklist

Run both sections of [recurring content checks](CONTENT-CHECKS.md). Include one example that should fit the topic and one tempting mismatch. Preserve what the next topic author should test.

Run the brief before work and rerun it when the group has a stable catalog ID. The inventory counts practice rows, uncovered bilingual targets, unsupported verbs, enabled shared roles and a tile listed for offline use. It reads the same practice builders as the app. Roles proposed by discovery still need editorial verification. A listed tile still needs a visual check.

For each row below record **delivered**, **reused**, **deferred** with reason or **inapplicable** in the short topic trial. Link the file, source or check where useful. Resolve missing requirements before recording editorial acceptance.

| Deliverable | Source, build and connect | Check |
|---|---|---|
| Vocabulary | Reuse stable ES/FR meanings, verify class, gender, English cues and source terms. Add only missing senses. | Run the [coverage audit](COVERAGE.md). Separate dictionary leads from taught targets. |
| Classification | Connect primary type, parent and child lists, contextual tags, aliases and support links. | Find the topic and a child by search. Confirm a related word can support a task without changing the grade. |
| Exercises | Supply bilingual examples with an observable target. Use the shared verb resolver. Bind compatible dialogue roles or author a reusable role and samples. | Try first exposure, recall, Libre, Sprint eligibility, an alternate choice, recap and exit. Check unfamiliar items and old levels. |
| Art and movement | Supply a legible shelf miniature or inherited tile, a scene when appropriate, and shared or custom reward action. | Check book, search, progress, reduced motion and small screens. |
| Audio | Connect Spanish playback, translated cheer, musical response and any cleared voice files. Keep source, license and speaker provenance. | Check mute, mic, answer playback and the fallback when no recording is cleared. |
| Release | Register offline assets, update the grid and queue, record missing work and the next trial. | Run the brief, review changed groups individually, then run `python3 scripts/checkpoint.py --check` and mobile checks. |

**Personal saves.** This production work is for shipped content. Adding a private card needs no editor. Save → match type, tags and parent groups → Libre. A supported single verb also joins tables, roulette and review. An ES example with its French translation can supply a private sentence if the target is found. A tag alone cannot prove dialogue compatibility.

**First two trials.** [Quantities](QUANTITIES.md) has 168 practice rows, a sets role and an abacus. [Daily life](DAILY.md) has 70 rows and a neighborhood tile. Both reuse the shared milestones and music. Spoken cheers await cleared recordings. Daily life needs an introductions role before it can offer branching dialogue. Both passed the inventory with no uncovered targets.

## 1. Make a short draft

Run from the repository root. Add search terms in French or Spanish after the title. The goal and optional movement describe editorial intent. Only the title and search terms drive matching.

```sh
node scripts/topic-brief.mjs Gym --kind situation --goal 'Adapter la séance si le genou fait mal.' --move 'Lever les haltères'
node scripts/topic-brief.mjs Café --kind situation --goal 'Changer de table sans perdre la commande.' --move 'Servir un tinto'
node scripts/topic-brief.mjs 'Course à pied' --kind subject --goal 'Choisir une allure adaptée aux deux personnes.'
node scripts/topic-brief.mjs 'Nombres et quantités' répétition distance prix --kind category --goal 'Compter les séries et les kilomètres.'
```

The report reads local content and asset sizes. It suggests up to three visual references with at least two distinct high-confidence linked meanings. Grammar decks remain available as language links. Zero flags can mean there was no material to inspect. A suggested role may cover only part of the goal. Check the authored dialogues too. Keep drafts outside the repository. No review or release is automatic.

## 2. Check that the exercise teaches the goal

- Run `node --test tests/group-practice.test.mjs tests/social.test.mjs tests/exchange.test.mjs`. Compare French cues across groups. Read the invitation, chosen action and follow-up aloud together. Include both the shared planner and older exchanges in a change that affects both.

- Inspect the [related meanings and dialogue samples](RELATED.md) and [draft a unit](UNIT-DRAFTS.md) when needed. Use existing bilingual keys and check regional usage, alternate answers and French explanations. Record missing terms separately from the import dictionary.
- Identify core targets and supporting words. Start with an introduction and recognition, then recall. Keep unfamiliar words out of timed tests until independent recall. An error on a supporting colour should leave the target intact.
- Try two different runs. Change a detail, carry an earlier agreement forward and try leaving the conversation. When a role is missing, test a reusable pattern in a second setting before writing a special scene.
- Check the search destination, parent and subcategory, book, personal additions, Libre and existing levels. Keep the direct route to practice. For each import inspect `node scripts/unit-path.mjs --unit <id>` for placement and prerequisites. [Default scoring and optional overrides](CURRICULUM-PLACEMENT.md) apply to both compilers. The integration checkpoint checks all stops and tiers automatically. Keep the reviewed 1.75 prefix frozen. Check that [Carte](ATLAS.md) opens the same screen as search and that existing medals follow their units after reordering.

## 3. Choose the smallest useful visual

| Need | First choice | When to create something |
|---|---|---|
| Narrow filter or private category | Parent art or existing styled label | Give a promoted shelf its own readable silhouette. |
| Category or subject on the shelf | Reuse the [Blender studio](IMAGES.md), camera, materials and shapes | Add a different prop if the existing shape could be mistaken for a neighbouring topic. |
| New location | Adapt the [building kit](../scripts/kit/README.md) with a sign and local detail | Add a building only when the place matters to the task. |
| Meaningful physical action | Reuse a plaza performer, change pose and prop | Try one short move after five earned successes. Reserve the band and duet for larger milestones. |
| Abstract concept or quiet task | Existing feedback and translated cheer | Skip an extra character if it competes with reading, listening or the mic. |

For the shelf, inspect the tile at 56 px on cream and plum, with the progress ring. Keep the same identity in search, the book and practice. For a movement, start from [lift.js](../scripts/lift.js) and the plaza rig. Register the renderer and frame dimensions in [render-reward.py](../scripts/render-reward.py). Rebuild into an unused folder outside the checkout with Python, Pillow, Playwright and Chromium.

```sh
python3 scripts/render-reward.py lift /tmp/ruleta-review
python3 scripts/render-reward.py pair /tmp/ruleta-review
python3 scripts/render-reward.py band /tmp/ruleta-review
```

This runs the local Three.js modules in an isolated page. It checks format, dimensions, transparency and movement per column. It refuses overwrites. Inspect contact, pose, framing and the reduced-motion still before promoting a sheet. Watch an actual round on mobile. Keep the answer, playback and next control visible. Record source, license and added bytes. Only approved files enter assets and the offline manifest.

## 4. Pair the action with appropriate sound

Current pop-ups rotate through eight Spanish phrases with French glosses. Correct-answer effects, music and lesson narration are separate. Six human recordings accompany milestones. Check one model → cheer → next mic sequence and try the clips in Réglages → Audio. The following timings are proposals for the next reward pass.

| Moment | Suggested treatment |
|---|---|
| Correct answer | Keep the answer audible. Use a short musical cue and the visible gloss. |
| Five successes | One local action. Try a single expressive *¡Eso!* / *Voilà !* during a gap in speech. A miss earns no movement. |
| Completed round | Use the existing celebration. Try a group *¡Vamos!* / *Allez !* when there is time for it. |

Check [recording provenance and approvals](VOICE-SOURCES.md) before shipping. Match the exact recording to its caption. Keep the text if muted, if the learner is listening or recording, or if a clip is unavailable. Never let a delayed cheer spill into the next question. Verify sound off, backgrounding, immediate advance and active microphone.

## 5. Close the loop

Run `node scripts/content-gaps.mjs` and compare changed IDs with the previous inventory. Follow [recurring review](NEXT-CYCLE.md#recurring-editorial-review) for missing inputs. Optional fields can wait while supported exercises remain usable.

Run the [content review](RELATED.md) one group at a time, then `python3 scripts/checkpoint.py --check`. Include mobile flows for learner-facing changes. Note one useful link, one misleading match, the next adjustment and the change in offline size in the handoff. Record any new reusable rule here. Leave the public build unchanged during testing.

### First trials

[Objets perdus](BRONZE-GOALS.md#lost-property) combines a separate batch, six existing meanings and a reviewed conversation. When the draft role finder has no matching dialogue pattern, check the actual scene registry before assuming the lesson is empty. Verify the chosen item, location and reply in both languages. Run an offline search for the new title and a previously ambiguous search after adding aliases. Repeat the daily selection and round transition tests when the pool grows.

| Trial | What worked | Gap and next adjustment |
|---|---|---|
| Gym | The 20-card group surfaced legs and body parts. The existing athlete lifts weights in guided practice. | The shared equipment role alone cannot negotiate knee pain. Check a change of plan while preserving the agreed time. |
| Café | Drinks surfaced the existing coffee cup and a drink role. | A raw count ranked the verb deck first. Visual suggestions now skip grammar decks. Test the same change of plan with a full terrace. A serving gesture remains a proposal. |
| Running | The running group links to the gym and body parts. | No shared role match could be mistaken for no dialogue. The report now identifies authored dialogue separately. |
| Quantities | The distance keyword found five linked meanings in running. The pilot now includes prices, sets, an abacus and 168 practice rows. | Verify price agreement in a future café exchange. |
