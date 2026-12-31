# Continue from an intention

This is the independent TUTOR continuity study. Use this directory's entry points on the shared publication branch. Development started in a new checkout of 930aef42650fbf4f6c2f3815f09908f5a47fb6be. Other experiments were already being published to the requested branch. Their files, including the top-level adapter, were left intact.

## Try it

Use Node 24 from the repository root. No installation or network is needed. This is a synthetic research profile. Keep the optional local path disposable. Closing and reopening the same file resumes the pending question. No transcript, microphone, production state, points or mastery flag.

```sh
node research/TUTOR/continuity/play.mjs /tmp/ruleta-synthetic.json
```

Try `/sport` for preparation and press Enter to see each new part. Type `/essai` to try the conversation directly. With a fresh profile, `/essai` opens the rainy outing. Try this reply with one error.

> Si mañana llueve, me voy a poner las botas rojas que compré ayer porque me gusta más que las negras.

Watch what is kept and what is requested. Try *Me gustan los guantes.* and finish the original reply with *gustan*. Use `/7` for a week, `?` to reveal, `/bilan` to see evidence, `/passé` for four preterite forms, `/suite` to leave the detour, `/annuler` to withdraw a submission and `/fin` to save and exit. Spoken mode is speak-then-type. The speaker can practise quietly at the same level. The text comparator handles declared models and alternatives. Unexpected Spanish gets clarification. COMPOSE owns broader interpretation.

## Reproduce

Use a fresh output directory. Python 3.11+ and Node 24 suffice for the ordinary run. The wrapper invokes the stock transfer and depth programs, with an isolated path to this adapter and generated evidence in the selected directory. The original app selection, split comparison, simulated learners, 63 separate starts, old tests and two stages of independent attacks are included. Use `--smoke` to omit the longest studies. Inspect `history.json`, `late.json`, `topics.json`, `measures.csv`, `depth.log`, the stage traces and `run.json`. The optional inputs below are needed to reproduce the additional comparison arms.

```sh
python3 -B research/TUTOR/continuity/replay.py --out /tmp/ruleta-replay
python3 -B research/scale/depth.py TUTOR --file /tmp/ruleta-replay/coverage.jsonl --observations /tmp/ruleta-replay/observations.json
python3 -B research/scale/transfer.py TUTOR --stage 63 --tutor /tmp/ruleta-replay/adapter
```

For the optional external scheduler, use the repo's existing integrity lock in a disposable directory. The setup needs the free npm registry or a populated cache. The tutor never loads this dependency. The comparator alone reads FSRS_URL.

```sh
trial=$(mktemp -d)
cp scripts/research/revisit/package*.json "$trial/"
(cd "$trial" && npm ci --ignore-scripts --no-audit --no-fund)
export FSRS_URL="file://$trial/node_modules/ts-fsrs/dist/index.mjs"
python3 -B research/TUTOR/continuity/replay.py --out "$trial/output"
```

The first-round exports are embedded and kept constant. With those git objects present, compare `python3 -B research/TUTOR/continuity/freeze.py` to frozen.json. Only the optional live check executes reviewed sibling source. COMPOSE was 66bd292dcad930950fbfd71c8f06dfd3a5fd3072. REUSE was ba0b2d89277e07900f4116c414638016ad2a7ef9, using that build's prepared offline data, environment and Lexique TSV. Substitute your own paths. Keep the private data cache outside the repo.

```sh
export REUSE_DATA=/path/to/prepared/offline/data
export REUSE_PYTHON=/path/to/reuse/environment/bin/python
python3 -B research/TUTOR/continuity/replay.py --out /tmp/ruleta-chain \
  --siblings /path/to/compose /path/to/reuse --lexique "$REUSE_DATA/fr.tsv"
```

## Call from another component

```js
import {course,readRows} from './research/TUTOR/continuity/bank.mjs'
import {start,next,submit,save,restore,observe} from './research/TUTOR/continuity/tutor.mjs'
const b=course(readRows('/tmp/ruleta-replay/63/cards.jsonl'))
let s=start()
const p=next(s,b,1)
const t=b.tasks.get(p.task)
console.log(t.opening,t.cue,p.reason,p.help.length?t.model:'')
s=restore(save(s))
const changes=submit(s,b,p.id,observe(t,t.model))
console.log(changes,next(s,b,2))
```

The first introduction is intentionally shown. The example cannot earn independent credit. Call next with integer study dates, or pass the policy name `economy` and seconds left as its fourth and fifth arguments. Inspect stop before dereferencing task. Use the same immutable task IDs across restoration. Use `choose` with learner-selected keys and a count, `intent` with a specific exchange, `exit`, `reveal`, `abandon` and `revise` as in check.mjs. An observation carries a trusted task binding, message, evidence dictionary, optional confidence and help. IDs in evidence are decision keys. Key-bound marks are independent, shown, miss, bypassed, probe or unknown. Rejected or unknown readings cannot establish a new recall. For examples of consuming external task IDs, supplies, choice of referent and interpretation see live.mjs. For an app integration, bind observations to issued attempts and freeze supplied spans in the producer. Never trust user-authored scores.

Production sequencing, dialect judgment, free language interpretation, profile migrations and any plan awards remain outside this experiment. See [findings](RESULTS.md) and the [pre-test journal](BUILD-STATUS.md).
