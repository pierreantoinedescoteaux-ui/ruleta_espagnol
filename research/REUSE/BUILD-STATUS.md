# R273 · REUSE transfer A

**REUSE research build complete for reviewed offline drafting.** [Runbook](README.md) · [results and limits](TRANSFER-RESULTS.md) · [audit tables](evidence/). Base b6b0287719aa869d0f89b1873eabd5f441afde07. Final engine 4d2f784. The closing evidence commit adds the historical control comparison. Isolated under research/REUSE. No release or shared owner changes.

The two original unseen expansions yielded 44 + 96 usable bilingual drafts versus 20 + 42 from contemporaneous lookup and 104 + 190 from trusted inputs. After revisions, the same 338 senses yielded 218 versus 72 lookup and 310 trusted. A simulated 82 sense checks and 14 edits restored 22 more. The ten-check target failed. New-topic cost depends on editorial time and omissions. A cold clean replay ran in 182 seconds and reproduced the full index, common trace and tables byte for byte. 1,923 distinct candidates across 63 topics include morphology and agreement. 597 keys have no supported assertion. Actual compatible COMPOSE and TUTOR bridges ran separately after the frozen comparison. One French elision issue in the richer sibling stream is flagged for C. Human learning and actual editor savings remain untested.

From root on the documented build host
```sh
export REUSE_DATA=$(mktemp -d)
bash research/REUSE/prepare.sh
run=$(mktemp -d)
bash research/REUSE/repeat.sh "$run"
env -u REUSE_DATA python3 -B research/REUSE/index.py exchange "$run/runtime" entrenar drink thirst
```

For X, compare time to equivalent coverage on the next genuinely new unit with independent human editors. Preserve the role and surface audits separately. C owns *d’être* and observed answers. B and D own next-target selection and progress. No release-readiness or retention claim.

<details>
<summary>Decision log from before testing through the independent challenges</summary>

**Initial feasibility checkpoint, before experiments.** Fresh research/REUSE at b6b0287719aa869d0f89b1873eabd5f441afde07. No results yet. Research only. Next run `node research/scale/catalog.mjs 5 /tmp/start.jsonl`, then the baseline and first consumer. All commands from root.

## What must be true

Teach *tener ganas de* with running, retrieve it later when ordering, or learn *ponerse* and choose a garment under a new condition. A new bilingual sense should supply the same typed argument, form features in each language, applicable actions, property and reason to several existing requests. Context should order suggestions without ruling out a dress in rain. A broken agreement or switched object is different. Retain the evidence, uncertainty and source of each decision. Leave interpretation, credit and progression outside this index.

The cheap bet is to infer **one class per sense and frame per expression**, compile shared consequences once and review disagreements and a sample of misses. Try eliminating object lists entirely by predicting situation and purpose together from bilingual evidence. Rechecking every combination could dominate compute. Aim to move from 100 manual decisions per 100 useful tasks to 10, price 5/15/60 seconds per check, and test a realistic fallback with one review per ambiguous sense. Assume a free offline build, zero per-answer network calls and under a minute of incremental CPU per small unit on this host. Count setup, exceptions, repair and discarded work. A high-yield extractor is a poor investment if the consumer still fails with trusted facts.

| Dependency and predicted cost, all initially assumptions | Disproof, fallback and next action |
|---|---|
| If A/REUSE gets stable raw ES/FR labels from the scale catalog, I can infer actions, properties (including a new use beyond public roles), conditions and grounded reasons without scene edits. Expect fewer meaning errors than topic-only at comparable yield. | Run `python3 -B research/scale/transfer.py REUSE --stage 51` and the same frozen requests on new topics. Strip examples, aliases and close variants from development evidence. Audit wrong senses, unseen contexts, negatives and omissions. If bilingual inference does not improve useful results per decision, combine independent sources, abstain or review by group. |
| If C/COMPOSE supplies agreement and realization, one inferred role should unlock two different tasks with no per-task writing. | Run a frozen local consumer first with verified, masked, false and inferred facts on the same requests. If good facts fail, fix the interface or narrow realization. Remove one edge and retest. Compare lookup, context and source ablations. Hold first-round sibling pins fixed, try compatible outputs separately afterward. |
| If B/COURSE supplies a next target and D/TUTOR uses C's observed spans, a later changed reply can test independent use with no data edits. | Replay changed support and an alternative without the target. If a cue or relationship earns credit, withhold that claim. Use an ungraded probe if siblings are missing. Only CONNECT can establish a joined result and only people can show learning. |
| If G can load a compact versioned index, the marginal work is reviewing exceptions, not rebuilding. | Compare cold build, incremental update, deletion, reload and rollback. Inspect size, elapsed time and peak memory. Fall back to rebuilding offline if cache invalidation changes a prediction. |

