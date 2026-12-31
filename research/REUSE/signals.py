"""Build reusable raw observations, independently cached by source and bilingual text."""

from hashlib import sha256
from pathlib import Path
import json
import os
import re
import sqlite3
import sys
from time import perf_counter
from unicodedata import normalize
from sources import (
    grounding,
    classify,
    fit_english,
    DATA,
    Graph,
    Corpus,
    Encoder,
    Judge,
    CHOICES,
    ROOTS,
    PROMPTS,
    CONTEXT,
)


def clean(s):
    return " ".join(normalize("NFC", s).casefold().replace("'", "’").split())


ART = r"^(el|la|los|las|un|una|unos|unas) (.+)"


def noun(es):
    return bool(re.fullmatch(ART, es))


def strip_article(s):
    return re.sub(
        r"^((el|los|la|las|un|una|unos|unas|le|les|des|une|du|de la) |l’|de l’)", "", s
    )


# The resource checksums are verified by prepare.sh. Invalidate cached
# observations when an extractor or pinned source changes.
EXTRACTOR = sha256(
    b"".join(
        Path(__file__).with_name(n).read_bytes()
        for n in ("signals.py", "sources.py", "prepare.sh")
    )
).hexdigest()


def signals(labels, lm=False, light=False):
    if not DATA:
        return {k: {} for k in labels}
    kinds = [
        ("wn3", ROOTS),
        ("opus1", Corpus.anchors),
        ("mini2", [PROMPTS, CONTEXT]),
        ("ridge2", [ROOTS, list(CHOICES)]),
        ("gloss1", ROOTS),
    ]
    if light:
        kinds = kinds[:1]
    if lm:
        kinds.append(("qwen3", CHOICES))
    answers = {pair: {} for pair in labels}
    with sqlite3.connect(DATA / "evidence.sqlite", timeout=60) as db:
        db.execute(
            "create table if not exists fact (method, es, fr, data, primary key(method,es,fr))"
        )
        for name, settings in kinds:
            start = perf_counter()
            key = (
                name
                + sha256((EXTRACTOR + json.dumps(settings)).encode()).hexdigest()[:16]
            )
            pending = []
            for pair, out in answers.items():
                hit = db.execute(
                    "select data from fact where method=? and es=? and fr=?",
                    (key, *pair),
                ).fetchone()
                if hit:
                    out[name] = json.loads(hit[0])
                elif noun(pair[0]):
                    pending.append(pair)
            if not pending:
                continue
            if name == "ridge2":
                import numpy as np

                file = DATA / (key + ".npy")
                encoder = Encoder()
                if not file.exists():
                    np.save(file, fit_english(Graph(), encoder))
                results = classify(
                    encoder,
                    [tuple(strip_article(s) for s in pair) for pair in pending],
                    np.load(file),
                )
            elif name == "gloss1":
                results = grounding(
                    Graph(), [tuple(strip_article(s) for s in pair) for pair in pending]
                )
            elif name == "mini2":
                results = Encoder().infer(
                    [tuple(strip_article(s) for s in pair) for pair in pending]
                )
            elif name == "qwen3":
                judge = Judge()
                results = (judge.predict(*pair) for pair in pending)
            elif name == "wn3":
                g = Graph()
                results = (g.lookup(*map(strip_article, pair)) for pair in pending)
            else:
                corpus = Corpus()
                results = (corpus.lookup(strip_article(es)) for es, fr in pending)
            for i, (pair, data) in enumerate(zip(pending, results, strict=True)):
                db.execute(
                    "insert or replace into fact values(?,?,?,?)",
                    (key, *pair, json.dumps(data)),
                )
                answers[pair][name] = json.loads(json.dumps(data))
                if i % 40 == 0 or name == "qwen3":
                    db.commit()
            db.commit()
            print(
                name,
                len(pending),
                "fresh",
                round(perf_counter() - start, 2),
                "s",
                file=sys.stderr,
            )
    return answers


if __name__ == "__main__":
    pairs = [
        (clean(r["es"]), clean(r["fr"])) for r in map(json.loads, open(sys.argv[1]))
    ]
    for (es, fr), out in signals(pairs, os.environ.get("REUSE_LM") == "1").items():
        if "qwen3" in out:
            print(es, *out["qwen3"][0])
