"""Offline sense proposals. No write path into lessons or learner records."""

import argparse
import json
import re
from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path
from time import perf_counter
from unicodedata import normalize

from production_trial import LEX, ROOT, verify

POS = {"Nom": "n", "Verbe": "v", "Adjectif": "a", "Adverbe": "r"}
PINS = {
    "wn-data-spa.tab": LEX["DIGESTS"]["wn-data-spa.tab"],
    "wn-data-fra.tab": LEX["DIGESTS"]["wn-data-fra.tab"],
    "dict/data.noun": LEX["DIGESTS"]["data.noun"],
    "dict/data.verb": "7fff397e93b4fb152fdaee116747cf1c40d7badedccb4b63f5503e8e962d9102",
    "dict/data.adj": "f24b635368be441501c9b8001e9271fd3b30b203f00d91e332979e6f8fe35646",
    "dict/data.adv": "e66dbbda0e0359e41b7f225bff71dd0c263dc7c66c1b61abc9ba334973d92979",
}
E5 = {
    "model_quantized.onnx": "f80102d3f2a1229f387d3c81909990d8945513e347b0eab049f7de3c6f98c193",
    "tokenizer.json": "0b44a9d7b51c3c62626640cda0e2c2f70fdacdc25bbbd68038369d14ebdf4c39",
}
# Keep the original course snapshot separate from changing app data.
ROWS_HASH = "7f9ed4c34602ff7b22cb06e5a9d99a7679967be06c89f4aad0d124e10f3f8181"
CONCEPTS_HASH = "9bc39f1043494e8d7fad11334cda55ff99b813b93635997b8b2b9923be540f78"
STRATA = ("unique", "multiple", "Spanish only", "unmapped")


def digest(text):
    return sha256(text.encode()).hexdigest()


def read(path):
    return [json.loads(s) for s in path.read_text().splitlines()]


def write(path, rows):
    with path.open("w") as out:
        for row in rows:
            print(json.dumps(row, ensure_ascii=False, sort_keys=True), file=out)


def key(s):
    return normalize("NFC", s).replace("_", " ").replace("’", "'").casefold().strip()


def lemma(s, lang, pos):
    s = key(s)
    if pos != "n":
        return s
    article = (
        r"^(?:el|la|los|las|un|una|unos|unas) " if lang == "spa" else r"^(?:(?:le|la|les|un|une|des) |l')"
    )
    return re.sub(article, "", s)


def graph(folder):
    for name, signature in PINS.items():
        verify(folder / name, signature)
    concepts = {}
    for path in sorted(p for p in PINS if p.startswith("dict/")):
        with (folder / path).open() as f:
            for line in f:
                if not line[0].isdigit():
                    continue
                parts, definition = line.split("|", 1)
                t = parts.split()
                pos = t[2].replace("s", "a")
                end = 4 + 2 * int(t[3], 16)
                # Keep all semantic is-a parents. Other pointers are not synonyms.
                pointers = [t[j : j + 4] for j in range(end + 1, end + 1 + 4 * int(t[end]), 4)]
                parents = [off + "-" + p for r, off, p, span in pointers if r == "@" and span == "0000"]
                concepts[t[0] + "-" + pos] = {
                    "en": [x.replace("_", " ") for x in t[4:end:2]],
                    "definition": definition.strip(),
                    "parents": parents,
                    "spa": [],
                    "fra": [],
                }
    index = defaultdict(set)
    for lang in ["spa", "fra"]:
        with (folder / f"wn-data-{lang}.tab").open() as f:
            for line in f:
                t = line.strip().split("\t")
                if len(t) != 3 or t[1] != lang + ":lemma" or t[0] not in concepts:
                    continue
                index[lang, t[0][-1], key(t[2])].add(t[0])
                concepts[t[0]][lang].append(t[2])
    return concepts, index


def select(path):
    ordered = sorted(read(path), key=lambda c: digest("concept-v1:" + c["id"]))
    rows = {}
    for c in ordered:
        if c["pos"] in POS:
            rows.setdefault((key(c["es"]), key(c["fr"])), c)
    assert len(rows) >= 1000
    return list(rows.values())[:1000]


