"""Portable aggregate evidence. Keep large draft files, timing and caches outside Git."""

from pathlib import Path
from collections import Counter
import csv, json, sys
from engine import HERE, LOOKUP, TYPES
from frames import FRAMES, SPECIAL
from language import FREE, REFLEX, PALETTE
from sources import ROOTS
from tasks import emit, related
from turns import code
from measure import digest, reviewed
from bridge import discover
import gzip


def write(root):
    p = root / "63"
    out = HERE / "evidence"
    rows = list(map(json.loads, open(p / "raw")))
    data = json.loads((p / "index").read_text())["index"]
    compact = json.loads((root / "runtime").read_text())["index"]
    assert all(emit(f) == emit(compact[k]) for k, f in data.items())
    sample = [
        {**{k: r[k] for k in ("es", "fr")}, "key": str(i * i + 17)}
        for i, r in enumerate(rows[::123])
    ]
    assert discover(sample) * 2 == list(reversed(discover(list(reversed(sample * 2)))))
    report = {}
    labels = reviewed()
    for stage in (5, 20, 51, 57, 63):
        facts = [data[c["key"]] for c in rows if c["stage"] == stage]
        results = [t for f in facts for t in emit(f) if "es" in t]
        report[stage] = dict(
            keys=len(facts),
            reviewed=sum(digest(f) in labels for f in facts),
            emits=len({t["key"] for t in results}),
            drafts=len(results),
            related=sum("privateModel" in related(f) for f in facts),
            distinctPairs=len(set(map(code, results))),
            links=sum(len(f["edges"]) for f in facts),
            levels=Counter(f["reliability"] for f in facts),
        )
    report["authoring"] = dict(
        heads=len(LOOKUP),
        types=len(TYPES),
        frames=len(FRAMES),
        special=len(SPECIAL),
        colors=len(PALETTE),
        freeVerbs=len(FREE),
        reflexive=len(REFLEX),
        subtrees=sum(len(v.split()) for v in ROOTS.values()),
    )
    for name, path in [("runtime", root / "runtime"), ("full", p / "index")]:
        report[name] = dict(
            bytes=path.stat().st_size,
            gzipBytes=len(gzip.compress(path.read_bytes(), mtime=0)),
        )
    for name in ("methods", "roles", "topics"):
        with (
            (p / "metrics" / (name + ".tsv")).open() as file,
            (out / (name + ".tsv")).open("w") as output,
        ):
            rows = csv.DictReader(file, delimiter="\t")
            writer = csv.DictWriter(
                output, rows.fieldnames, delimiter="\t", lineterminator="\n"
            )
            writer.writeheader()
            for r in rows:
                if name == "methods" or r["method"] in (
                    "inventory",
                    "hybrid",
                    "lookup",
                    "trusted",
                ):
                    writer.writerow(r)
    for dest in ("depth", "attacks"):
        info = json.loads((root / dest).read_text())
        (out / (dest + ".json")).write_text(
            json.dumps(info, ensure_ascii=False, indent=2) + "\n"
        )
    (out / "counts.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    )


if __name__ == "__main__":
    write(Path(sys.argv[1]))
