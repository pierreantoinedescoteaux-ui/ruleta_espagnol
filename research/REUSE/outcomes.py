"""Downstream quality, omitted opportunities and cost simulation on BOTH whole expansions.
The blinded role and bilingual judgments never enter a production build or review queue.
"""

from collections import Counter, defaultdict
import csv
import json
from pathlib import Path
import sys
from inspect_batch import fresh, roots
from measure import HERE, reviewed, digest, account, substitute
from review import queue
from tasks import emit
from engine import adjudicate
from frames import FRAMES
from turns import code


def table(path, columns, items):
    cols = sorted(set().union(*(set(r) for r in items.values())))
    with path.open("w") as file:
        writer = csv.writer(file, delimiter="\t", lineterminator="\n")
        writer.writerow([*columns, *cols])
        for key, r in sorted(items.items()):
            writer.writerow([*key, *(r[k] for k in cols)])


def scores(f, truth, labels):
    count = Counter(senses=1)
    valid = set()
    for t in emit(f):
        if "skip" in t:
            count["blocked"] += 1
            continue
        k = (f["key"], t["role"], t["mode"])
        label = labels.get(code(t), "uninspected")
        agreed = t["role"] in truth
        count["emitted"] += 1
        count[label] += 1
        if label in ("ok", "odd"):
            if agreed:
                valid.add(k)
                count["usable"] += 1
                count["usableOdd"] += int(label == "odd")
            else:
                count["coherentDisputed"] += 1
        count["roleDisputed"] += int(not agreed)
        if not agreed or label not in ("ok", "odd"):
            count["unconfirmed"] += 1
            if f["reliability"] in ("supported", "structural"):
                count["strongUnconfirmed"] += 1
    count["twoUses"] += int(len({x[2] for x in valid}) == 2)
    count["viableLinks"] += len({x[1] for x in valid})
    return count, valid


def corrections(f, gold):
    proposed = set(f["edges"])
    desired = gold & FRAMES.keys()
    for r in sorted(proposed ^ desired):
        yield dict(
            key=f["key"],
            es=f["es"],
            fr=f["fr"],
            source=f["source"],
            role=r,
            value=True if r in desired else None,
            reason="blind reviewer simulation",
        )