def prepare(folder):
    concepts, index = graph(folder)
    rows = []
    for c in select(folder / "base/active.jsonl"):
        p = POS[c["pos"]]
        es = index["spa", p, lemma(c["es"], "spa", p)]
        labels = re.split(r"[,/]", re.sub(r"\([^()]*\)", "", c["fr"]))
        fr = set().union(*(index["fra", p, lemma(s, "fra", p)] for s in labels))
        shared = es & fr
        status = (
            "unique"
            if len(shared) == 1
            else "multiple"
            if shared
            else "Spanish only"
            if es
            else "unmapped"
        )
        rows.append(
            {
                "id": c["id"],
                "es": c["es"],
                "fr": c["fr"],
                "pos": p,
                "example": c["example"],
                "translation": c["translation"],
                "spanish": sorted(es),
                "french": sorted(fr),
                "joint": sorted(shared),
                "status": status,
            }
        )
    write(folder / "rows.jsonl", rows)
    subset = {i for r in rows for i in r["spanish"]}
    write(folder / "concepts.jsonl", (dict(id=i, **concepts[i]) for i in sorted(subset)))
    # Blind to ancestry, number of sources, lexical overlap, and predictions.
    review = []
    for status in STRATA[:-1]:
        choices = [r for r in rows if r["status"] == status]
        review += sorted(choices, key=lambda r: digest("review-v1:" + r["id"]))[:32]
    blind = []
    for r in sorted(review, key=lambda r: digest("shuffle-v1:" + r["id"])):
        choices = sorted(r["spanish"])
        blind.append(
            {
                "id": r["id"],
                "es": r["es"],
                "fr": r["fr"],
                "example": r["example"],
                "options": {k: concepts[k]["definition"] for k in choices},
            }
        )
    write(folder / "blind.jsonl", blind)
    print("sample", digest("\n".join(r["id"] for r in rows)), Counter(r["pos"] for r in rows))
    print(
        "graph",
        Counter(r["status"] for r in rows),
        "candidate concepts",
        len(subset),
        "blind audit",
        len(blind),
    )


def display(folder, a, b):
    for n, row in enumerate(read(folder / "blind.jsonl"), 1):
        if a <= n <= b:
            print(n, row["es"], row["fr"], "|", row["example"])
            print(
                " ".join(
                    str(i) + " " + s.split(";")[0][:100] for i, s in enumerate(row["options"].values(), 1)
                )
            )


class Embedder:
    """Symmetric cross-language comparison following multilingual E5's query convention."""

    def __init__(self, path):
        import onnxruntime as rt
        from tokenizers import Tokenizer

        for name, signature in E5.items():
            verify(path / name, signature)
        self.tok = Tokenizer.from_file(str(path / "tokenizer.json"))
        self.tok.enable_truncation(max_length=96)
        self.tok.no_padding()
        opts = rt.SessionOptions()
        opts.intra_op_num_threads = 2
        opts.inter_op_num_threads = 1
        self.model = rt.InferenceSession(
            str(path / "model_quantized.onnx"), opts, providers=["CPUExecutionProvider"]
        )

    def encode(self, strings):
        import numpy as np

        seq = self.tok.encode_batch(["query: " + s for s in strings])
        order = sorted(range(len(seq)), key=lambda i: len(seq[i].ids))
        result = np.empty((len(order), 384), dtype="float32")
        for k in range(0, len(order), 24):
            batch = order[k : k + 24]
            width = max(len(seq[i].ids) for i in batch)
            ids = np.array([seq[i].ids + [1] * (width - len(seq[i].ids)) for i in batch], dtype="int64")
            mask = (ids != 1).astype("int64")
            (h,) = self.model.run(
                None, {"input_ids": ids, "attention_mask": mask, "token_type_ids": np.zeros_like(ids)}
            )
            v = (h * mask[:, :, None]).sum(axis=1) / mask.sum(axis=1, keepdims=True)
            result[batch] = v / np.linalg.norm(v, axis=1, keepdims=True)
        return result


def mt_request(es, fr):
    # Marian treats a French typographic apostrophe as an unknown token.
    target = fr.replace("’", "'")
    return es, target, 0, len(target)


def apply_scores(rows, questions, model):
    from offline_es_fr import Translator

    translator = Translator(model)
    scores = translator.conditional([mt_request(es, rows[i]["fr"]) for i, es in questions])
    for (i, es), score in zip(questions, scores, strict=True):
        rows[i].setdefault("mt", {})[es] = score
    for r in rows:
        scores = r.get("mt")
        r["rerank"] = (
            max(r["retrieved"], key=scores.get) if scores and None not in scores.values() else None
        )


