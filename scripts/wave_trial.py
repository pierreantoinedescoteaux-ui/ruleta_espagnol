"""Re-test blocked cases and independent exercise eligibility. All lexical output stays private."""

import argparse
import json
import subprocess
from collections import Counter
from pathlib import Path
from time import perf_counter

import align_trial as align
import bulk_trial as bulk
import production_trial as t
import scale_trial as scale
from offline_es_fr import MODEL, REVISION, Translator

RETRY = {"no exact Spanish example", "French cue absent", "supporting words", "noun context"}


def lines(path):
    return [json.loads(line) for line in path.read_text().splitlines()]


def read_baseline(args):
    words, pos, genders = scale.population(args)
    q = lines(args.baseline / "proposals.jsonl")
    report = json.loads((args.baseline / "counts.json").read_text())
    if (
        [x["word"] for x in q] != words
        or scale.digest(words) != report["fingerprint"]
        or any(x["pos"] != pos[x["word"]] for x in q)
    ):
        raise ValueError("Changed target cohort")
    return q, report, pos, genders


def second_examples(args):
    start = perf_counter()
    queue, report, pos, genders = read_baseline(args)
    cache = json.loads(args.previous.read_text())
    old = cache["payload"]
    if (
        cache["checksum"] != scale.digest(old)
        or old["words"] != report["fingerprint"]
        or old["revision"] != REVISION
    ):
        raise ValueError("Wrong original translation cache")
    missing = {x["word"] for x in queue if x["candidate"] is None and x["reason"] in RETRY}
    examples = scale.select_lines(args.sources, missing, pos, genders, previous=old["lines"])
    needed = {x[1] for x in examples.values()} - old["translation"].keys()
    print(
        len(missing),
        "held for context,",
        len(examples),
        "alternative examples,",
        len(needed),
        "uncached",
        flush=True,
    )
    new = Translator(args.model).translate(needed)
    mt = {s: new.get(s, old["translation"].get(s, "")) for _, s, _ in examples.values()}
    data = dict(
        baseline=scale.digest(queue),
        revision=REVISION,
        model=MODEL,
        lines=examples,
        translation=mt,
        uncached=len(needed),
    )
    with args.out.open("x") as f:
        json.dump(
            dict(payload=data, checksum=scale.digest(data)), f, ensure_ascii=False, sort_keys=True
        )
    print("Seconds", round(perf_counter() - start, 1))


def evidence_key(card):
    return {(i, t.norm(card["draft"][i]).replace("’", "'")) for i in (0, 1, 3, 4)}


def reserved(queue):
    # Collect every earlier card before looking at retries, even when it occurs later in rank order.
    return {key for r in queue if r["candidate"] for key in evidence_key(r["candidate"])}


def new_proposals(args, queue, extra, genders):
    rows = t.dictionary()
    source = args.sources / "fra-spa.dix"
    _, _, _, _, terms = t.predictions({r["word"] for r in queue}, rows, args.wordnet, source)
    guard = scale.pair_checks(rows)
    labels = bulk.english_labels(args.wordnet / "wn.tar.gz")
    owners = bulk.translation_owners(rows, source)
    senses = scale.dictionary_senses(rows)
    proposed = []
    avoid = reserved(queue)
    for row in queue:
        w = row["word"]
        if row["candidate"]:
            continue
        if w not in extra["lines"] or row["reason"] not in RETRY:
            continue
        readings = [v for v in t.rank(terms[w].values()) if v["pos"] == row["pos"]]
        card, method, _ = scale.find(w, readings, [], genders[w], labels, guard, extra)
        if not card or evidence_key(card) & avoid:
            continue
        card["method"] = "retry"
        linked = senses[w, row["pos"], card["draft"][1]]
        card["dictionaryReadings"] = [gloss for gloss, _ in linked]
        if len(linked) == 1 and t.norm(linked[0][0]) == card["draft"][1] and linked[0][1]:
            card["dictionaryPath"] = linked[0][1]
        entry = next(v for v in readings if v["fr"] == card["draft"][1])
        card["relatedCandidates"] = entry.get("relatedCandidates", [])
        bulk.triage(card, owners)
        proposed.append(card)
    conflicts = bulk.collisions(proposed)
    return {c["draft"][0]: c for c in proposed if c["draft"][0] not in conflicts}


