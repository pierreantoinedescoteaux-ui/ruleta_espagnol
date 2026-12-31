# Offline REUSE · Build 2

Use this as a **drafting and review tool** for Spanish activities with French cues. A new bilingual sense can open several activities at once. It cannot attest learning, establish the only acceptable translation or assign credit. [Results, costs and limits](TRANSFER-RESULTS.md) · [experiment log](BUILD-STATUS.md) · [first study](REPORT.md).

## Build and replay

From the repository root on Linux x86-64 with Python 3.12 and venv, Node 24, curl, Bash, Git and libicu76 for the inherited quantity checks. Use a trusted external directory. Keep the shell variable for later runs.

```bash
export REUSE_DATA=$(mktemp -d)
bash research/REUSE/prepare.sh
run=$(mktemp -d)
bash research/REUSE/repeat.sh "$run"
py="$REUSE_DATA/env/bin/python"
tool=research/REUSE/index.py
"$py" -B "$tool" query "$run/63/index" wear rain
"$py" -B "$tool" tasks "$run/63/index" consult navigate
"$py" -B "$tool" diagnose "$run/63/index" levantarme
"$py" -B "$tool" related "$run/63/index"
env -u REUSE_DATA python3 -B "$tool" exchange "$run/runtime" entrenar drink thirst
```

The first preparation downloads checksum-pinned resources and installs wheels in a local virtual environment. It uses public hosts and no credentials. No model calls leave the build machine. Keep the cache private. The repeat command works disconnected and needs a **new** destination. It runs the actual shared adapters at 51, 57 and 63 after 5 and 20, rebuilds the index, exports relations.jsonl, checks rollback, replays blind challenges and regenerates coverage, regressions and final aggregate tables. It leaves full traces, costs, tasks and omissions outside Git. Historical freezes and sibling runs are separate.

`runtime` has the same plan and desire outputs with the raw evidence removed. Use the repository Python modules for queries. No model, database or Python package install is needed to run this projection. Morphological diagnosis also needs the local Node dictionary. Keep the full snapshot for editing. A new key is a new sense. Homographs with different glosses must have different keys. Reusing a key with a changed label invalidates its review.

## Add a unit

Use an authoritative JSONL inventory. The builder reads key, es and fr only. Here two raw pairs have no supplied roles, contexts or answers. Use your own clean directory for each exercise.

```bash
new=$(mktemp -d)
cp "$run/63/raw" "$new/raw"
cat >> "$new/raw" <<'CARDS'
{"key":"h01","es":"la brújula","fr":"la boussole"}
{"key":"h02","es":"el agua no potable","fr":"l’eau non potable"}
CARDS
"$py" -B "$tool" build "$new/raw" "$new/index" --previous "$run/63/index"
"$py" -B "$tool" tasks "$new/index" consult navigate
"$py" -B "$tool" review "$new/index" triage --previous "$run/63/index" > "$new/queue"
"$py" -B "$tool" export "$new/index" > "$new/relations"
"$py" -B "$tool" compact "$new/index" "$new/runtime"
```

The compass can be consulted when lost or taken on an excursion. The explicit warning prevents a drink suggestion. `tasks.precaution` can instead offer a negative plan. Predictions and rankings depend on both languages, sometimes only on an inferred head. Unknown fields do not prohibit an answer. Roles are limited to ordinary literal readings. `source` includes the rule revision, `evidence` carries graph offsets, top classes, definition scores and corpus counts where observed. `reliability` means structural, supported, draft or unknown. These are audit buckets, not probabilities. The graph and vector contributions may be correlated. `clarify` offers a reversible reading choice in ambiguous cases.

Queue policies sample one representative per role, source and class plus a deterministic tenth of keys, including omissions. `triage` adds draft uses and explicit uncertainties. `full` adds every offered sense. `recover` instead adds unoffered nouns where a permissive competing analysis would produce a task. Inspect all linked drafts together. One JSONL decision copies key, es, fr, source from the queue and adds role, value (true, false or null to withdraw) and reason. Save only actual editorial decisions. Apply to a fresh path with `"$py" -B "$tool" apply "$new/index" "$new/decisions" "$new/revised"`. Revert by pointing at the original file. Rebuilds take a complete inventory, so removing a row removes its uses. Version changes invalidate overlays. Feed verified overrides back through review. Similarity never authorizes a hard rejection.

For a smaller authoring machine, set a different external REUSE_DATA, run `REUSE_LIGHT=1 bash research/REUSE/prepare.sh`, then `python3 -B research/REUSE/index.py build "$run/63/raw" "$new/light" --method withoutVectors`. Keep that method on updates. For the shared test, set REUSE_LIGHT=1 on transfer.py too. For a local-only fallback leave REUSE_DATA unset. This last path relies on built-in rules, dictionary and forms, with much lower semantic reach. It is not the measured hybrid. No third-party weights, dictionary archives, example corpora or reusable cache are included here.

## Frozen and compatible inputs

The original COMPOSE and TUTOR pins predate the shared bridge. For a fixture check use these read-only files, obtained only if absent.

```bash
c=230fc70b51b831e005789a0ed1913bbdbdd20f4c
t=5ad88d92df52859d9c37c0ae65b0edb9f5ef22e8
git fetch --no-tags --depth 1 origin "$c"
git fetch --no-tags --depth 1 origin "$t"
git show "$c:research/COMPOSE/boundary.json" > "$run/compose.json"
git show "$t:research/TUTOR/cases.json" > "$run/tutor.json"
"$py" -B research/REUSE/frozen.py "$run/63" "$run/compose.json" "$run/tutor.json"
```

For an integration check, supply reviewed, compatible sibling archives as directories. Never execute unreviewed external code. The command invokes the real shared CONNECT and the richer edge consumer. Nothing is written to the sibling directories.

```bash
c=ffb03dac817cd196e23353ed670917b6dfaaded0
t=f58d1dfea0d4758e02d89c819ca433e53afba673
git fetch --no-tags --depth 1 origin "$c"
git fetch --no-tags --depth 1 origin "$t"
mkdir "$run/compose" "$run/tutor"
git archive "$c" js research/scale research/COMPOSE | tar -x -C "$run/compose"
git archive "$t" js research/scale research/TUTOR | tar -x -C "$run/tutor"
bash research/REUSE/connect.sh "$run/compose" "$run/tutor" "$run/connected"
```

Inspect connect.json, edges.json, linked.json, sample.tsv, inspect.jsonl and the actual trace. The elision scan flags suspect French output for review and never changes a sibling's scores. The full trace contains generated material. All practice histories are synthetic.