def catalog(rows):
    pool = {}
    for r in rows:
        pool.setdefault((r["pos"], key(r["es"])), r)
    return list(pool.values())


def retrieve(rows, candidates, similarity):
    questions = []
    for i, r in enumerate(rows):
        options = [j for j, c in enumerate(candidates) if c["pos"] == r["pos"]]
        hits = [j for j in options if set(r["french"]).intersection(candidates[j]["spanish"])]
        rank = sorted(options, key=lambda j: -similarity[i, j])[:5]
        gap = float(similarity[i, rank[0]] - similarity[i, rank[1]])
        r.update(
            retrieved=[candidates[j]["es"] for j in rank],
            margin=gap,
            db=candidates[hits[0]]["es"] if len(hits) == 1 else None,
        )
        if not r["db"] and gap < 0.04:
            questions.extend((i, es) for es in r["retrieved"])
    return questions


def concepts_for(rows, graph, clues, senses):
    ids = {r["id"]: j for j, r in enumerate(graph)}
    for row, vector in zip(rows, clues, strict=True):

        def similarity(s, query=vector):
            return float(query @ senses[ids[s]])

        row["raw_sense"] = max(row["spanish"], key=similarity, default=None)
        row["combined"] = max(row["joint"] or row["spanish"], key=similarity, default=None)


def predict(folder, model):
    start = perf_counter()
    rows = read(folder / "rows.jsonl")
    graph = read(folder / "concepts.jsonl")
    encoder = Embedder(folder / "e5")
    candidates = catalog(rows)
    es = encoder.encode([c["es"] for c in candidates])
    fr = encoder.encode([r["fr"] for r in rows])
    similarity = fr @ es.T
    questions = retrieve(rows, candidates, similarity)
    print("Search", round(perf_counter() - start, 2), "s, requests", len(questions), flush=True)
    # Score every Spanish-linked sense, constraining to joint senses when available.
    clues = encoder.encode([f"{r['es']} / {r['fr']}. {r['example']} {r['translation']}" for r in rows])
    senses = encoder.encode([", ".join(c["en"]) + ". " + c["definition"] for c in graph])
    concepts_for(rows, graph, clues, senses)
    print("With graph", round(perf_counter() - start, 2), "s", flush=True)
    del encoder
    apply_scores(rows, questions, model)
    write(folder / "results.jsonl", rows)
    print("With translation scores", round(perf_counter() - start, 2), "s")


def contrasts(folder, model):
    from csv import DictReader
    from math import isfinite

    from offline_es_fr import Translator

    with (ROOT / "data/meaning-contrasts.tsv").open() as f:
        cases = list(DictReader(f, delimiter="\t"))
    assert len({r["fr"] for r in cases}) == 32
    assert Counter(r["split"] for r in cases) == {"dev": 16, "test": 16}
    fields = ["reference", "acceptable", "changed"]
    encoder = Embedder(folder / "e5")
    vectors = encoder.encode([c[k] for c in cases for k in ["fr", *fields]]).reshape(len(cases), 4, -1)
    del encoder
    engine = Translator(model)
    probs = engine.conditional([mt_request(c[f], c["fr"]) for c in cases for f in fields])
    assert all(v is not None and isfinite(v) for v in probs)
    for j, c in enumerate(cases):
        length = len(engine.target.encode(mt_request("", c["fr"])[1]))
        c["e5"] = [float(vectors[j, 0] @ v) for v in vectors[j, 1:]]
        c["mt"] = [s / length for s in probs[3 * j : 3 * j + 3]]
    write(folder / "pairs.jsonl", cases)


