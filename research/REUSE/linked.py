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
    for h, c, t in sample(Path(sys.argv[1])):
        print(h, c["es"], c["fr"], t["es"], t["fr"], sep="\t")
        totals[existing.get(h, "unseen")] += 1
    print(totals, file=sys.stderr)
