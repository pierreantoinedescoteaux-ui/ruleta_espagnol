# Rechecking earlier open-source leads

Use a disposable copy for npm and Python dependencies. Run from the Ruleta root with Python 3.12 and Node 24.22.3. The tests read public course data and use an in-memory synthetic verb record. Neither test changes the app, grades a learner or requires a remote service after installation.

```sh
root="$PWD"
trial=$(mktemp -d)
cp scripts/research/revisit/{schedule.mjs,package.json,package-lock.json} "$trial/"
(cd "$trial" && npm ci --ignore-scripts --no-audit --no-fund &&
 TZ=UTC node --permission --allow-fs-read="$trial" --allow-fs-read="$root/js" schedule.mjs "$root")
python3 -m pip install --only-binary=:all: --target="$trial/py" -r scripts/research/revisit/requirements.txt
PYTHONPATH="$trial/py" python3 -B scripts/research/revisit/frequency.py
```

## Word coverage

[Wordfreq 3.1.1](https://github.com/rspeer/wordfreq#license) uses multiple sources. Its code and data have separate licenses. Keep the data local. The script mirrors Ruleta's label normalization at commit 9af20ac and calls the app's actual rank lookup. It reports aggregate coverage and sample course labels. A direct match still combines senses.

Out of 2,520 cards, 1,710 already have a subtitle rank. Of 810 gaps, 47 have direct matches including *arepa*, *parcero* and *trancón*. Trimming punctuation suggests three more candidates for review. 759 multiword labels and four single tokens lack exact entries before that change. Every multiword label gets a positive estimate, but so does *hora qué a*. The estimate alone cannot establish how often a phrase occurs or whether it is valid. Compare exact phrase counts in licensed conversations next. Keep the sources distinct.

## Review intervals

[ts-fsrs 6.0.1](https://github.com/open-spaced-repetition/ts-fsrs) is MIT licensed and its locked dependency srs-kit is BSD-3-Clause. Compare the actual verb grade function in js/store.js with two presets on ten fixed event histories. Target retention 0.9, 120-day cap, fuzz disabled. For the direct comparison, map grades 0–3 to Again, Hard, Good and Easy. This is a deliberately naive mapping. The guarded experiment withholds assisted successes and same-day corrections from the long-term scheduler and maps a first Easy to Good. It uses UTC days and leaves short-term recovery to a separate practice queue.

| Synthetic event | Current verb delay | FSRS-6 direct | FSRS-7 direct | FSRS-7 guarded |
|---|---|---|---|---|
| First Easy | 4 days | 8 days | 53.87 days | 4.78 days |
| Easy again after four days | 10.2 days | 42 days | 108.26 days | 50.23 days |
| First Easy with help | 10 minutes | 8 days | 53.87 days | No memory rating |
| Miss then correct after ten minutes | 4 days | 1 day | 1 day | Still overdue |

These are suggested delays from each event. Histories use identical times even if a scheduler would have asked later. The guarded policy still leaves overdue cards and could cause loops if used without a separate queue. No comparison here measures recall, review workload over time or optimal learning. Test the mapping, same-day recovery, learner overrides and actual workload before considering adoption. Preserve the current production policy in the meantime.
