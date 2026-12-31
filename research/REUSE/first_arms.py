"""Compare the old consumers on the old inputs. Run once per trusted archive.

Provide its root and the first expansion directory from that revision.
The digest-only packet can be rescored without old code or model weights.
"""

import csv
from collections import Counter, defaultdict
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent


def recover(archive, folder):
    # This process uses only the indicated historical implementation.
    sys.path.insert(0, str(archive / "research/REUSE"))
    from measure import digest, substitute, emit

    rows = list(map(json.loads, open(folder / "raw")))
    stage = rows[-1]["stage"]
    roles = dict(
        csv.reader((HERE / "audit" / f"gold{stage}.tsv").open(), delimiter="\t")
    )
    state = json.loads((folder / "index").read_text())["index"]
    original = {
        (k, r, m, h)
        for s, k, r, m, n, h in csv.reader(
            (HERE / "audit/chronology.tsv").open(), delimiter="\t"
        )
        if int(s) == stage
    }
    replay = set()
    for method in ("trusted", "lookup", "hybrid"):
        for c in rows:
            if c["stage"] != stage:
                continue
            key = digest(c)
            gold = set(roles[key].split()) - {"-"}
            f = substitute(state[c["key"]], c, gold, method)
            for t in emit(f):
                if "es" not in t:
                    continue
                use = key, t["role"], t["mode"], digest(t)
                if method == "hybrid":
                    replay.add(use)
                else:
                    print(stage, method, *use, sep="\t")
    assert replay == original


def compare():
    from history import judgments
    from measure import reviewed
    from outcomes import table

    labels = judgments()
    roles = reviewed()
    scores = defaultdict(Counter)
    usable = defaultdict(set)
    with (HERE / "audit/chronology.tsv").open() as stream:
        rows = [
            (s, "hybrid", k, r, m, h)
            for s, k, r, m, n, h in csv.reader(stream, delimiter="\t")
        ]
    with (HERE / "audit/first-controls.tsv").open() as stream:
        rows.extend(csv.reader(stream, delimiter="\t"))
    for s, arm, k, r, m, h in rows:
        q = labels[h]
        group = s, arm
        scores[group][q] += 1
        scores[group]["emitted"] += 1
        if r in roles[k] and q in ("ok", "odd"):
            usable[group].add((k, r, m))
    for (s, arm), v in scores.items():
        good = usable[s, arm]
        v.update(
            usable=len(good),
            gained=len(good - usable[s, "lookup"]),
            lost=len(usable[s, "lookup"] - good),
            gap=len(usable[s, "trusted"] - good),
        )
    table(HERE / "evidence/first-arms.tsv", ["stage", "method"], scores)


if __name__ == "__main__":
    if len(sys.argv) > 1:
        recover(*map(Path, sys.argv[1:]))
    else:
        compare()
