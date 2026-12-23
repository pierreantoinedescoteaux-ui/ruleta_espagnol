"""Time a fixed cohort outside the current course and, separately, one 1,000-draft compiler load.
Source files and proposed material must remain outside Git. See docs/BULK-TRIAL.md.
"""

import argparse
import csv
import json
import re
import subprocess
import tarfile
from collections import Counter, defaultdict
from pathlib import Path
from time import perf_counter

import production_trial as t
from category_trial import PATHS, noun_evidence, pair_checks
from production_examples import (
    contains,
    index_pairs,
    load_pairs,
    retrieve,
    tokens,
    warnings,
)

LEXHASH = "87a28dc6d3c5c2344883698f7bc77e259bd42212446ac2b52761a3fc8f5f26cf"
WNHASH = "658b1ba191f5f98c2e9bae3e25c186013158f30ef779f191d2a44e5d25046dc8"
TAGS = {"NC": "Nom", "VM": "Verbe", "AQ": "Adjectif", "RG": "Adverbe"}
WORD = re.compile("[a-záéíóúñü]{2,}")
# Lexicographer file names, used only as broad provisional routing hints.
AREAS = (
    "descriptif relationnel façon repères actions animaux objets attributs corps cognition communication événements sentiments nourriture groupes lieux motivation nature personnes phénomènes plantes possession processus quantité relations formes états substances temps "
    "soins évolution cognition communication concurrence consommation contact création émotions mouvement perception possession interactions états météo participe"
).split()
NODE = ["node", "scripts/bulk-trial.mjs"]


def select(rows, exclude):
    best = {}
    genders = defaultdict(set)
    for r in rows:
        w, tag = r["word"], r["tag"]
        pos = TAGS.get(tag[:2])
        if not pos or not WORD.fullmatch(w) or w in exclude:
            continue
        count = sum(int(float(r["nb_doc@" + band])) for band in ("a1", "a2", "b1"))
        best[w] = max(best.get(w, (-1, "")), (count, pos))
        if tag in ("NCF", "NCM"):
            genders[w].add(tag[-1].lower())
    order = sorted(best, key=lambda w: (-best[w][0], w))
    return order, {w: best[w][1] for w in order}, genders


def english_labels(path):
    t.verify(path, WNHASH)
    labels = {}
    with tarfile.open(path) as z:
        for kind in ("noun", "verb", "adj", "adv"):
            for row in z.extractfile("dict/data." + kind):
                if not row[0:1].isdigit():
                    continue
                f = row.decode("ascii").split()
                sid = f[0] + "-" + ("a" if f[2] == "s" else f[2])
                labels[sid] = (int(f[1]), f[4].split("(")[0].replace("_", " "))
    return labels


def gender(v, known):
    # Use a single source gender for this noun only. Do not resolve a conflict by guessing.
    explicit = v.get("gender")
    if explicit and known and explicit not in known:
        return None
    return explicit or (next(iter(known)) if len(known) == 1 else None)


def propose(word, readings, examples, known, labels, guard, extra, match=contains):
    # Join on both languages and filter BEFORE cutting the list to two.
    eligible = []
    why = 0
    for v in readings:
        if len(v["synsets"]) != 1:
            continue
        why = max(why, 1)
        sid = v["synsets"][0]
        if sid not in labels:
            continue
        area, en = labels[sid]
        noun = v["pos"] == "Nom"
        g = gender(v, known if extra else set()) if noun else None
        if noun and not g:
            continue
        why = max(why, 2)
        cue = tokens(v["fr"])
        if not cue:
            continue
        for pair, es, fr in examples:
            if not match(fr, cue):
                continue
            why = max(why, 3)
            a, line, author, b, translation, translator = pair
            if noun and not noun_evidence(word, line, g):
                continue
            why = max(why, 4)
            if warnings((word,), es) or guard(word, line, translation):
                continue
            row = [word, v["fr"], en, line, translation, v["pos"]]
            if noun:
                row.extend([None, g])
            path = PATHS.get(v.get("suggestedCategory"))
            route = path.split("/") if path else ["Essai", v["pos"], v["pos"] + " · " + AREAS[area]]
            item = dict(
                draft=row,
                path=route,
                synset=sid,
                review=True,
                sources=v["sources"],
                inferredGender=bool(noun and not v.get("gender")),
                ids=[a, b],
                authors=[author, translator],
                links=["https://tatoeba.org/en/sentences/show/" + i for i in (a, b)],
                terms="https://tatoeba.org/en/terms_of_use",
            )
            score = (-len(v["sources"]), abs(len(es) - 6), len(fr), a, b, v["fr"])
            eligible.append((score, item))
    if eligible:
        return min(eligible, key=lambda p: p[0])[1], None
    if why == 2:
        return None, "French cue absent" if examples else "no exact Spanish example"
    return None, ("sense", "gender", None, "noun context", "supporting words")[why]


def legacy(word, readings, idx, guard):
    short = readings[:2]
    for pair in retrieve(idx, word, short):
        for v in short:
            if len(v["synsets"]) != 1 or v["fr"] not in pair["matchedGlosses"] or pair["warnings"]:
                continue
            if v["pos"] == "Nom" and not noun_evidence(word, pair["example"], v.get("gender")):
                continue
            if not guard(word, pair["example"], pair["translation"]):
                return True
    return False


def collisions(items):
    # Withhold every side of an ambiguous prompt, independent of input order.
    fields = (0, 1, 3, 4)

    def keys(x):
        return [(i, t.norm(x["draft"][i]).replace("’", "'")) for i in fields]

    counts = Counter(k for item in items for k in keys(item))
    return {item["draft"][0] for item in items if any(counts[k] > 1 for k in keys(item))}


