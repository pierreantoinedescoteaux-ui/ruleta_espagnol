"""Sample actual sibling drafts. One per topic and action, separate unaudited cases."""

from collections import Counter
import csv, json, sys
from pathlib import Path
from measure import HERE, digest, reviewed
from turns import code


def sample(folder):
    cards = {c["key"]: c for c in map(json.loads, open(folder / "raw"))}
    gold = reviewed()
    seen = Counter()
    tasks = sorted(map(json.loads, open(folder / "inferred-edges.jsonl")), key=code)
    for t in tasks:
        c = cards[t["keys"][0]]
        group = c["topics"][0], t["meaning"]["action"]
        counts = seen[group]
        new = digest(c) not in gold
        if (new and counts == 0) or (c["stage"] >= 57 and counts < 4):
            seen[group] += 1
            yield code(t), c, t


if __name__ == "__main__":
    totals = Counter()
    labels = HERE / "audit/linked.tsv"
    existing = (
        dict(csv.reader(labels.open(), delimiter="\t")) if labels.exists() else {}
    )
    fresh = dict(csv.reader((HERE / "audit/linked-fresh.tsv").open(), delimiter="\t"))
    combined = existing | fresh
    for h, c, t in sample(Path(sys.argv[1])):
        print(h, c["es"], c["fr"], t["es"], t["fr"], sep="\t")
        totals[combined.get(h, "unseen")] += 1
    print(totals, file=sys.stderr)
    # Compare the entire output to the fixed blind sample as well as drawing a
    # refreshed sample. A missing hash is retired, never an automatic repair.
    import re

    folder = Path(sys.argv[1])
    rows = list(map(json.loads, open(folder / "inferred-edges.jsonl")))
    retained = {code(t) for t in rows} & existing.keys()
    flags = [
        t for t in rows if re.search(r"\b(?:de [aeiouéèêâîôûœ]|[Ss]i ils? )", t["fr"])
    ]
    info = dict(
        fixed=Counter(existing.values()),
        fresh=Counter(fresh.values()),
        freshSurviving=Counter(fresh[code(t)] for t in rows if code(t) in fresh),
        surviving=Counter(existing[k] for k in retained),
        removed=Counter(existing[k] for k in existing.keys() - retained),
        regenerated=totals,
        elisionAlerts=len(flags),
    )
    (folder / "linked.json").write_text(
        json.dumps(info, indent=2, sort_keys=True) + "\n"
    )
    with (folder / "inspect.jsonl").open("w") as file:
        for t in flags:
            print(json.dumps(t, ensure_ascii=False), file=file)
