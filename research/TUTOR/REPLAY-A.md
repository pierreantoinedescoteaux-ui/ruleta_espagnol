# Reproduce transfer A

The [continuation](CONTINUATION.md) adds the reviewed topic bank, live feed, corrected credit checks and later measurements. Use an empty output directory from the repository root. Tested with Node 24.22.3 and Python 3 on Linux. These experiments are isolated from app storage. Use only a new synthetic profile. The normal run needs no installed models, package manager or service.

```sh
T=research/TUTOR
out=$(mktemp -d)
sh "$T/verify-transfer.sh" "$out"
node "$T/play.mjs" "$out/learner.json" 63 "$T/workshop.jsonl"
```

Try `/atelier`, Enter, `que`, Enter, `bordar`, then *Debo bordar una flor.* The first presentation supplied the missing form. A same-day repetition cannot earn independence. Try `/jour` and `/atelier` again. Use `/préparer` for guided clothing, `/pluie` for direct entry, `/envie` or `/durée` to change intentions. `/passé` starts two past forms. `/retour` leaves review. `/silence` changes practice mode only, with no microphone or audio. `/indice` and `/aide` disclose help. `/sans` hides it and declines automatic support. `/annuler` rolls back the last submission. `/semaine` advances the synthetic date seven days. `/quitter` and the same command resume the profile. Unknown input stays ungraded. No typed answer is stored.

**Check the results.** The script verifies the common fixture, baseline, evaluator, app component tests, regressions, adversarial checks, new construction, transfer at 51, 57 and 63, the five catalog stages, depth and six-month text histories. It also answers an alternative and resumes a focused exercise through the CLI. Compare `$out/weeks.json`, `$out/s63/{traces.json,samples.jsonl,cross.json,transfer.json,timing.txt}` and `$out/play.log`. The scenario runner and predictions don't read expected answers. Rebuild the two checked-in depth inputs only with `sh research/TUTOR/export.sh`. That command also reports where the full traces were written.

For each reserve's first pass, clone this branch locally, detach at 44791f6 for 57 or bb15b6e for 63 in that disposable clone and run the following with the corresponding n. The raw comparison was independently regenerated from both commits and matches the hashes in evidence/first57.json and evidence/first63.json. Run snapshot.mjs from the current branch on the resulting directory. The raw material and downloaded resources stay outside the branch.

```sh
d=$(mktemp -d)
node research/TUTOR/census.mjs "$n" "$d"
python3 -B research/scale/transfer.py TUTOR --stage "$n" --out "$d/transfer.json"
```

## Controlled replays

```sh
T=research/TUTOR
out=$(mktemp -d)
node "$T/months.mjs" 63 16249 "$out/quick" quick
node "$T/months.mjs" 63 16249 "$out/offline" full
python3 -B "$T/summarize.py" "$out" "$out/offline"
```

For the full comparison with an external clock, install the repo's locked scheduler in a temporary directory from cache or npm. This download is optional. The actual tutor uses none of it.

```sh
root=$PWD
S=$(mktemp -d)
cp scripts/research/revisit/package*.json scripts/research/revisit/schedule.mjs "$S/"
(cd "$S" && npm ci --ignore-scripts --no-audit --no-fund --cache="$S/cache" && TZ=UTC node schedule.mjs "$root")
node "$T/months.mjs" 63 16249 "$out/all" full "$S"
python3 -B "$T/summarize.py" "$out" "$out/all"
POLICIES=protect,targeted node "$T/months.mjs" 63 89326 "$out/retest" quick
```

One JSON line per profile, response model, policy and budget. The CSV includes non-deterministic host timings. The profiles file includes per-family counters, encounters by first stage, sample decisions and monthly changes. The comparison uses the bank at 64f1afc. The subsequent optional importer and hidden-model guard exercise a distinct path.

## Read-only sibling checks

Inspect each named source before running its code. Execute from this repository. Fetch exact commits if missing. The two first-round pins stay fixed.

