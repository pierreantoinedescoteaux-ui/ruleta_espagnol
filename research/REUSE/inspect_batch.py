"""Re-score a saved first prediction file with later independent evaluation labels."""

import json
import sys
from pathlib import Path
from measure import digest, evaluate
from tasks import emit
from signals import strip_article, clean
import re


def roots(c):
    # Conservative lexical exclusion. Also drop shared content stems within phrases.
    return {
        w[:5]
        for lang in ("es", "fr")
        for w in re.findall(r"\w+", strip_article(clean(c[lang])))
        if len(w) >= 4
        and w
        not in ("para", "avec", "sans", "dans", "pour", "cette", "quel", "être", "casa")
    }


def fresh(rows, stage):
    old = set().union(*(roots(c) for c in rows if c["stage"] < stage))
    return [
        c
        for c in rows
        if c["stage"] == stage and not c["overlap"] and roots(c) and not roots(c) & old
    ]


if __name__ == "__main__":
    path = Path(sys.argv[1])
    rows = list(map(json.loads, open(path / "raw")))
    stage = rows[-1]["stage"]
    snapshot = json.loads((path / "index").read_text())
    new = [r for r in rows if r["stage"] == stage]
    selected = fresh(rows, stage)
    for label, subset in [("new", new), ("strict", selected)]:
        stats, misses = evaluate(subset, snapshot, path / label)
        print(label, len(subset), stats["hybrid"]["all"])
        if label == "new":
            print((path / "new/methods.tsv").read_text().splitlines()[0])
            for line in (path / "new/methods.tsv").read_text().splitlines()[1::2]:
                print(line)
            labels = {digest(c): c["es"] for c in subset}
            for _, k, miss, extra, why, level in misses:
                print(labels[k], miss, extra, why, level)
    with (path / "tasks.tsv").open("w") as f:
        for c in new:
            fact = snapshot["index"][c["key"]]
            for t in emit(fact):
                if "es" in t:
                    print(
                        digest(c),
                        t["role"],
                        t["mode"],
                        t["es"],
                        t["fr"],
                        sep="\t",
                        file=f,
                    )