def boundary(cases):
    # Scores are relative to the reference reply, per prompt. A tie at
    # calibration favors the higher threshold. Never tune on the test block.
    def diffs(c):
        return [x - c[0] for x in c[1:]]

    cut = {}
    for method in ["e5", "mt"]:
        train = [diffs(c[method]) for c in cases if c["split"] == "dev"]

        def correct(t, train=train):
            return sum(int(pos >= t) + int(neg < t) for pos, neg in train)

        opts = [x for pair in train for x in pair]
        cut[method] = max(opts + [max(opts) + 1e-6], key=lambda t: (correct(t), t))
    held = [c for c in cases if c["split"] == "test"]
    decisions = {}
    for method, threshold in cut.items():
        values = [diffs(c[method]) for c in held]
        decisions[method] = [[v >= threshold for v in pair] for pair in values]
        print(
            method,
            "cut",
            round(threshold, 5),
            "preferred valid",
            sum(p > n for p, n in values),
            "of",
            len(held),
        )
    agree = [[x and y for x, y in zip(a, b)] for a, b in zip(*decisions.values())]
    for method, results in [*decisions.items(), ("both", agree)]:
        print(
            method,
            "passed acceptable",
            sum(v for v, _ in results),
            "passed changed",
            sum(v for _, v in results),
        )
    for c, (pos, neg) in zip(held, agree):
        if neg:
            print("Both passed an altered reply", c["changed"])


def result_summary(folder, filename="results.jsonl"):
    verify(folder / "rows.jsonl", ROWS_HASH)
    verify(folder / "concepts.jsonl", CONCEPTS_HASH)
    rows = read(folder / filename)
    for observed, source in zip(rows, read(folder / "rows.jsonl"), strict=True):
        assert all(observed[k] == v for k, v in source.items())
    sense = "raw_sense"
    model = "NLLB" if filename == "nllb.jsonl" else "E5"
    check = json.loads((ROOT / "data/concept-review.json").read_text())
    labels = dict(check)
    assert len(labels) == len(check) == 96
    assert {r["id"] for r in read(folder / "blind.jsonl")} == labels.keys()
    assert len(rows) == len({r["id"] for r in rows}) == 1000
    assert all(set(labels.get(r["id"], [])) <= set(r["spanish"]) for r in rows)
    concepts = {c["id"]: c for c in read(folder / "concepts.jsonl")}
    first = lambda r: r["retrieved"][0]
    hybrid = lambda r: r["db"] or first(r)
    full = lambda r: r["rerank"] or hybrid(r)
    same = lambda r, c: bool(c and key(c) == key(r["es"]))
    asked = [r for r in rows if "mt" in r]
    checked = [r for r in asked if r["rerank"]]
    assert all(not r["combined"] or r["combined"] in (r["joint"] or r["spanish"]) for r in rows)
    print("Label search · matching ES, attempted")
    for title, fn in [
        ("DB", lambda r: r["db"]),
        (model, first),
        ("DB then " + model, hybrid),
        ("plus MT", full),
    ]:
        print(title, sum(same(r, fn(r)) for r in rows), sum(bool(fn(r)) for r in rows))
    print(model, "in first five", sum(any(same(r, c) for c in r["retrieved"]) for r in rows))
    print("MT requested / completed", len(asked), len(checked))
    print("Before → after", Counter((same(r, hybrid(r)), same(r, full(r))) for r in checked))
    print(
        "Graph review · reviewed, no suitable choice, vectors, shared if possible plus vectors, both agree (fit, total)"
    )
    for status in STRATA[:-1]:
        group = [r for r in rows if r["status"] == status and r["id"] in labels]
        assert len(group) == 32
        agree = [r for r in group if r["combined"] == r[sense]]
        correct = lambda subset, k: sum(r[k] in labels[r["id"]] for r in subset)
        print(
            status,
            len(group),
            sum(not labels[r["id"]] for r in group),
            correct(group, sense),
            correct(group, "combined"),
            correct(agree, "combined"),
            len(agree),
        )
        print("  mismatches", ", ".join(r["es"] for r in group if r["combined"] not in labels[r["id"]]))
    choices = [concepts[r["combined"]] for r in rows if r["combined"]]
    print(
        "Candidate links / parent / additional Spanish lemma / French lemma",
        len(choices),
        sum(bool(c["parents"]) for c in choices),
        sum(len(set(c["spa"])) > 1 for c in choices),
        sum(bool(c["fra"]) for c in choices),
    )
    print(
        "Proposals with both a parent and an additional Spanish label",
        sum(bool(c["parents"]) and len(set(c["spa"])) > 1 for c in choices),
    )
    print(
        "Graph agreement counts",
        Counter(r["status"] for r in rows if r["combined"] and r["combined"] == r[sense]),
    )