def evaluate(args):
    queue, prior, _, genders = read_baseline(args)
    cache = json.loads(args.cache.read_text())
    extra = cache["payload"]
    if (
        cache["checksum"] != scale.digest(extra)
        or extra["revision"] != REVISION
        or extra["baseline"] != scale.digest(queue)
    ):
        raise ValueError("Changed input or translation cache")
    signals = {r["word"]: r for r in lines(args.signals)}
    if set(signals) != {r["word"] for r in queue if r["candidate"]}:
        raise ValueError("Wrong alignment cohort")
    additions = new_proposals(args, queue, extra, genders)
    causes = Counter()
    for row in queue:
        w = row["word"]
        if w in additions:
            assert not row["candidate"]
            causes[row["reason"]] += 1
            row["candidate"] = additions[w]
            row["method"] = "retry"
    cards = [r["candidate"] for r in queue if r["candidate"]]
    stats = dict(
        cohort=prior["fingerprint"],
        retryQueries=extra["uncached"],
        alternatives=len(extra["lines"]),
        gained=causes,
        prior=prior["5000"]["combined"]["cards"],
        compiler=bulk.exercise(cards),
    )
    restore = json.loads(
        subprocess.check_output(
            ["node", "scripts/scale-trial.mjs"], cwd=t.ROOT, input=json.dumps(queue), text=True
        )
    )
    for word, card in additions.items():
        card["missingSlot"] = word in restore["missingSlots"]
        card["sharedPrompt"] = word in restore["sharedPrompts"]
    stats["slots"] = len(cards) - len(restore["missingSlots"])
    stats["shared"] = len(restore["sharedPrompts"])
    stats["held"] = Counter(row["reason"] for row in queue if not row["candidate"])
    if additions:
        batch = list(additions.values())
        probes = [(c["draft"][0], align.control(c), c["draft"][1], *c["draft"][3:5]) for c in batch]
        verdict = align.evaluate(Translator(args.model), probes)
        for card, signal in zip(batch, verdict, strict=True):
            word, gloss = card["draft"][:2]
            signals[word] = dict(
                word=word, gloss=gloss, support=signal, step=align.review_step(card, signal)
            )
    for row in queue:
        if not row["candidate"]:
            continue
        s = signals[row["word"]]
        card = row["candidate"]
        if s["gloss"] != card["draft"][1] or s["step"] != align.review_step(card, s["support"]):
            raise ValueError("Rebuild alignment evidence")
        row.update(step=s["step"], support=s["support"])
    stats["steps"] = Counter(s["step"] for s in signals.values())
    assert sum(stats["steps"].values()) + sum(stats["held"].values()) == len(queue)
    args.out.mkdir()
    t.private_output(args.out / "queue.jsonl", queue)
    (args.out / "stats.json").write_text(json.dumps(stats, indent=2))
    print(json.dumps(stats))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    for name in ["frequency", "sources", "wordnet", "baseline"]:
        p.add_argument(name, type=Path)
    for flag in ["previous", "cache", "model", "signals", "out"]:
        p.add_argument("--" + flag, type=Path, required=flag == "out")
    args = p.parse_args()
    if args.out.exists() or args.out.resolve().is_relative_to(t.ROOT):
        p.error("Use a new, external output")
    if args.model and args.previous:
        second_examples(args)
    elif args.cache and args.signals and args.model:
        evaluate(args)
    else:
        p.error("Use --model and --previous to translate, or --model, --cache and --signals to score")


if __name__ == "__main__":
    main()