Develop at 5/20/51. Freeze before 57, save untouched outputs, revise and freeze again before 63. Reserve a different relation and independent fresh situations. Run `python3 -B research/scale/depth.py REUSE` before final review. Require independent attempts to break actual output, fixes, fresh retest and clean replay. No public control score or number of candidates proves semantic transfer.

## Development checkpoint · partial

Shared fixture and nine evaluator tests ran. The authored baseline collapses 936 replies to 516 surfaces to 14 controlled meanings. Topic-only produced two false wearables and missed one. Reopened OMW as an executable graph, compared corpus heads, bilingual cosine prototypes, then learned broad classes on English WordNet nouns. No catalog training or examples. The small local decoder needed category names in place of arbitrary letters and still called a pilot a vehicle. Corpus matches include *como* as “like”. At 51 the first hybrid hit the positive controls and preferred all four pairs, with six unknown negatives. It would still drink *waterpolo* and ride *la entrada del metro*. Correct public controls cannot measure these errors. Preserve both comparisons.

From root set `export REUSE_DATA=/absolute/path/outside/repo`, run `bash research/REUSE/prepare.sh`, then `"$REUSE_DATA/env/bin/python" -B research/scale/transfer.py REUSE --stage 51`. Without the cache setting only the cheap forms and lexical fallback apply. Next freeze consumer and a downstream loss test, try entailment to distinguish members from associated words, then freeze before stage 57. No 57 or 63 vocabulary viewed. Shared automatic verification read counts only.

**First downstream comparison · partial.** A separate blind agent labelled 139 bilingual pairs (audit/gold51.tsv). See evidence/dev51.tsv. Trusted roles produced 150 matching plan/desire drafts with 30 form blocks, hybrid 100 with 24 wrong-role drafts, lookup 34 with zero observed wrong-role drafts. Numbers precede bilingual inspection. The 69 controls and four preferences passed after separating thermal properties and clock expressions. The blind sample still found 17 extra roles and 36 omissions. *La estufa de gas* acquired the human sense of *cuisinière*. The new entailment test also put *la entrada del metro* above *el tren* as transport. Reduce ambiguous inheritance, keep typed modifiers and remove parenthetical explanations from cues where safe. A masked reason should block a conditional explanation only. Re-run `"$REUSE_DATA/env/bin/python" -B research/REUSE/measure.py "$REUSE_DATA/51" "$REUSE_DATA/review"` after generating 51 with catalog.mjs.

## Freeze A · partial, no access yet to 57 or 63 vocabulary

Keep plan, desire, color comparison, pack, classes and relation types in this commit fixed through both expansions. Only correct shared inference and realization defects, record edits. The target is two independently useful settings, not two synonyms. Audit every new key in each reserve blind to results, including those with no applicable role. Report exact first runs before correction. New-key overlap checks use both languages and stems. External dictionaries and pretrained models may already know words. No lesson examples, no corpus observations in the hybrid, no training on catalog pairs. The blind 139 are development from here on. Changes include new graph ancestors and argument classes, qualifier/compound checks, French noun morphology, removing the unnecessary reason dependency for desire, and encoding single labels (dynamic quantization changed one embedding by 0.0139 with an unrelated second row).

Next command with prepared REUSE_DATA and clean destination paths, in root
```sh
bash research/REUSE/expand.sh 51 "$REUSE_DATA/a51-new"
bash research/REUSE/expand.sh 57 "$REUSE_DATA/a57" "$REUSE_DATA/a51-new"
```

## A at 57 · partial, prior to fixes

