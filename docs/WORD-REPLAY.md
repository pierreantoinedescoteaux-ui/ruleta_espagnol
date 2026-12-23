# Replaying the word and sentence comparison

For category additions use the [external frequency and dictionary replay](CATEGORY-WAVE.md#reproduce-the-run). Rebuild the five local inputs only when changing the baseline. The offline checks use the small reviewed manifest.

[Visual report](WORD-PIPELINE.md) · [Aggregate counters](word-pipeline.json) · [Previous 5,000](SCALE-TRIAL.md)

## Fast checks after a change

Run from this checkout. These checks use no hosted service, model or external dataset.

```sh
python3 -B tests/production_trial_test.py
python3 -B tests/wave_test.py
python3 -B scripts/word_map.py --check
node --test tests/study-lessons.test.mjs
```

A French cue could collide with an earlier card that came **later** in list order. The retry now reserves every previous cue before processing alternatives. [Fixtures](../tests/wave_test.py) also cover reverse lookup, conflicting readings, gender, accents, an incidental topic mention, competing lessons, and an available word with no example. The checkpoint runs these tests and compares generated diagrams with the checked-in copies.

## Repeat the offline experiment

1. Start with the [original setup and commands](SCALE-REPLAY.md) through the alignment pass. Use the same external work locations, versioned data and pinned model. Use the location of ELELex.tsv as the first argument if it lives separately. Keep the 1.51.0 catalog for this comparison. Do not substitute an updated dictionary archive when a hash changes.
2. Fetch [FreeDict source archives](https://download.freedict.org/dictionaries/) and [MUSE bilingual lists](https://github.com/facebookresearch/MUSE#ground-truth-bilingual-dictionaries). These are for offline comparison. Check terms, source dependencies and attribution separately before distributing any entries. The script validates both directions. MUSE files at the live URL can change.
3. Reuse cached translations for the fixed list. Use new external output directories for every scoring run. No personal data, source rows, model weights or generated cards belong in Git.

```sh
set -e
mkdir -p "$work/extra"
for lang in spa-fra fra-spa
do
  curl -fsSL "https://download.freedict.org/dictionaries/$lang/2026.12.07/freedict-$lang-2026.12.07.src.tar.xz" -o "$work/extra/$lang.xz"
done
for lang in es-fr fr-es
do
  curl -fsSL "https://dl.fbaipublicfiles.com/arrival/dictionaries/$lang.txt" -o "$work/extra/$lang.txt"
done
lex="$sources/ELELex.tsv"
"$py" -B scripts/wave_trial.py "$lex" "$sources" "$dir" "$work/first" \
  --model "$work/mt" --previous "$work/mt.json" --out "$work/retry.json"
for run in expanded repeated
do
  "$py" -B scripts/wave_trial.py "$lex" "$sources" "$dir" "$work/first" \
    --model "$work/mt" --cache "$work/retry.json" --signals "$work/review.jsonl" --out "$work/$run"
  "$py" -B scripts/wave_evidence.py "$work/extra" "$lex" "$dir" "$work/first" \
    "$work/$run" "$sources" "$work/mt.json" "$work/report-$run"
done
cmp "$work/expanded/queue.jsonl" "$work/repeated/queue.jsonl"
cmp "$work/report-expanded/aggregate.json" "$work/report-repeated/aggregate.json"
diff -u docs/word-pipeline.json "$work/report-expanded/aggregate.json"
```

- [Second example](../scripts/wave_trial.py) skips the old Spanish sentence after tokenization. Only previously held targets with an example-related reason can change. It reuses the original 1,137 alignments and checks the new ones locally. The 1,892 uncached strings took 78.6 seconds including selection and cache preparation on this CPU. Timing excludes previous model preparation, scoring, source downloads and language review.
- [Checking evidence](../scripts/wave_evidence.py) produces private files for basic prompts, reverse answers, unmatched historical labels and proposed topics. The reverse check requires the Spanish word to appear in the actual French-to-Spanish source within the same word class. It never treats alternate answers as errors by default.
- [Notebook simulation](../scripts/wave-practice.mjs) checks the real scheduling and save code with disposable progress. The [separate sentence trial](../scripts/scale-trial.mjs) and [compiler](../scripts/bulk-trial.mjs) retained all 2,040 existing identities. Of 1,233 sentence drafts, 1,228 had an identifiable exercise slot and 49 shared a French prompt with an existing card. Those flags can overlap.
- For the spot check, separate word-only rows by the single-label rule, sort each group by SHA-256 of UTF-8 `spot-v1:` followed by the Spanish headword, and read the first 40 pairs in each. Read every newly mapped draft. This is exploratory review, with no accuracy estimate.
- The measured queue and aggregate counters reproduced byte for byte on rerun. Run time varies. Compare content hashes and normalized counts, excluding timings.

## Maintain the report

When a source, ranking rule, model or course snapshot changes, record what changed and retain the earlier benchmark. Verify the ordered sample hash before comparing counts. For a new baseline, update the sample description, date, version, source list, measurements and examples together. Review the diff before copying only the aggregate counters. Then use the following commands.

```sh
cp "$work/report-expanded/aggregate.json" docs/word-pipeline.json
python3 -B scripts/word_map.py
python3 -B scripts/word_map.py --check
python3 -B scripts/checkpoint.py --check
```

The [diagram generator](../scripts/word_map.py) checks both totals, overlapping groups, next actions, recovered counts and graphic freshness. A reviewer still needs to verify the prose and language judgments. A new run must never publish candidate data or alter the course.

## Compare edited and automatic versions

Run [the cause audit](../scripts/cue_audit.py) against the same earlier and later caches. The first reason from the original bilingual pairs stays available for comparison. The audit records the outcome of each translated alternative separately. Multiple WordNet links can describe related meanings. A missing link is a lack of evidence.

```sh
"$py" -B scripts/cue_audit.py "$work/expanded/queue.jsonl" "$lex" "$sources" "$dir" \
  "$work/mt.json" "$work/retry.json" "$work/report-expanded" "$work/attempts.jsonl" > "$work/causes.json"
diff -u docs/word-causes.json "$work/causes.json"
"$py" -B scripts/paired_trial.py "$work/mt.json" "$work/expanded/queue.jsonl" \
  "$work/masked" --followup "$work/attempts.fallback.jsonl"
```

[The matched design](../scripts/paired_trial.py) uses fixed Spanish material. Source identity and order are hidden from readers. Each receives only their own TSV. East and West were two separate GPT-6 Luna sessions. North, added for the sensitivity check, used GPT-6.2 Sol. For the second round, give only the additional West and North file to each matching reader.

Each row contains the ID, Spanish target and Spanish sentence, then one or two French cue and sentence pairs. Return the ID followed by one two-letter grade for each version in the order shown. The first letter grades the cue for its intended meaning and naturalness. The second grades the complete translation for grammar, fidelity and illustration of the target. Use Y for usable and N for needs editing. Ignore harmless variants, punctuation and optional articles. Preserve row order. Save each result as the same name with a .txt extension. The scorer rejects malformed scores, changed inputs, missing rows and inconsistent grading of identical versions. Correct formatting before scoring.

```sh
"$py" -B scripts/paired_trial.py "$work/mt.json" "$work/expanded/queue.jsonl" \
  "$work/masked" --followup "$work/attempts.fallback.jsonl" --score
```

Compare against [the dated reader totals](word-comparison.json). The original two-reader results use the Both suffix, the three-reader results use Majority and Unanimous. Calibrated means both readers who got every control right. Readers can disagree across runs. Do not promote an entry based on a vote. The separate 50-row diagnostic review of initial wording failures exposed a reporting problem. It was superseded by the full cause audit because a reviewer could mislabel a different sense as a synonym.

## Trace or withdraw a batch

```sh
node scripts/import-trace.mjs --lookup 'la exmujer'
node scripts/import-trace.mjs --simulate < "$work/attempts.fallback.jsonl"
node scripts/sense-links.mjs
```

[The lookup](../scripts/import-trace.mjs) indexes 573 additions from the two 1.51 sources plus 23 in `ritmo-152-lost-property`. Try `node scripts/import-trace.mjs --lookup robar`. Only new meanings enter that batch. The six reused cards keep their keys and prior origin. Cards preceding the tracked sources may have no index entry. The two 1.51 IDs are retrospective and cannot reconstruct editing time. Staged trial rows keep source sentence ID, author, method, model revision and import ID separate from the learner’s key.

The simulation loaded 437 bilingual cards into a disposable notebook and found 437 exercise slots. It withdrew the 414 initial examples, kept the 23 later ones, exported and restored the notebook, then reintroduced the original batch. All review records survived. All 2,040 existing catalog keys stayed unchanged. It rejects unknown batches and duplicate staged identities. There is no deletion control on the phone. A published rollback that changes positions or shared identities still needs a migration, a dependency check and a tested prior save.

[The synonym check](../scripts/sense-links.mjs) compares French spelling with meaning and context on 15 hand-picked cases. That comparison stays offline. The [1.52 grading rules](../js/phrase-variants.js) implement the reviewed subset separately. Run `node --test tests/import-check.test.mjs` for the actual recall, full sentence, dialogue and progress paths. Keep the historical 1.51 benchmark separate.

**Does a rule apply to earlier drafts?** To measure direct reuse, pass the unchanged cue and target to the app. Compare only with other Spanish choices on that same row. Keep the 1.51 candidate set fixed and run this from the version whose grading rules you want to check. No new translation run is required.

```sh
node --input-type=module - "$work/report-expanded/reverse.jsonl" <<'JS'
import {readFileSync} from 'node:fs';
import {variants} from './js/phrase-variants.js';
const rows=readFileSync(process.argv[2],'utf8').trim().split('\n').map(s=>JSON.parse(s))
  .filter(r=>r.status==='several');
const matched=rows.filter(r=>variants(r.word,r.gloss).some(x=>x!==r.word && r.choices.includes(x)));
console.log({ambiguous:rows.length,withReviewedAlternative:matched.length});
JS
```

## Compare accepted answers

Use a trusted earlier checkout or archive. Keep the current card list fixed while changing only the rule module. Review the printed changes for language fit. The script also plays all current standalone alternatives through recall, backup and restore to check which form received credit.

```sh
prior=$(mktemp -d)
git archive a378ce8 js | tar -x -C "$prior"
node scripts/sense-links.mjs --compare "$prior/js/phrase-variants.js"
```

Against 1.52.0, eight prompts gained 11 alternatives and none lost one. All 40 standalone alternatives in 1.53.0 passed the credit check. This comparison counts a pair in both directions if each word is a prompt. The [lesson tests](../tests/study-lessons.test.mjs) check sentences and disallowed meanings separately.

## Check an imported lesson

The 1.53.0 trial adds two independent batches, `ritmo-153-theme-61` and `ritmo-153-theme-62`. Use the saved **1.51** report from the experiment above. Rebuilding the current lessons only requires the repository. The private report is needed to verify the historical match.

```sh
node scripts/lesson-source.mjs "$work/report-expanded/basic.jsonl"
node scripts/import-trace.mjs --lookup 'el itinerario'
node --input-type=module - "$work/report-expanded/reverse.jsonl" <<'JS'
import {readFileSync} from 'node:fs';
import {studyRow} from './scripts/lesson-source.mjs';
import {variants} from './js/phrase-variants.js';
const rows=readFileSync(process.argv[2],'utf8').trim().split('\n').map(s=>JSON.parse(s));
const selected=JSON.parse(readFileSync('data/visits-support.json')).flatMap(b=>b.fromStudy);
const counts={ambiguous:0,matched:0};
for(const row of selected){
  const [lemma,gloss]=row;
  const r=rows.find(r=>r.status==='several' && r.word===lemma && r.gloss===gloss);
  if(!r)continue;
  counts.ambiguous++;
  const [es,fr]=studyRow(row);
  const approved=variants(es,fr).map(v=>v.replace(/^(el|la) /,'')).filter(v=>r.choices.includes(v));
  if(approved.length)counts.matched++;
  console.log(lemma,gloss,approved);
}
console.log(counts);
JS
```

Expected for these lessons — 16 verified source pairs per batch. A different class, gender or duplicate source match fails verification. The second comparison uses the French cue and Spanish article that actually reach the learner. Nine selected pairs had multiple candidates, three with a reviewed alternative from that row. The earlier unchanged-label check answers a different question. Only one of the 251 ambiguous raw labels directly matched an alternative in this build.
