"""Use the literal frozen ES/FR drafts from inspect_batch, without re-realizing them."""

import csv
import json
from pathlib import Path
import sys
from measure import HERE, digest, reviewed
from turns import code
from inspect_batch import fresh


def chronology(inputs):
    for folder in inputs:
        rows = list(map(json.loads, open(folder / "raw")))
        cards = {digest(r): r for r in rows}
        stage = rows[-1]["stage"]
        stems = {digest(c) for c in fresh(rows, stage)}
        with (folder / "tasks.tsv").open() as file:
            for key, role, mode, es, fr in csv.reader(file, delimiter="\t"):
                yield (
                    stage,
                    key,
                    role,
                    mode,
                    key in stems,
                    code(dict(es=es, fr=fr)),
                    es,
                    fr,
                    cards[key],
                )


def judgments():
    return {
        k: v
        for path in (HERE / "audit").glob("turns*.tsv")
        for k, v in csv.reader(path.open(), delimiter="\t")
    }


if __name__ == "__main__":
    labels = judgments()
    dest = HERE / "audit/chronology.tsv"
    if len(sys.argv) > 1:
        with dest.open("w") as file:
            for s, k, r, m, n, h, es, fr, c in chronology(map(Path, sys.argv[1:])):
                print(s, k, r, m, int(n), h, sep="\t", file=file)
                if h not in labels:
                    print(h, c["es"], c["fr"], es, fr, sep="\t")
    else:
        from collections import Counter, defaultdict
        from outcomes import table

        scores = defaultdict(Counter)
        gold = reviewed()
        for s, k, r, m, n, h in csv.reader(dest.open(), delimiter="\t"):
            for stratum in ["all", "strict"] if int(n) else ["all"]:
                cell = scores[s, stratum]
                cell[labels.get(h, "unseen")] += 1
                cell["emitted"] += 1
                cell["roleMatched"] += int(r in gold[k])
                cell["usable"] += int(r in gold[k] and labels.get(h) in ("ok", "odd"))
        table(HERE / "evidence/chronology.tsv", ["stage", "stratum"], scores)