def assess(folder, out):
    rows = list(map(json.loads, open(folder / "raw")))
    facts = json.loads((folder / "index").read_text())["index"]
    truth = reviewed()
    labels = {}
    for path in (HERE / "audit").glob("turns*.tsv"):
        for key, label in csv.reader(path.open(), delimiter="\t"):
            assert key not in labels
            labels[key] = label
    total = defaultdict(Counter)
    quality = defaultdict(Counter)
    costs = defaultdict(Counter)
    comparison = defaultdict(Counter)
    provenance = defaultdict(Counter)
    for stage in (57, 63):
        cards = [r for r in rows if r["stage"] == stage]
        novel = {r["key"] for r in fresh(rows, stage)}
        prior = [r for r in rows if r["stage"] < stage and digest(r) in truth]
        # An intentionally advantaged topic comparator. Let all OTHER independently
        # annotated examples from THIS new unit vote on the most common role.
        byTopic = defaultdict(Counter)
        for c in cards:
            byTopic[c["topics"][0]].update(truth[digest(c)])
        for c in cards:
            k = c["key"]
            f = facts[k]
            gold = truth[digest(c)]
            topic = c["topics"][0]
            votes = byTopic[topic] - Counter(gold)
            nearest = Counter()
            for old in prior:
                if roots(old) & roots(c):
                    nearest.update(truth[digest(old)])
            for baseline, pool in [("peerTopic", votes), ("priorStem", nearest)]:
                target = {min(pool, key=lambda r: (-pool[r], r))} if pool else set()
                comparison[stage, baseline].update(
                    account(substitute(f, c, target, "trusted"), gold)[0]
                )
        for method in [
            "trusted",
            "lookup",
            "strict",
            "broad",
            "withoutVectors",
            "graph",
            "hybrid",
        ]:
            batch = [
                substitute(facts[c["key"]], c, truth[digest(c)], method) for c in cards
            ]
            queues = {
                p: {x["key"] for x in queue(batch, p)}
                for p in ("sample", "triage", "full", "recover")
            }
            for c, f in zip(cards, batch, strict=True):
                k = c["key"]
                topic = c["topics"][0]
                gold = truth[digest(c)]
                counts, use = scores(f, gold, labels)
                candidate = lambda arm: scores(
                    substitute(facts[k], c, gold, arm), gold, labels
                )[1]
                ref = candidate("trusted")
                simple = candidate("lookup")
                counts.update(
                    gained=len(use - simple), lost=len(simple - use), gap=len(ref - use)
                )
                quality[stage, topic, method].update(counts)
                total[stage, "whole", method].update(counts)
                if k in novel:
                    total[stage, "strictStems", method].update(counts)
                if method == "hybrid":
                    source = f["source"].split("@")[0]
                    provenance[stage, source, f["reliability"]].update(
                        account(f, gold)[0]
                    )
                for policy, chosen in queues.items():
                    cost = costs[stage, method, policy]
                    selected = k in chosen
                    cost["checks"] += int(selected)
                    cost["omissionChecks"] += int(selected and not f["edges"])
                    # Optimistic intervention. On a selected key the editor
                    # supplies the independent role sheet. Re-render changed
                    # links, then score against the separate surface review.
                    bad = counts["unconfirmed"]
                    revised = use
                    errors = bad
                    if selected:
                        decisions = list(corrections(f, gold))
                        if decisions:
                            edited = adjudicate({"index": {k: f}}, decisions)["index"][
                                k
                            ]
                            fixed, revised = scores(edited, gold, labels)
                            errors = fixed["unconfirmed"]
                        cost["edits"] += len(decisions)
                    cost["escaped"] += errors
                    cost["caught"] += bad - errors
                    cost["restored"] += len(revised - use)
                    cost["postReview"] += len(revised)
                    cost["escapedMissing"] += len(ref - revised)
                    cost["usable"] += len(use)
    for stats in costs.values():
        # One editorial decision per inspected sense. 20 extra seconds per
        # repair plus 60 seconds of unit import preparation per six-topic batch.
        if not stats["usable"]:
            continue
        per = 100 / stats["usable"]
        stats["checksPer100"] = round(per * stats["checks"], 1)
        for t in (5, 15, 60):
            seconds = 60 + 20 * stats["edits"] + t * stats["checks"]
            stats["minutesPer100_" + str(t)] = round(seconds * per / 60, 1)
            if stats["postReview"]:
                stats["afterPer100_" + str(t)] = round(
                    seconds * 100 / stats["postReview"] / 60, 1
                )
    judged = dict(csv.reader((HERE / "audit/joins.tsv").open(), delimiter="\t"))
    joint = defaultdict(Counter)
    for n in (57, 63):
        for item in json.loads((folder / f"joins{n}.json").read_text()):
            row = joint[n, item["kind"]]
            row["keys"] += 1
            seen = set()
            for role, t in item["uses"].items():
                label = judged.get(code(t), "uninspected")
                row[label] += 1
                if label in ("ok", "odd"):
                    seen.add(role)
            row["twoRoles"] += int(len(seen) >= 2)
    table(out / "joins.tsv", ["stage", "input"], joint)
    table(out / "usable.tsv", ["stage", "stratum", "method"], total)
    table(out / "units.tsv", ["stage", "topic", "method"], quality)
    table(out / "labor.tsv", ["stage", "method", "policy"], costs)
    table(out / "challengers.tsv", ["stage", "method"], comparison)
    table(out / "provenance.tsv", ["stage", "source", "level"], provenance)


if __name__ == "__main__":
    assess(Path(sys.argv[1]), HERE / "evidence")
