"""Offline proposals for active course cards. Never writes the public catalogue."""
import argparse
import re
from collections import Counter, defaultdict
from functools import lru_cache
from pathlib import Path

from concept_pilot import Embedder, ROOT, POS, graph, lemma, read, write
from production_trial import LEX

# A hierarchy provides evidence of membership, never of contextual equivalence.
ROOTS = {v + "-n": k for k, v in {**LEX["ROOTS"], **LEX["EXPANDED_ROOTS"], "bags": "02773037"}.items()}


# Align only overlapping category definitions. A missing field is an abstention.
BROAD = {"bags": "Sacs", "body": "Anatomie", "animal": "Faune", "clothing": "Vêtements",
         "food": "Aliments", "vehicles": "Moyens de transport", "furniture": "Mobilier"}


def compare(row, proposal):
    choices = {BROAD[k] for k in proposal["categories"] if k in BROAD}
    if not choices:
        return "missed" if row.get("field") in BROAD.values() else "outside"
    if not row.get("field"):
        return "needs review"
    return "agrees" if choices == {row["field"]} else "conflict"


def propose_peers(rows, results, encoder):
    """Suggest editorial neighbours with only bilingual labels and word class as input."""
    import numpy as np

    vectors = encoder.encode([r["es"] + " / " + r["fr"] for r in rows])
    by_pos = {}
    for i, row in enumerate(rows):
        by_pos.setdefault(row["pos"], []).append(i)
    for group in by_pos.values():
        pool = vectors[group]
        for offset in range(0, len(group), 64):
            subset = group[offset:offset + 64]
            scores = vectors[subset] @ pool.T
            for i, score in zip(subset, scores, strict=True):
                # Keep original catalogue order on ties. A homograph is never its own prompt.
                best = []
                for j in np.argsort(-score, kind="stable"):
                    peer = rows[group[j]]
                    if peer["es"] != rows[i]["es"]:
                        best.append(peer["id"])
                    if len(best) == 5:
                        break
                results[i]["nearby"] = best


def prioritize(results):
    """Prefer evidence from both language tables, then use label similarity for gaps."""
    by_sense = defaultdict(set)
    for r in results:
        for sense in r["joint"]:
            by_sense[sense].add((r["id"], r["es"], r["pos"]))
    for r in results:
        related = {key for sense in r["joint"] for key, es, pos in by_sense[sense]
                   if es != r["es"] and pos == r["pos"]}
        models = r.get("nearby", [])
        r["overlap"] = sorted(related, key=lambda x: (models.index(x) if x in models else 5, x))
        r["shortlist"] = (r["overlap"] + [x for x in models if x not in related])[:5]


def pair_counts(rows, results, source):
    # Compare only after retrieval. This measures discovery, never equivalence.
    pairs = {}
    for r in rows:
        if r.get("concept"):
            pairs.setdefault(r["concept"], []).append(r["id"])
    targets = {a: b for group in pairs.values() if len(group) == 2
               for a, b in (group, group[::-1])}
    return {k: sum(targets[r["id"]] in r[source][:k] for r in results if r["id"] in targets)
            for k in (1, 5)}, len(targets)


def candidates(rows, concepts, index):
    @lru_cache(None)
    def categories(key):
        pending, visited = [key], set()
        while pending:
            node = pending.pop()
            if node not in visited:
                visited.add(node)
                pending.extend(concepts[node]["parents"])
        return {ROOTS[k] for k in visited if k in ROOTS}

    for row in rows:
        es, fr = row["es"], row["fr"]
        pos = POS.get(row["pos"])
        ids = index.get(("spa", pos, lemma(es, "spa", pos)), set())
        labels = re.split(r"[,/]", re.sub(r"\([^()]*\)", "", fr))
        french = set().union(*(index.get(("fra", pos, lemma(s, "fra", pos)), ()) for s in labels))
        hits = sorted(ids & french)
        # Retain ambiguity. For example, a category can be common to several readings.
        shared = set.intersection(*(categories(k) for k in hits)) if hits else set()
        yield dict(id=row["id"], es=es, fr=fr, pos=row["pos"], path=row["path"],
                   example=row["example"], joint=hits, categories=sorted(shared),
                   candidates=[dict(source=k, labels=sorted(set(concepts[k]["spa"])),
                                    parents=concepts[k]["parents"]) for k in hits])


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("graph", type=Path)
    cli.add_argument("active", type=Path)
    cli.add_argument("out", type=Path)
    cli.add_argument("--e5", type=Path, help="Optional pinned multilingual E5 folder for peer suggestions")
    args = cli.parse_args()
    if args.out.resolve().is_relative_to(ROOT) or args.out.exists():
        cli.error("Use a new output file outside the checkout")
    rows = read(args.active)
    if not rows or len({r["id"] for r in rows}) != len(rows):
        cli.error("Expected unique catalogue IDs")
    results = list(candidates(rows, *graph(args.graph)))
    if args.e5:
        propose_peers(rows, results, Embedder(args.e5))
    prioritize(results)
    for name in (["overlap", "nearby", "shortlist"] if args.e5 else ["overlap"]):
        hits, count = pair_counts(rows, results, name)
        print(name, "reviewed partner in first 1 or 5", hits, "of", count, "directions")
    for row, result in zip(rows, results, strict=True):
        result["comparison"] = compare(row, result)
    print("Broad categories against reviewed fields", Counter(r["comparison"] for r in results))
    write(args.out, results)
    print("Course rows", len(results), "shared senses per row",
          Counter(min(2, len(r["joint"])) for r in results), "(2 means several)")
    print("Candidate categories", Counter(k for r in results for k in r["categories"]))


if __name__ == "__main__":
    main()
