# Content expansion trial

The installed app stays at 1.45. The separate guitar trial stays at 1.47. The working branch starts at be01d8f. Keep the trials reversible. No full catalog import or public release.

| Round | Evidence needed to move on |
|---|---|
| 1 · Existing content | Run the requirement audit, measure current dialogue and vocabulary coverage, reproduce the dictionary export and expose conflicts using bilingual noun data. |
| 2 · Small additions | Expand Au restaurant, add Au marché and a fruit subcategory. Preserve exact keys and previous awards. Generate three different tasks for each situation from one shared pattern. Check alternatives and impossible combinations. |
| 3 · Rehearsal | Rerun the batch from source, check old and new saves, map and search, categories, touch definitions, rewards and offline paths. Reject unsafe entries and leave unresolved items out. Document the volume and kinds of evidence obtained. |
| Decision | Offer a small next batch with remaining choices. Keep candidate suggestions, playable trials and accepted content separate. |

## Starting measurements

The navigation audit selected five mobile flows and one code suite. All six passed. R19, R21, R36, R70 and R81 still need phone observations. They concern the installed version. None decides whether a dictionary meaning, example or scenario is correct.

At be01d8f, the 29,887 dictionary rows include 6,842 with category paths, 612 conflicts and 22,433 unmapped. The 627 active cards all have bilingual examples, labels, a class and a path. Only 98 have exact matching social or scenario roles. Of 383 starter positions, 82 have a direct conversation and 301 have sentence practice. A definition lookup, a conversation match and actual learner proficiency answer different questions.

The runtime already varies eight recipes. Running has three levels. The planning pattern generates levels one and two for running and coffee. Other topics can use social exchanges or authored chapters. The longer running story was authored separately. Test transfer before proposing more topics.

## 1.48.0 trial results · 22 December 2026

**Decision. Continue in small, reviewed batches.** The five [phone checks](TEST-STATUS.md) can run independently of offline content preparation. Recheck the installed app and voice behavior before relying on those features. The [topic queue](CONTENT-QUEUE.md) helps choose useful situations. An unchecked topic, an automated pass and an approved lesson are separate states.

| Check | Finding | What follows |
|---|---|---|
| Match senses | [Six noun branches](LEXICAL-SOURCES.md) yielded 374 single-sense suggestions. Screening left 101 to review. Some are specialized terms. | Pick an everyday task first. Review usage, gender and both examples. Never import the whole suggestion list. |
| Expand a unit | Au restaurant went from 10 to 18 cards. Six new juices and two existing payment meanings. | Keep the old card references and order. Reuse the exact translation to share progress. |
| Add a unit | Au marché has six new fruits and eight shared meanings. Fruits and Jus de fruits sit under Alimentation. The market links to the restaurant. | Search and Carte reach the new unit. The existing ordering function places it in En ville at 214. Prior relative order held. |
| Check reach | 639 distinct cards in 32 topics. Every active card has a French cue, class, path and example pair. Of 403 starter positions, 90 reach matched dialogue and 313 reach sentence practice. | A topic with no suitable dialogue still needs usable sentence practice. Count the two routes separately. |
| Test dialogue | 14 generated scenarios across the catalogue. All 336 learner decision paths exercised, including 168 new paths. Separately, 4,536 sampled turns yielded 682 distinct Spanish tokens with zero missing lookup results. | Branch coverage does not exhaust all combinations of wording and facts. Check the intended meaning and naturalness independently. |
| Protect saves | Bronze and Silver lists already earned stay fixed. New entries can join the next unstarted tier. If all three are frozen, additions are available in Libre. Tested export, restore and a second restore. | Offer an optional list of additions to returning learners in a future pass. Keep medals intact. |
| Try an asset | One original [market seller](../assets/topics/market.webp) serves as the unit tile and five-success reward. A 15,040-byte render, a small motion effect, and a still version with reduced motion. | Reuse art for categories. Make a character for distinctive contexts when useful. Separate map buildings can wait. |

**Verification.** The [full run](test-runs/2026-12-22T204332Z-full.md) passed 182 of 184 checks, including all 65 mobile Chromium flows. Two code suites still assumed the old topic shape and engine. After updating the checks and adding import safeguards, the [targeted audit](test-runs/2026-12-22T204603Z-audit.md) passed all 28 affected and navigation checks on the same app fingerprint. The two totals overlap. A final checkpoint also passed all 119 code suites and verified the 296 offline files. [Current results](TEST-STATUS.md) keep the original run and the rerun distinct. Phone behavior, naturalness and learner approval remain separate.

### How to read a generated conversation

One [ordering pattern](../js/order-goals.js) works in two settings. Draw two **different**, reviewed, singular noun phrases from the selected context and subcategory that are eligible at this level. Prefer weak meanings on replay, vary the opening and answer forms, and carry the learner’s choice forward. For example, the market can offer *una piña* or *un mango*. A fruit tree or the handle of a pan cannot enter that slot. In the restaurant, the same decision concerns a juice.

| Level | Learner decisions | What the response must remember |
|---|---:|---|
| Bronze | 2 | Choose an item, then pay. |
| Silver | 4 | Add a pickup time. When there is a conflict, keep the product or the time. |
| Gold | 6 | Negotiate, question and correct the order before paying. The summary must reflect the final agreement. |