```sh
T=research/TUTOR
F=$(mktemp -d)
C0=230fc70b51b831e005789a0ed1913bbdbdd20f4c
R0=f1958f2eb1f87f2d309d238659fad35697a41e13
git fetch --no-tags origin "$C0" "$R0"
git archive "$C0" js research/COMPOSE | tar -x -C "$F"
git archive "$R0" research/REUSE/examples.json | tar -x -C "$F"
node "$T/frozen.mjs" "$F" > "$F/readings.json"
cmp "$T/evidence/frozen.json" "$F/readings.json"
```

For the later independent handoff, these are the pins used for evidence/connected.json, downstream.jsonl and gate.json. Use fresh directories and set REUSE_DATA to the optional build cache. Preparing it downloads offline reference data and a quantized model. The test uses the sibling's prescribed checksums. Omit preparation and use system Python for a deliberately incomplete dependency test.

```sh
C=$(mktemp -d)
R=$(mktemp -d)
X=$(mktemp -d)
C1=520722546506c5ab63314ec1b2bcf3cf5415f8f5
R1=5d734ebe1d534682acdd1b2012db5bd12a0a46d5
git fetch --no-tags origin "$C1" "$R1"
git archive "$C1" js research/scale research/COMPOSE | tar -x -C "$C"
git archive "$R1" js research/scale research/REUSE | tar -x -C "$R"
export REUSE_DATA=$(mktemp -d)
bash "$R/research/REUSE/prepare.sh"
"$REUSE_DATA/env/bin/python" -B research/scale/transfer.py CONNECT --stage 63 --reuse "$R" --compose "$C" --tutor . --out "$X/chain.json" > "$X/report.json"
node "$T/census.mjs" 63 "$X"
node "$T/downstream.mjs" "$X/chain.json" "$C" > "$X/downstream.jsonl"
node "$T/gate.mjs" "$X/samples.jsonl" "$X/chain.json" "$C" "$X/audited.jsonl" > "$X/gate.json"
node "$T/cost.mjs" "$X/samples.jsonl" > "$X/cost.json"
```

## Use the interface

```js
import {course} from './research/TUTOR/tasks.mjs'
import {catalog} from './research/TUTOR/catalog.mjs'
import {next, start, submit, restore, save} from './research/TUTOR/tutor.mjs'
import {present} from './research/TUTOR/present.mjs'
import {interpret, indexAnswers} from './research/TUTOR/conversation.mjs'
const bank = course(catalog(63))
const index = indexAnswers(bank)
const state = start()
const t = next(bank, state, 1)
present(bank, state, t, 1)
const [actual, reading] = interpret(index, t, '', [])
submit(state, actual, reading, 'synthetic-1', 1)
console.log(next(bank, restore(save(state)), 1).cue)
```

Keep models and scoring fields private to the exercise engine. Present just the opening, cue or teaching model, explanation and requested help. Call present on display even if the learner leaves, and disclose separately displayed feedback. Use a monotone day and a unique event ID. Use revise for an amended observation or undo. Focus takes a finite list of keys and back leaves that set. request selects an exercise for a decision and mission starts from the partner's goal. Extend with reviewed data as in workshop.jsonl. A rich COMPOSE consumer can call receive/consume in handoff.mjs on a task and aligned observation. Pass the attempted text transiently as the third argument to receive or last argument to consume for lexical validation. Keep the same key, supply the actual hints and register the corresponding tasks in the bank for return and later use. downstream.mjs is the executable consumer. No implicit app credit, storage migration or sibling activation.

Repeat the later handoff in separate archives with COMPOSE 11c3b45c758c9e8b17e8a3e80c78e1b5f397e74c and REUSE dfd8aef7dc6cc1d154b89084758ce78deacfbdc7 to regenerate the three files named refresh*. Reusing the prepared REUSE_DATA directory works for these two comparisons. All fetched trees are read-only inputs. No sibling code or external resources are included here.