9b307c73cc6c1e3b267d666dba5a1fba5db57c70. 142 new keys, 140 with neither exact surface seen. 11.801 s wall, 17.375 s CPU, 657340 KiB peak Python process. Saved first snapshot SHA256 3841141706f048206300cc7711caa2c66819527ad4ab47cc1fe35809514a3cec, common trace d22db3b5aa6676a3cde4942df32a5c47c1d02b83074384041eca79ddf0fa517a. Blind review of all 142 before scoring. See evidence/first57.tsv. 52 role-matched drafts, 20 role disagreements, 6 blocked forms, 74 missing-role opportunities vs 114 trusted drafts. Strict stem exclusion retained just 20 keys and 10 matches. *Voy a entrenar* exposed a separate French error, *je vais s’entraîner*. Another is *Si il*. Literal equipment was misclassified as human. Four entire grammar topics had no activity slots. On the positive side, *convertir un archivo* reached both plan and desire without an example.

Keep the first comparator. Next add independent French agreement and elision, challenge the shared-sense assumption with a second source, and let non-noun units supply the frame rather than only its object. Test the additions separately. Replay with the two commands above and run `"$REUSE_DATA/env/bin/python" -B research/REUSE/inspect_batch.py "$REUSE_DATA/a57"` using the saved blind labels. Do not open 63 before freeze B.

## Freeze B · partial, final six topics still sealed

Shared repairs in A’s activities, no new role in their comparison. Added gloss competition, graph subtrees and explicit medium qualifiers. Kept a cheaper graph configuration. At 57 the same 142 now yield 78 matches and 6 disagreements (vs 52/20). Removing gloss competition gives 80/10. *Recibir un fax* may express a desire even though a person cannot fully control receipt. Never penalize it. New separate trial joins price, capacity and other properties, modals and connectors to existing verbs and roles. Derivation is an independent form lookup, not evidence of a role. Earlier disclosures apply. Next run from root
```sh
bash research/REUSE/expand.sh 57 "$REUSE_DATA/b57-new"
bash research/REUSE/expand.sh 63 "$REUSE_DATA/b63" "$REUSE_DATA/b57-new"
```
Preserve those predictions, then assess unseen material. No 63 vocabulary seen, no per-scene edits or topic signals in discovery.

## B at 63 · partial, before final repair

eae244098b21d9963a65a73877d3cd1f7b431937. 196 new keys, 192 with neither exact surface seen. 18.333 s wall, 31.365 CPU, 1137868 KiB peak. Snapshot ef5d3057d42ee6f54e91ce39515d48761c3d14eafa95bfbb6531630c2e71758f, trace 74dc4da38d4a9c4ba5fce44576d355706042eec13e57c3442f1400f96ff99810. Independent agent labeled all 196 without outputs or topics. 96 role-matched drafts, 26 disagreements, 2 form blocks, 96 missing vs 190 trusted. Removing any earlier content stem left 50 keys, 18 matches and zero disagreements. 69/69 public roles and four rankings, but initial depth flagged unknown food status on a Spanish-only payment card, 1,865 structural candidates, four topics absent. *La crema / la crème* can be food or skin cream even in both languages. A context hint or clarification is necessary. *Ponerse* for application is not identical to dressing. Preserve original judgments and distinguish these uses.

Next rerun `python3 -B research/scale/depth.py REUSE` after fixing short labels, address missing classes, ask a fresh blind reviewer to attack independent examples, repair and retest with new material. Keep both unseen runs separate from later regression measurements.

## C · ready to attack, partial

On the now-exposed 477 reviewed keys, 358 role-matched and 20 disputed drafts. Depth 1,903 distinct claims in 63 topics with 617 skips, 12 regression observations matched. The graph revisions, clarification, pronoun and morphological diagnostics are post-exposure repairs. Two readings of cream require a choice. *La colonia / l’eau de Cologne* is an application, not a beverage. Next independently challenge C on unfamiliar senses and actual replies before judging affordability. Run `bash research/REUSE/repeat.sh` with a prepared cache. Inspect disagreement labels before claiming errors.

## Independent challenge · partial

