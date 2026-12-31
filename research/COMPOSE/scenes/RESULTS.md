# Compose intentions across subjects

**Research candidate, offline.** The learner can keep a structure, switch its participants and rebuild all dependent words. An author can add an intention by reusing clauses and specifying what their variables mean. An unreviewed suggestion never changes proficiency. Automatic lesson publication remains out of scope.

## Play and inspect

From the repo root with Node 24, run the following.

```sh
node research/COMPOSE/scenes/test.mjs
node research/COMPOSE/scenes/demo.mjs /tmp/Ruleta-Atelier.html
python3 -B research/COMPOSE/scenes/smoke.py /tmp/Ruleta-Atelier.html
```

Open the generated HTML in a browser. It includes fonts and licenses. The optional smoke test loads the HTML contents into offline Chromium using Python Playwright and /usr/bin/chromium. Browser policy on the test machine blocked direct file navigation. No network or app profile is needed.

* **Comparer**. Reveal the example and switch from boots to an umbrella. Watch the shared referent change the action, clitic, adjective, French participle, reason and comparison. In the socks example try the Colombian or alternative noun with its own gender. A wrong ending affects agreement evidence separately.
* **Poser une condition**. At Défi, change the premise, its actor and modality, transport, color, relative clause, destination, second actor and interlocutor. The map, bus, museum and guide are four independent lexical bindings. Switch to Simple and back to put a simpler utterance inside a larger one.
* **Changer de plan** combines a completed action and a different obligation. **Réutiliser un objet** turns the first object into a pronoun. **Faire un projet** embeds a purpose and hands off to another speaker. **Choisir** and **Se répartir les tâches** contrast or sequence actions. The three difficulty settings vary structure, without estimating learner proficiency.

The studio uses 32 curated sense records. Their roles, four scoped equivalents and a camera-to-photography link are explicit. It is an editable grammar sandbox. Its suggestions can still be awkward. The benchmark uses the separate automatic catalog pipeline below.

## The bet and the boundary

A learner should eventually use familiar parts to express a new goal with a new word. The risk is that each combination needs authoring or that an agreeing sentence lacks a reason to say it. A single invariant sentence frame or a large number of color substitutions would be weak evidence. We counted distinct ordered sense triples, not changes of color, pronoun or time. The main failure was purpose. One early chain carried underwear to photograph a spider. Filtering only ambiguous entries changed none of the 2,810 structurally successful drafts in 3,000 attempts.

The previous engine supplies bilingual features, inflections, alternate forms, spans and activity handling. Its edge consumer attaches one action to one referent. Here a clause can itself become a premise, purpose, alternative, reason for later reference or part of another sequence. Bindings are separate from syntax. Changing a verb can require a different complement or pronoun. Purpose inherits its subject. A second actor may change independently. Incompatible roles or missing agreement cause a skip. The grammar never looks up a topic name.

For example, a new construction can reuse an existing plan as its body.

```js
const program = {
  op: 'given',
  test: act('w', 'nous', 'can'),
  body: recipes.handoff({person:'je', partner:'tu', mode:'plan', past:'mention'}).body
}
const task = exercise(program, {w,x,y,z}, 'purpose')
const observation = check(task, answer, ['color'])
```

See test.mjs for actual bindings and assertions. The same noun can take different roles. The two senses of *la guía* are separated by bilingual key. `select` ranks substitutions, `bind` imports untrusted typed edges, `exercise` recompiles licensed alternate forms, and `check` returns a version 3 observation with token locations, per-occurrence decisions and a conservative skill summary. A client can use `message`, `grammar`, `evidence`, `next` and `locations`. The task retains the v2 envelope with new program fields. There is no claim of an end-to-end TUTOR integration. Use this reader for composed tasks. On skip or uncertainty retain the previous practice path and withhold grading.

## What transferred

* All 2,520 catalog entries in 63 topics went through the base REUSE bridge, using only bilingual labels and keys. The supplied reference labels were used for measurement only. The re-run reproduced all previous discovery rows. There were 1,180 candidate action links for 936 entries. Both the existing two-stance renderer and this new one could use 1,128 links for 889 entries across 48 topics counting all memberships. There is **no increase** in that coverage. 34 symptom links, 4 topical applications, 13 unresolved nouns and 1 missing complement were skipped. Of the new renderer's links with reference judgments, 173 matched and 5 were disputed. Most links have no such judgment.
* A different obligation with a relative clause and reason rendered for 695 entries in 44 topics. Agreement-sensitive color comparison rendered for 126 entries in 25 topics. These are draft counts. Some referents do not have useful colors in context.
* The exploratory set in new.tsv contains 24 requests in six additional situations. The same discovery code suggested at least one action for 17. It found the requested action for 16. A general physical-object photography proposal lifted this to 17, including a telescope. That change followed inspection. Unknowns include the nebula, hive, puppet, screenplay, curtain, vase and potter. The added links remain drafts. No independent held-out test is claimed.
* The three-argument handoff in the six additional situations produced 146 distinct Spanish strings across 300 attempts, 38 primary-topic triples and 19 action triples. The result establishes portability of syntax. It still happily arranges a trip to the observatory to speak with a beekeeper.

