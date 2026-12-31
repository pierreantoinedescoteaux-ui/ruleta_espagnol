"""Evaluation only. The compiler and task consumer do not import this module."""

from collections import Counter, defaultdict
import csv
import hashlib
import json
from pathlib import Path
import sys
from engine import infer, build, HERE
from frames import bind, FRAMES
from tasks import request, emit


def digest(card):
    return hashlib.sha256((card["es"] + "\t" + card["fr"]).encode()).hexdigest()[:16]


def reviewed():
    out = {}
    for path in sorted((HERE / "audit").glob("gold*.tsv")):
        for line in path.read_text().splitlines():
            fields = line.split("\t")
            if len(fields) == 3:
                es, fr, roles = fields
                key = digest(dict(es=es, fr=fr))
            else:
                key, roles = fields
            if key in out:
                raise ValueError("duplicate assessment " + key)
            out[key] = set(roles.split()) - {"-"}
            assert out[key] <= FRAMES.keys() | {"color"}
    return out


TOPIC = {
    "wear": "Vêtements et boutiques",
    "ride": "Dans les transports",
    "eat": "Au marché",
    "duration": "Heure et durée",
    "color": "Les couleurs",
    "drink": "Au café",
    "read": "En classe",
    "talk": "Mon quartier et mes proches",
    "pain": "Le corps en mouvement",
    "photograph": "Animaux de Colombie",
    "visit": "Les services en ville",
    "activity": "Les verbes de A à Z",
    "carry": "Objets perdus",
}
METHODS = [
    "trusted",
    "missing",
    "corrupt",
    "masked",
    "topic",
    "lookup",
    "corpus",
    "graph",
    "embedding",
    "trained",
    "withoutVectors",
    "withoutGraph",
    "withoutLookup",
    "broad",
    "strict",
    "withoutGloss",
    "hybrid",
]


def substitute(f, c, gold, method):
    if method == "hybrid":
        return f
    if method not in ("trusted", "missing", "corrupt", "masked", "topic"):
        return infer(c, f["evidence"], method)
    labels = gold
    if method == "topic":
        labels = {k for k, v in TOPIC.items() if v in c["topics"]}
    if method == "missing":
        labels = set()
    if method == "corrupt":
        labels = {"drink"} if "drink" not in gold else {"talk"}
    changed = bind(dict(f, roles={k: True for k in labels}, kind=None, source=method))
    if method == "masked":
        for edge in changed["edges"].values():
            edge.pop("reason")
    return changed


def account(f, truth):
    out = Counter()
    roles = defaultdict(Counter)
    for r in {r for r, v in f["roles"].items() if v} | truth:
        want = r in truth
        got = f["roles"].get(r) is True
        if not want and not got:
            continue
        label = "tp" if want and got else "fp" if got else "fn"
        out[label] += 1
        roles[r][label] += 1
        if r not in FRAMES:
            continue
        for mode in ("plan", "desire"):
            task = request(f, r, mode)
            if "skip" in task:
                if want:
                    field = "blocked." + task["skip"]
                    out[field] += 1
                    roles[r][field] += 1
            else:
                field = "matched" if want else "broken"
                out[field] += 1
                roles[r][field] += 1
    return out, roles


def evaluate(rows, snapshot, dest, methods=METHODS):
    gold = reviewed()
    stats = defaultdict(lambda: defaultdict(Counter))
    byrole = defaultdict(Counter)
    bytopic = defaultdict(Counter)
    failures = []
    for c in rows:
        f = snapshot["index"][c["key"]]
        topic = c["topics"][0]
        stage = c["stage"]
        pop = bytopic[stage, topic, "inventory"]
        pop["keys"] += 1
        pop["offered"] += len(f["edges"])
        for task in emit(f):
            pop["skipped." + task["skip"] if "skip" in task else "drafts"] += 1
        key = digest(c)
        if key not in gold:
            continue
        truth = gold[key]
        for method in methods:
            current = substitute(f, c, truth, method)
            score, roles = account(current, truth)
            score.update(
                keys=1,
                conflict=int(
                    len({*f["evidence"].get("wn3", {}).get("senses", {})}) > 1
                ),
            )
            for bucket in [stage, "all"]:
                stats[method][bucket].update(score)
            bytopic[stage, topic, method].update(score)
            for r, counts in roles.items():
                byrole[stage, method, r].update(counts)
            if method == "hybrid":
                got = {r for r, v in f["roles"].items() if v}
                if truth != got:
                    failures.append(
                        [
                            stage,
                            key,
                            sorted(truth - got),
                            sorted(got - truth),
                            f["source"].split("@")[0],
                            f["reliability"],
                        ]
                    )
    dest.mkdir(exist_ok=True, parents=True)
    for name, cols, table in [
        ("topics", ["batch", "topic", "method"], bytopic),
        ("roles", ["batch", "method", "role"], byrole),
    ]:
        fields = sorted({k for row in table.values() for k in row})
        with (dest / (name + ".tsv")).open("w") as file:
            out = csv.writer(file, delimiter="\t", lineterminator="\n")
            out.writerow(cols + fields)
            for k, v in sorted(table.items()):
                out.writerow([*k, *(v[x] for x in fields)])
    with (dest / "methods.tsv").open("w") as file:
        out = csv.writer(file, delimiter="\t", lineterminator="\n")
        fields = sorted(
            {k for group in stats.values() for row in group.values() for k in row}
        )
        out.writerow(["method", "batch"] + fields)
        for method, group in stats.items():
            for stage, row in group.items():
                out.writerow([method, stage] + [row[k] for k in fields])
    (dest / "misses.json").write_text(
        json.dumps(failures, ensure_ascii=False, indent=1) + "\n"
    )
    return stats, failures


if __name__ == "__main__":
    rows = list(map(json.loads, open(sys.argv[1])))
    snapshot, n = build(rows)
    stats, misses = evaluate(rows, snapshot, Path(sys.argv[2]))
    labels = {digest(c): c["es"] for c in rows}
    for s, k, miss, extra, why, level in misses:
        print(s, labels[k], miss, extra, why, level)