Export a small standalone HTML file with `node scripts/order-preview.mjs ../orders.html theme-31 theme-14`. It includes the illustrations and five complete draws per level. Select a reply, go back and try another, or switch draws. The file uses no microphone, learner profile or grading. Omit the IDs to include all compatible units. Use a new filename for each run.

The generator builds these paths from a pattern plus compatible terms. The six scenarios share one communicative goal. A new goal such as explaining an injury or telling a personal story requires a distinct pattern with reviewed language. A category label alone cannot produce it. The present batch compiler accepts reviewed singular noun phrases starting with *un/una* and their French equivalent. Other word classes can reuse existing cards. Broader inflection and agreement rules need a separate trial.

### What broke in rehearsal

- The practice menu offered a generated dialogue, then opened Mix for a topic without a social role. The eligibility check now recognizes the generator. Browser check `batch_orders` opens the dialogue itself at different levels, exercises offline access and checks the reward.
- The source marked *mandarina* masculine. The importer corrects that exact meaning. Context lookups needed support for *anoto*, *fresa*, *vuelva* and *confírmeme*. The dictionary and generator checks now include those cases.
- Older tests assumed the restaurant object would never grow and that single-card recall always used the original dialogue engine. Check all old positions and references plus exact additions. Exercise the engine actually selected and verify that it offers the recalled target.
- A saved conversation uses indices. The normal batch writer rejects removed or rearranged meanings, altered slot order and incompatible replacements. An intentional migration needs separate evidence. Keep the previous generated file in place while editing source data.

### How far did the volume test go?

`node scripts/rehearse-scale.mjs ../bench` compiles structural fixtures into a disposable copy, checks the counts, searches for the final topic and checks its map entry. Two runs on the development machine gave these results. Each search and map time is a seven-run median.

| Added dummy cards | Active cards | Topics | Map entries | Generated batch bytes | Startup | Search | Map calculation |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 639 | 32 | 129 | 2,949 | 0.66–0.74 s | 4–5 ms | 2 ms |
| 1,000 | 1,639 | 52 | 149 | 156,969 | 0.55–0.58 s | 5–6 ms | 2 ms |
| 5,000 | 5,639 | 132 | 229 | 773,081 | 1.19–1.67 s | 5–6 ms | 4 ms |

These are Node module loads under varying system load. The test omits mobile rendering, audio, new art, offline downloads, learner history and linguistic correctness. At 5,000 additions, initial loading is the first performance concern. Before a large import, measure cold start, installed offline storage and scrolling with real mobile content. Split rarely used content if those measurements justify it.

## Repeat a small batch

[Review word links](WORD-SENSES.md#import-and-editing) when the dry run prints new bilingual rows. Check every word against the expression’s French and resolve each question mark before writing. Preserve every established identity.

1. Take a baseline with `python3 -B scripts/acceptance.py audit`, `node scripts/unit-path.mjs --all` and `node scripts/audit-replay.mjs`. Draft the goal with `node scripts/topic-brief.mjs "Au marché" fruit --kind situation --goal "Modifier la commande."`. Review [topic checks](CONTENT-CHECKS.md) for previous failure cases.
2. Use the pinned [lexical sources](LEXICAL-SOURCES.md) for candidates. Keep suggestions offline. Check the matching Spanish and French sense, register, example, class and gender. Reuse an existing bilingual key before adding a card. Use the [metadata workflow](METADATA.md) for patches.
3. Edit [the reviewed source](../data/content-batches.json). Keep one row per unit. Append to existing lists, preserve indices, and include an explicit category path, related IDs, compatible pattern if applicable and any art. Dry-run the compiler before touching generated files.
4. Inspect generated entries, the route diff, the terms reserved for each level, tap definitions and both branches of any correction. A new context also needs offline art, a reward check and a still fallback. Use the [topic workflow](TOPIC-WORKFLOW.md) for social roles. Review changes individually before accepting their fingerprints.
5. Check old saves, first use, the transition from recall into actual speech, offline operation and the next-step recommendation. Keep the deployed version unchanged until a release is requested. Roll back the source and generated files together. Never reset learner storage.

```sh
node scripts/content-batch.mjs
node scripts/content-batch.mjs --write
node scripts/content-batch.mjs --check
node scripts/metadata.mjs --write
node scripts/metadata.mjs --check --out ../bench/metadata
node scripts/topic-brief.mjs "Au marché" fruit --kind situation --goal "Modifier la commande."
node scripts/unit-path.mjs --all
node scripts/check-pilots.mjs
node scripts/audit-replay.mjs
node scripts/content-review.mjs
node --test tests/content-batch.test.mjs tests/catalog.test.mjs tests/round-chain.test.mjs
python3 -B scripts/acceptance.py run
```

**Recommended next trial.** Add 20–30 useful meanings across familiar units, then test one different goal before multiplying locations. Compare coverage and old saves at each step. The learner can prioritize alternatives by [topic ID](CONTENT-QUEUE.md). Keep bulk import, publication and learner approval separate.