def translation_owners(rows, apfile):
    # Independent of the candidate generator's WordNet labels. A cue can be in
    # the translation but belong to a different word (azul oscuro / bleu foncé).
    owners = defaultdict(set)
    for es, fr, *_ in rows:
        for fragment in fr.split(","):
            owners[t.norm(fragment)].add(t.norm(es))
    for es, fr, _ in t.apertium(apfile):
        owners[fr].add(es)
    return owners


def triage(item, owners):
    word, cue, _, line, *_ = item["draft"]
    rival = sorted((set(tokens(line)) - {word}) & owners.get(cue, set()))
    item.pop("competingWords", None)
    if rival:
        item["competingWords"] = rival
        item["route"] = "check alignment"
    elif not set(item["sources"]).intersection({"Kaikki", "Apertium"}):
        item["route"] = "check sense"
    else:
        item["route"] = "review first"
    return item["route"]


def exercise(items):
    if not items:
        return None
    return json.loads(subprocess.check_output(NODE, cwd=t.ROOT, input=json.dumps(items), text=True))


def run(args):
    start = perf_counter()
    t.verify(args.frequency, LEXHASH)
    exclude = set(json.loads(subprocess.check_output([*NODE, "--exclude"], cwd=t.ROOT)))
    with args.frequency.open(encoding="utf8") as source:
        order, pos, genders = select(csv.DictReader(source, delimiter="\t"), exclude)
    cohort = order[:1000]
    if len(cohort) < 1000:
        raise ValueError("Insufficient cohort")
    rows = t.dictionary()
    vocab = set(cohort)
    if args.capacity:
        # Optional throughput test can draw on a wider source pool.
        vocab = set(order)
        vocab.update(
            t.norm(es)
            for es, _, code, _, _ in rows
            if code in "nvda" and WORD.fullmatch(es) and es not in exclude
        )
    base, _, _, _, all_terms = t.predictions(vocab, rows, args.wordnet, args.sources / "fra-spa.dix")
    examples = index_pairs(load_pairs(args.sources), vocab)
    labels = english_labels(args.wordnet / "wn.tar.gz")
    guard = pair_checks(rows)
    owners = translation_owners(rows, args.sources / "fra-spa.dix")
    prepared = perf_counter()
    summary = Counter()
    queue = []
    drafts = []
    for word in cohort:
        readings = [v for v in t.rank(all_terms[word].values()) if v["pos"] == pos[word]]
        pairs = examples.get((word,), [])
        summary["local"] += any(v["pos"] == pos[word] for v in base.get(word, []))
        summary["withCue"] += bool(readings)
        summary["oldOrder"] += legacy(word, readings, examples, guard)
        first, _ = propose(word, readings, pairs, genders[word], labels, guard, False)
        summary["joinBeforeCut"] += bool(first)
        draft, reason = propose(word, readings, pairs, genders[word], labels, guard, True)
        record = dict(
            word=word,
            pos=pos[word],
            reason=reason if readings else "no matching class",
            options=readings[:2],
            draft=draft,
        )
        if draft:
            drafts.append(draft)
        queue.append(record)
    conflicts = collisions(drafts)
    for r in queue:
        if r["word"] in conflicts:
            r["reason"] = "conflict"
    compiled = [r["draft"] for r in queue if not r["reason"]]
    routes = Counter(triage(r, owners) for r in compiled)
    result = dict(
        routes=routes,
        input=len(cohort),
        classes=Counter(pos[x] for x in cohort),
        **summary,
        held=Counter(r["reason"] for r in queue if r["reason"]),
        sample=exercise(compiled),
        loadSeconds=round(prepared - start, 2),
    )
    assert len(compiled) + sum(result["held"].values()) == 1000
    result["sampleSeconds"] = round(perf_counter() - start, 2)
    if args.capacity:
        more = []
        for word in order[len(cohort) :] + sorted(vocab - set(order)):
            if (word,) not in examples:
                continue
            readings = [
                v
                for v in all_terms[word].values()
                if (v["pos"] == pos[word] if word in pos else "Kaikki" in v["sources"])
            ]
            draft, _ = propose(word, readings, examples[(word,)], genders[word], labels, guard, True)
            if draft:
                more.append(draft)
        pool = drafts + more
        ambiguous = collisions(pool)
        clear = [r for r in pool if r["draft"][0] not in ambiguous]
        chosen = clear[:1000]
        capacity_routes = Counter(triage(r, owners) for r in chosen)
        result["capacity"] = dict(
            screened=len(vocab),
            eligible=len(clear),
            routes=capacity_routes,
            overlap=sum(r["draft"][0] in cohort for r in chosen),
            load=exercise(chosen),
        )
        if len(chosen) != 1000:
            raise ValueError("Too few non-overlapping drafts: " + str(result))
    if args.out:
        if args.out.resolve().is_relative_to(t.ROOT):
            raise ValueError("Use an external directory")
        args.out.mkdir(exist_ok=False)
        t.private_output(args.out / "sample.jsonl", queue)
        if args.capacity:
            t.private_output(args.out / "capacity.jsonl", chosen)
    result["elapsedSeconds"] = round(perf_counter() - start, 2)
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("frequency", type=Path)
    parser.add_argument("sources", type=Path)
    parser.add_argument("wordnet", type=Path)
    parser.add_argument(
        "--capacity", action="store_true", help="Also fill a complete batch from the wider pool"
    )
    parser.add_argument("--out", type=Path, help="New directory outside the checkout")
    print(json.dumps(run(parser.parse_args()), ensure_ascii=False))