def probe_encoder(folder, path, mt_model):
    """NLLB-200 distilled 600M, local non-commercial research only."""
    import numpy as np
    import onnxruntime as rt
    from second_translator import FILES
    from tokenizers import Tokenizer

    start = perf_counter()
    name = "onnx/encoder_model_quantized.onnx"
    for fn in [name, "tokenizer.json"]:
        verify(path / fn, FILES[fn])
    tok = Tokenizer.from_file(str(path / "tokenizer.json"))
    opts = rt.SessionOptions()
    opts.intra_op_num_threads = 2
    opts.inter_op_num_threads = 1
    enc = rt.InferenceSession(str(path / name), opts, providers=["CPUExecutionProvider"])

    def encode(texts, language):
        tag = tok.token_to_id(language + "_Latn")
        assert tag is not None
        ids = [[tag] + t.ids + [2] for t in tok.encode_batch(texts, add_special_tokens=False)]
        order = sorted(range(len(texts)), key=lambda i: len(ids[i]))
        matrix = np.empty((len(texts), 1024), dtype="float32")
        for k in range(0, len(order), 24):
            batch = order[k : k + 24]
            width = max(len(ids[i]) for i in batch)
            data = np.array([ids[i] + [1] * (width - len(ids[i])) for i in batch], dtype="int64")
            (output,) = enc.run(None, {"input_ids": data, "attention_mask": (data != 1).astype("int64")})
            for i, h in zip(batch, output, strict=True):
                matrix[i] = h[1 : len(ids[i]) - 1].mean(axis=0)
        return matrix

    rows = read(folder / "rows.jsonl")
    pairs = read(folder / "pairs.jsonl")
    terms = catalog(rows)
    es = encode(
        [c["es"] for c in terms] + [r[k] for r in pairs for k in ["reference", "acceptable", "changed"]],
        "spa",
    )
    fr = encode([r["fr"] for r in rows + pairs], "fra")
    report = {}

    def unit(a, n=None):
        values = a - a[:n].mean(axis=0) if n is not None else a
        return values / np.linalg.norm(values, axis=1, keepdims=True)

    for centered in [False, True]:
        x, y = (unit(es, len(terms)), unit(fr, len(rows))) if centered else (unit(es), unit(fr))
        score = y[: len(rows)] @ x[: len(terms)].T
        hits = []
        for i, r in enumerate(rows):
            indices = [j for j, c in enumerate(terms) if c["pos"] == r["pos"]]
            best = max(indices, key=lambda j: score[i, j])
            hits.append(key(terms[best]["es"]) == key(r["es"]))
        values = (x[len(terms) :].reshape(len(pairs), 3, -1) * y[len(rows) :, None, :]).sum(axis=-1)
        held = [s for r, s in zip(pairs, values, strict=True) if r["split"] == "test"]
        if not centered:
            write(
                folder / "sentence-votes.jsonl",
                ({"fr": p["fr"], "nllb": bool(s[1] > s[2])} for p, s in zip(pairs, values, strict=True)),
            )
        report["centered" if centered else "raw"] = {
            "matches": sum(hits),
            "preferred": sum(int(s[1] > s[2]) for s in held),
            "held": len(held),
        }
    print("NLLB", report, "seconds", round(perf_counter() - start, 2))
    (folder / "encoder.json").write_text(json.dumps(report))
    # Exploratory follow-up. Keep the original audit labels fixed.
    print("Label retrieval and sentence pairs", round(perf_counter() - start, 2), flush=True)
    # Reuse the same database decision and top-five reranking rule.
    scores = unit(fr)[: len(rows)] @ unit(es)[: len(terms)].T
    batch = retrieve(rows, terms, scores)
    print("Additional conditional scores", len(batch), flush=True)
    graph = read(folder / "concepts.jsonl")
    clues = unit(encode([r["es"] + ". " + r["example"] for r in rows], "spa"))
    clues += unit(encode([r["fr"] + ". " + r["translation"] for r in rows], "fra"))
    gl = unit(encode([", ".join(c["en"]) + ". " + c["definition"] for c in graph], "eng"))
    concepts_for(rows, graph, clues, gl)
    print("Graph", round(perf_counter() - start, 2), flush=True)
    enc = None
    apply_scores(rows, batch, mt_model)
    write(folder / "nllb.jsonl", rows)
    print("Total encoder trial", round(perf_counter() - start, 2), flush=True)