A new reviewer broke C on 68 raw pairs, the same material with determiners and 35 additional verb pairs. See audit/attack.tsv. 0/54 bare nouns produced links. 32/53 matched article nouns produced drafts (24 plausible, 6 odd, 2 sense errors). Both deliberate ES/FR contradictions leaked. 6 grammar or argument errors and two ownership issues on the separate verb set. 2/11 agreement drafts failed. The most serious error ranked a hand grenade for eating ahead of a fruit. Fixes use both dictionaries for article recovery, sense qualifiers, dictionary contradictions and person binding inside clauses. Embedding similarity alone actually preferred *correr/manger* at .4762 over *correr/courir* at .4667. One overstrict repair lost *trotar* and *media hora*. Repaired with reverse lookup and span precedence. Re-run all 103 raw pairs plus article variants, and challenge a new set. Current common controls recovered. Compare actual labor with the separate blind bilingual surface audit before handoff.

## D · second independent attack and recovery

A second precommitted attack by the reviewer on ee0b38d added 90 untouched hiking inputs. Of 44 article nouns, 29 emitted and four failed, including *el agua no potable* for thirst. 6/12 bare nouns emitted, 21/26 actions emitted with one sense failure and one ownership risk. Four full utterances abstained. The reviewer saw no clear grammar errors in 48 modifier outputs. Three had strange motivations. See audit/fresh.tsv. Preserve the old judgment for the old result only. Explicit adverse qualifiers now license a precaution, overriding a head prior. Map clear functions to context, resolve nested pronouns, use the bilingual complement to distinguish place, time and agent. Add new unseen checks on food safety, regional terms and reflexives. The companion blind audit found 76 meaning and two grammar errors in 124 additional outputs from permissive methods. An optimistic count of generated exercises seriously misprices review.

Next from a new checkout with REUSE_DATA prepared, run `bash research/REUSE/repeat.sh "$REUSE_DATA/run"` and `"$REUSE_DATA/env/bin/python" -B research/REUSE/attacks.py "$REUSE_DATA/attacks.json"`. Investigate incremental parity and cost. Keep comparisons fixed before the separate sibling integration.

## E · cross-component review and repair

Cold independent 63 build and 5 → 20 → 51 → 57 → 63 incremental build at dfd8aef agreed byte for byte. Initial combined run on the updated COMPOSE 6b800bc and TUTOR 7743aa7 pins surfaced 245 independently inspected bilingual pairs. 176 ordinary, 57 odd, 8 meaning failures, 2 grammar failures and 2 unresolved. A period or an experience can be photographed without being a place to visit. Preserve this disagreement with an earlier check for no roles at all on a season. Using WordNet file domains and competing definitions was more selective than removing all ambiguous animal readings, which lost *el loro* among others. Triage the explicitly unsupported sense. No sibling edits. The three price failures in 129 new joins shared a single wrong assumption that a readable item is for sale. Require a physical object. Preserve frozen drafts via content digests. Added the actual editorial queue, reversible overlay and cost replay, an offline projection and a different partner turn with no cue. Next clean replay, final review and newer sibling comparison. Commands from root with REUSE_DATA prepared
```sh
bash research/REUSE/repeat.sh "$REUSE_DATA/e"
bash research/REUSE/connect.sh "$COMPOSE" "$TUTOR" "$REUSE_DATA/join-e"
```

## F · after the second consumer

The larger sibling vocabulary covered previously blocked parenthetical glosses, including a human guide assigned to reading and music assigned to a place. A sense note now has priority over a generic head. New person, animal and building pairs checked independently of the main catalog. Keep soft context and do not create a photo use solely from a period qualifier. One outstanding French elision error belongs to the real sibling. Flag the outgoing draft for review, leave that checkout untouched. Replay the exact same sibling pair after repair, then the newer compatible snapshot, separately from the original fixtures. Include blind review of the actual frozen A and B drafts by digest. A current-surface replay alone would hide 12 French errors on the first 57 expansion.

Next clean run with the commands above in new output folders. Check the fixed 245 as well as newly sampled sibling outputs. Inspect unit cost, all skips, versioned rollback and README before handoff.

## Last sense check before handoff

The independent challenge continued on 21 fresh sibling outputs. 16 ordinary, three odd, one meaning failure and one uncertain. Both *la Iglesia católica* and *la iglesia* resolve to the same dictionary building. Case had been lost before evaluation. Check raw case in both languages, request review on proper institutions and unresolved French referents. Keep the common building, retest on a university and neighbourhood library. Both read-only sibling pairs now omit the failed institutional use and preserve the legitimate new readings. The known French elision failure remains a COMPOSE handoff. One replacement about a mosque was checked locally, outside the blind totals.

</details>
