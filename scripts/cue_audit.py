"""Check later translation attempts separately from the first stopping reason."""

import argparse
import csv
import json
from collections import Counter, defaultdict
from pathlib import Path

import bulk_trial as b
import production_trial as t
import scale_trial as s
from category_trial import noun_evidence
from production_examples import contains, tokens, warnings
from wave_trial import RETRY, lines


def inspect(row, readings, data, known, labels, guard):
    w = row["word"]
    pairs = s.translated_pair(data, w)
    if not pairs:
        return "no model example"
    french = pairs[0][2]

    def either(sentence, cue):
        return contains(sentence, cue) or s.inflected(sentence, cue)

    candidate, reason = b.propose(w, readings, pairs, known, labels, guard, True, either)
    if candidate:
        return "draft collision"
    if reason != "French cue absent":
        return reason
    matches = [v for v in readings if either(french, tokens(v["fr"]))]
    if matches:
        if any(len(v["synsets"]) == 1 and v["synsets"][0] in labels for v in matches):
            return "gender mismatch"
        if any(len(v["synsets"]) == 1 for v in matches):
            return "no English label"
        if any(len(v["synsets"]) > 1 for v in matches):
            return "several concept links"
        return "no concept link"
    return "no wording match"


def fallback(record, data, guard):
    w, gloss, pos, gender = record
    pairs = s.translated_pair(data, w)
    if not pairs:
        return "no example", None
    (sid, es, author, _, fr, _), a, b = pairs[0]
    if not (contains(b, tokens(gloss)) or s.inflected(b, tokens(gloss))):
        return "wording", None
    if pos == "Nom" and not noun_evidence(w, es, gender):
        return "noun context", None
    if warnings((w,), a) or guard(w, es, fr):
        return "support", None
    return "read", dict(
        word=w,
        gloss=gloss,
        pos=pos,
        gender=gender,
        example=es,
        translation=fr,
        sourceId=sid,
        author=author,
        model=data["model"],
        revision=data["revision"],
    )


def run(args):
    queue = lines(args.queue)
    with args.frequency.open() as f:
        t.verify(args.frequency, b.LEXHASH)
        _, _, genders = b.select(csv.DictReader(f, delimiter="\t"), set())
    words = [q["word"] for q in queue]
    data = []
    for path in (args.previous, args.retry):
        blob = json.loads(path.read_text())
        if s.digest(blob["payload"]) != blob["checksum"]:
            raise ValueError("Changed cache")
        data.append(blob["payload"])
    if data[0]["words"] != s.digest(words):
        raise ValueError("Changed target list")
    rows = t.dictionary()
    *_, terms = t.predictions(set(words), rows, args.wordnet, args.sources / "fra-spa.dix")
    guard = s.pair_checks(rows)
    labels = b.english_labels(args.wordnet / "wn.tar.gz")
    # Try a bilingual notebook draft without requiring an English label or exactly one WordNet ID.
    prompts = {r["word"]: r for r in lines(args.report / "reverse.jsonl")}
    book = {r[0]: r for r in lines(args.report / "basic.jsonl") if r[0] in prompts}
    if len(book) != len(prompts):
        raise ValueError("Incompatible word records")
    tentative = []
    for w, r in book.items():
        for i, source in enumerate(data):
            state, card = fallback(r, source, guard)
            if state == "read":
                tentative.append(dict(**card, reverse=prompts[w]["status"], attempt=i))
                break

    def norm(line):
        return t.norm(line).replace("’", "'")

    seen = {norm(r["candidate"]["draft"][4]) for r in queue if r["candidate"]}
    counts = Counter(norm(c["translation"]) for c in tentative)
    ready = [
        c
        for c in tentative
        if counts[norm(c["translation"])] == 1 and norm(c["translation"]) not in seen
    ]
    results = []
    report = defaultdict(Counter)
    for r in queue:
        if r["candidate"] or r["reason"] not in RETRY:
            continue
        word = r["word"]
        readings = [v for v in t.rank(terms[word].values()) if v["pos"] == r["pos"]]
        outcomes = [inspect(r, readings, mt, genders[word], labels, guard) for mt in data]
        results.append(dict(word=word, initial=r["reason"], first=outcomes[0], retry=outcomes[1]))
        report[r["reason"]][outcomes[0]] += 1
    assert len(results) == sum(sum(c.values()) for c in report.values())
    if args.out.resolve().is_relative_to(t.ROOT) or args.out.exists():
        raise ValueError("Choose a new external file")
    t.private_output(args.out, results)
    t.private_output(args.out.with_suffix(".fallback.jsonl"), ready)
    report["bilingual"] = {
        "checked": len(book),
        "beforePromptCheck": len(tentative),
        "rows": len(ready),
        "reverse": Counter(c["reverse"] for c in ready),
        "attempt": Counter(c["attempt"] for c in ready),
    }
    print(json.dumps(report, indent=2, sort_keys=True))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    for name in ("queue", "frequency", "sources", "wordnet", "previous", "retry", "report", "out"):
        p.add_argument(name, type=Path)
    run(p.parse_args())