## Can the purpose stay plausible at scale?

Five short descriptions in intentions.json specify an initial means, goal and follow-up by action type and free French description. No list of allowed words per unit was supplied. The existing multilingual encoder scores the bilingual labels against each description on the build host. Then the runtime samples from typed shortlists. The last arm recombines subgoals under action constraints, retaining destination-specific purposes when appropriate. Each arm attempted 3,000 plans. Actor, tense and color were fixed for this comparison.

| Selection | Rendered | Distinct sense triples | Primary-topic triples | Entries | Primary topics | Attempts with three disjoint topic sets |
|---|---:|---:|---:|---:|---:|---:|
| Roles alone | 2,917 | 2,912 | 1,679 | 572 | 40 | 2,673 |
| Top ten per description | 2,945 | 2,152 | 501 | 105 | 28 | 2,641 |
| Top five | 3,000 | 620 | 128 | 57 | 21 | 2,573 |
| Recombine top-five subgoals | 3,000 | 1,985 | 394 | 57 | 21 | 2,905 |

The last arm produced 59 combinations of goal pools and **24 different action triples**. Many variants share a structure. Recombination increases combinations without finding more words. Several clauses remain only loosely connected. A trip to photograph an eagle followed by permission to eat lunch works grammatically but lacks a clear shared purpose. A meal or a conversation can seem arbitrary. Some automatic edges were plainly wrong, including eating a juice.

I rated the central Spanish action chains with selection method hidden and rows shuffled. These are my exploratory judgments, with four outputs per route per arm. A strange but possible scenario was kept separate from a discard. I did not independently verify grammar, French alignment or learner benefit. With top ten, 7/20 were straightforward, 10 unusual and 3 discards. The corresponding role-only sample was 5/8/7. With top five on a different offset, 18/20 were straightforward, 2 unusual and 0 discards versus 4/4/12. **Do not apply that 18/20 to the recombined set.** The same author chose the prompts and reviewed them. The samples and hashes are reproducible. More trials on this data would still be exploratory.

## Answer checks and cost

5,976 deterministic controlled paths produced 4,606 distinct Spanish strings and 1,278 additional alias paths. Round-tripping is a consistency check. Separate assertions exercise explicit and omitted subjects, changed speakers, negation, double clitics, plan bypass via simple future, regional synonyms with changed agreement, homonyms, an incorrect number with other skills preserved, helper disclosure, unsupported paraphrases, extra tokens and an empty round after exhausting the combinations. The first two rounds each had ten new choices. The UI supports a Spanish prompt with a French cue and a free typed response. No open conversational judge, focused contrast efficacy comparison or delayed learning result is claimed. A different legitimate paraphrase may get no judgment. The small reviewed inventory does not certify every resulting sentence.

The standalone HTML measured 161,180 bytes including fonts. Existing local model/data cache was about 445 MiB on the build host. On this machine discovery of 24 additional rows took about 17 seconds and cached full-catalog discovery about 3 seconds. Ranking took about 17 seconds. Drawing 3,000 recombined drafts in Node took about a quarter second after preparation. Cold downloads and human review cost were not measured. No per-request API, remote scoring or user data.

## Full research replay

Use a Linux build host with Python, Node and space for the existing REUSE assets. Setup downloads pinned third-party resources on the first run. Keep those assets and derived exploratory tables external. The branch base supplies REUSE/prepare.sh, its hashes, WordNet, OMW, Lexique, OPUS and quantized multilingual MiniLM at the pinned Xenova revision. No sibling branch, external Claude data or live user data is consumed.

```sh
REUSE_DATA=/absolute/path/outside/git/cache bash research/COMPOSE/scenes/replay.sh /absolute/path/outside/git/output
```

**Next decision.** Test the same three-action requests with the last action conditioned on what the first actor just accomplished. Have a separate reviewer score unseen whole situations for intent, Spanish and French alignment at equal review effort. Keep distinct vocabulary coverage in the comparison. If causal links do not improve on shortlists, keep independently useful clauses and omit the weak follow-up. Do not use draft hits as mastery.
