# Adding a category, subject or situation

Start with what the learner should be able to say. Use the [queue](CONTENT-QUEUE.md) for priority, the [learning grid](LEARNING-GRID.md) for practice modes and this workflow for the content and its rewards. A category groups meanings, a subject gives people something to discuss and a situation gives them a goal. They can share vocabulary, dialogue and performers.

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

- Inspect the [related meanings and dialogue samples](RELATED.md) and [draft a unit](UNIT-DRAFTS.md) when needed. Use existing bilingual keys and check regional usage, alternate answers and French explanations. Record missing terms separately from the import dictionary.
- Identify core targets and supporting words. Start with an introduction and recognition, then recall. Keep unfamiliar words out of timed tests until independent recall. An error on a supporting colour should leave the target intact.
- Try two different runs. Change a detail, carry an earlier agreement forward and try leaving the conversation. When a role is missing, test a reusable pattern in a second setting before writing a special scene.
- Check the search destination, parent and subcategory, book, personal additions, Libre and existing levels. Keep the direct route to practice.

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

Current pop-ups rotate through eight Spanish phrases with French glosses. Correct-answer effects, music and lesson narration are separate. No recorded cheer ships yet. The following timings are proposals for the next reward pass.

| Moment | Suggested treatment |
|---|---|
| Correct answer | Keep the answer audible. Use a short musical cue and the visible gloss. |
| Five successes | One local action. Try a single expressive *¡Eso!* / *Voilà !* during a gap in speech. A miss earns no movement. |
| Completed round | Use the existing celebration. Try a group *¡Vamos!* / *Allez !* when there is time for it. |

Check [recording provenance and approvals](VOICE-SOURCES.md) before shipping. Match the exact recording to its caption. Keep the text if muted, if the learner is listening or recording, or if a clip is unavailable. Never let a delayed cheer spill into the next question. Verify sound off, backgrounding, immediate advance and active microphone.

## 5. Close the loop

Run the [content review](RELATED.md) one group at a time, then `python3 scripts/checkpoint.py --check`. Include mobile flows for learner-facing changes. Note one useful link, one misleading match, the next adjustment and the change in offline size in the handoff. Record any new reusable rule here. Leave the public build unchanged during testing.

### First trials

| Trial | What worked | Gap and next adjustment |
|---|---|---|
| Gym | The 20-card group surfaced legs and body parts. The existing athlete lifts weights in guided practice. | The shared equipment role alone cannot negotiate knee pain. Check a change of plan while preserving the agreed time. |
| Café | Drinks surfaced the existing coffee cup and a drink role. | A raw count ranked the verb deck first. Visual suggestions now skip grammar decks. Test the same change of plan with a full terrace. A serving gesture remains a proposal. |
| Running | The running group links to the gym and body parts. | No shared role match could be mistaken for no dialogue. The report now identifies authored dialogue separately. |
| Quantities proposal | The distance keyword found five linked meanings in running. | Repetition and price still need examples. Use the shared cue until a specific action helps. No unit has been published. |