def triage(rows, show=False):
    # Only revisit cases in which the model displaced the nearest candidate.
    changed = [r for r in rows if r.get("rerank") and r["rerank"] != r["retrieved"][0]]
    subset = sorted(changed, key=lambda r: digest("exceptions-v1:" + r["id"]))[:50]
    if show:
        for i, r in enumerate(subset, 1):
            print(i, r["fr"], "|", " • ".join(sorted(r["retrieved"])))
        return
    decisions = dict(json.loads((ROOT / "data/meaning-review.json").read_text()))
    assert set(decisions) == {digest(r["id"])[:16] for r in subset}
    result = Counter()
    for r in subset:
        choice = decisions[digest(r["id"])[:16]]
        assert choice in ["-", "?", *r["retrieved"]]
        if choice == "-":
            result["none"] += 1
        elif choice == "?":
            result["unsure"] += 1
        else:
            result["answered"] += 1
            result["match"] += int(key(choice) == key(r["es"]))
        result["mt_match"] += int(key(r["rerank"]) == key(r["es"]))
    print("Rank changed", len(changed), "reviewed", len(subset), result)


def check_nuance(folder):
    """The same spelling can occur on both ends of a narrower-meaning link."""
    concepts = {c["id"]: c for c in read(folder / "concepts.jsonl")}
    broad, narrow = "00780889-n", "00781685-n"
    theft, robbery = concepts[broad], concepts[narrow]
    assert broad in robbery["parents"] and narrow not in theft["parents"]
    assert {"hurto", "robo"} <= set(theft["spa"]) and "atraco" not in theft["spa"]
    assert {"atraco", "robo"} <= set(robbery["spa"]) and "hurto" not in robbery["spa"]
    assert "vol" in theft["fra"] and "vol" in robbery["fra"]
    for filename in ["results.jsonl", "nllb.jsonl"]:
        if (folder / filename).is_file():
            sample = read(folder / filename)
            (card,) = [r for r in sample if r["es"] == "el robo"]
            assert set(card["joint"]) == {broad, narrow}
            print(filename, "robo · two shared concepts, chose", card["combined"])


def agreement(folder):
    e5 = read(folder / "results.jsonl")
    nllb = read(folder / "nllb.jsonl")
    labels = dict(json.loads((ROOT / "data/concept-review.json").read_text()))
    counts = Counter()
    for r, s in zip(e5, nllb, strict=True):
        assert r["id"] == s["id"] and r["db"] == s["db"]
        if r["retrieved"][0] == s["retrieved"][0]:
            counts["same_label"] += 1
            counts["label_matches"] += int(key(r["es"]) == key(s["retrieved"][0]))
        if r["id"] in labels and r["combined"] == s["combined"]:
            counts["same_sense_audited"] += 1
            counts["sense_matches"] += int(s["combined"] in labels[r["id"]])
    print("Agreement", counts)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--show", nargs=2, type=int)
    parser.add_argument("--score", type=Path)
    parser.add_argument("--contrasts", type=Path)
    parser.add_argument("--report", action="store_true")
    parser.add_argument("--encoder", type=Path)
    parser.add_argument("--shortlist", action="store_true")
    args = parser.parse_args()
    if args.folder.resolve().is_relative_to(ROOT):
        parser.error("Use a separate working folder outside the repository")
    if args.shortlist:
        triage(read(args.folder / "results.jsonl"), True)
    elif args.encoder:
        if not args.score:
            parser.error("--encoder needs --score with the Marian directory")
        probe_encoder(args.folder, args.encoder, args.score)
    elif args.report:
        result_summary(args.folder)
        triage(read(args.folder / "results.jsonl"))
        check_nuance(args.folder)
        if (args.folder / "nllb.jsonl").exists():
            print("NLLB", json.loads((args.folder / "encoder.json").read_text()))
            result_summary(args.folder, "nllb.jsonl")
            agreement(args.folder)
        boundary(read(args.folder / "pairs.jsonl"))
    elif args.contrasts:
        contrasts(args.folder, args.contrasts)
        boundary(read(args.folder / "pairs.jsonl"))
    elif args.score:
        predict(args.folder, args.score)
    elif args.show:
        display(args.folder, *args.show)
    else:
        prepare(args.folder)
