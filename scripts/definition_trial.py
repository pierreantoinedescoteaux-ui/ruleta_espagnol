"""Independent diagnostic. Does the Spanish context overlap this meaning's English definition?"""

import argparse
import json
import re
import tarfile
from collections import Counter, defaultdict
from functools import lru_cache
from pathlib import Path

import bulk_trial as b
import production_trial as t
from production_examples import tokens
from sense_trial import CASES

STOP = set(
    "the a an one of to in often used for from and have his made having that when is form with are by has into which same being something other this part any its not especially some person two such usually kind either manner etc can more small make than large thing also like through way will put out around particular most very many get".split()
)
IGNORE = set(
    "que como del las los una unos para por con eso sus tus sobre pero por una son muy más sin ese entre hay este esa esta tiene ser haber tener hacer estar poder ir dar".split()
)


@lru_cache(maxsize=60000)
def base(w, lang):
    from simplemma import lemmatize

    return lemmatize(w, lang=lang)


def index(folder, words):
    ids, _, french, _ = t.lexical_index(folder, words)
    t.verify(folder / "wn.tar.gz", b.WNHASH)
    concepts = {}
    definitions = {}
    with tarfile.open(folder / "wn.tar.gz") as z:
        for kind in ("noun", "verb", "adj", "adv"):
            for row in z.extractfile("dict/data." + kind):
                if not row[0:1].isdigit():
                    continue
                before, text = row.decode("ascii").split("|", 1)
                f = before.split()
                sid = f[0] + "-" + ("a" if f[2] == "s" else f[2])
                concepts[sid] = {
                    w.lower() for w in f[4 : 4 + 2 * int(f[3], 16) : 2] if w.isalpha()
                } - STOP
                definitions[sid] = set(re.findall("[a-z]{3,}", text.lower())) - STOP
    return ids, french, concepts, definitions


def evidence(idx, word, line):
    ids, _, concepts, definitions = idx
    scores = defaultdict(set)
    meanings = ids[word]
    for term in set(tokens(line)) - {word}:
        if term in IGNORE or len(term) < 3:
            continue
        stem = base(term, "es")
        if stem == word or stem in IGNORE:
            continue
        bridge = ids[term] | ids[stem]
        if len(bridge) > 12:
            continue
        terms = {label for k in bridge for label in concepts.get(k, ())}
        if not terms:
            continue
        for sid in meanings:
            if any(w in terms or base(w, "en") in terms for w in definitions.get(sid, ())):
                scores[sid].add(term)
    return scores


def run(args):
    if args.out.exists() or args.out.resolve().is_relative_to(t.ROOT):
        raise ValueError("New external path required")
    cards = [json.loads(r)["candidate"] for r in args.queue.read_text().splitlines()]
    cards = [r for r in cards if r]
    lines = [x["draft"][3] for x in cards] + [
        start + end for start, _, _, a, both in CASES for end in (a, both)
    ]
    words = {w for line in lines for w in tokens(line)}
    idx = index(args.wordnet, words | {base(w, "es") for w in words})
    ids, french, _, _ = idx
    checks = Counter()
    for start, a, c, x, y in CASES:
        word = start.split()[1]

        def score(line, gloss):
            group = [sid for sid in ids[word] if t.bare(gloss, "fr") in french[sid]]
            if not group:
                return None
            clues = evidence(idx, word, line)
            return max(len(clues[k]) for k in group)

        for line, pos, neg in [(start + x, a, c), (start + y, c, a)]:
            high, low = score(line, pos), score(line, neg)
            checks[
                "missing"
                if high is None or low is None
                else "equal"
                if high == low
                else "supported"
                if high > low
                else "opposite"
            ] += 1
    print("Known pairs", checks)
    report = []
    for c in cards:
        word, gloss, _, line = c["draft"][:4]
        own = c["synset"]
        scores = evidence(idx, word, line)
        best = max((len(clues) for sid, clues in scores.items() if sid != own), default=0)
        direct = len(scores[own])
        status = "other" if best > direct else "support" if direct > best else "unclear"
        report.append(
            dict(
                word=word,
                gloss=gloss,
                result=status,
                clues={k: sorted(v) for k, v in scores.items() if v},
            )
        )
    print("Cards", Counter(r["result"] for r in report))
    t.private_output(args.out, report)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("wordnet", type=Path)
    p.add_argument("queue", type=Path)
    p.add_argument("out", type=Path)
    run(p.parse_args())
