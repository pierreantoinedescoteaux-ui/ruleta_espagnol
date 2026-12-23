"""Measure fixed-list yield with local translation. Outputs are private proposals only."""

import argparse
import bz2
import csv
import hashlib
import json
import re
import subprocess
from collections import Counter, defaultdict
from functools import lru_cache
from pathlib import Path
from time import perf_counter

import bulk_trial as b
import production_examples as examples
import production_trial as t
from category_trial import noun_evidence, pair_checks
from offline_es_fr import MODEL, REVISION, Translator


def population(args):
    t.verify(args.frequency, b.LEXHASH)
    exclude = set(json.loads(subprocess.check_output([*b.NODE, "--exclude"], cwd=t.ROOT)))
    with args.frequency.open(encoding="utf8") as f:
        order, pos, genders = b.select(csv.DictReader(f, delimiter="\t"), exclude)
    words = order[:5000]
    if len(words) != 5000:
        raise ValueError("Incomplete input")
    return words, pos, genders


def select_lines(source, words, pos, genders, *, previous=None):
    """Find one short attributed Spanish line per word without French filtering."""
    fn = "spa_sentences_detailed.tsv.bz2"
    t.verify(source / fn, examples.FILES[fn])
    choices = {}
    with bz2.open(source / fn, "rt", encoding="utf8") as stream:
        for row in stream:
            sid, lang, line, author, *_ = row.rstrip("\n").split("\t")
            if (
                lang != "spa"
                or not sid.isdecimal()
                or not author.strip()
                or author == r"\N"
                or len(line) > 85
                or re.search(r"[<>{}\d]|https?://", line)
            ):
                continue
            span = examples.tokens(line)
            if not 3 <= len(span) <= 11:
                continue
            for word in words.intersection(span):
                if previous and word in previous and examples.tokens(previous[word][1]) == span:
                    continue
                if span.count(word) > 1 or examples.warnings((word,), span):
                    continue
                if pos[word] == "Nom" and not any(
                    noun_evidence(word, line, g) for g in (genders[word] or {"m", "f"})
                ):
                    continue
                # Prefer simple sentences, one finite clause and few names.
                score = (
                    int(bool(re.search(r" [A-ZÁÉÍÓÚÑ]|[,;:]", line))),
                    abs(len(span) - 6),
                    len(line),
                    int(sid),
                )
                if word not in choices or score < choices[word][0]:
                    choices[word] = score, [sid, line, author]
    return {w: choices[w][1] for w in sorted(choices)}


def history():
    groups = json.loads((t.ROOT / "data/spoken-topics.json").read_text())
    extra = json.loads((t.ROOT / "data/spoken-additions.json").read_text())
    return [r for g in groups for r in g["rows"]] + [r[2:] for r in extra]


def digest(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def prepare(args):
    start = perf_counter()
    words, pos, genders = population(args)
    lines = select_lines(args.sources, set(words), pos, genders)
    model = Translator(args.model)
    times = {}
    translation = {}
    print("Inputs", len(words), len(lines), flush=True)
    for name, inputs in [
        ("headings", words),
        ("historical", [r[i] for r in history() for i in [0, 3]]),
        ("examples", [a[1] for a in lines.values()]),
    ]:
        now = perf_counter()
        translated = model.translate(inputs)
        translation.update(translated)
        times[name] = round(perf_counter() - now, 2)
        print(
            name, len(translated), sum(bool(v) for v in translated.values()), times[name], flush=True
        )
    cache = dict(
        model=MODEL,
        revision=REVISION,
        words=digest(words),
        history=digest(history()),
        lines=lines,
        translation=translation,
        seconds=times,
        elapsed=round(perf_counter() - start, 2),
    )
    with args.out.open("x", encoding="utf8") as f:
        json.dump(dict(payload=cache, checksum=digest(cache)), f, ensure_ascii=False, sort_keys=True)


def normalized(text):
    return t.norm(text).replace("’", "'").strip(" .!?…¿¡")


def heading(text, pos):
    if pos == "Nom":
        text = t.bare(text, "fr")
    return normalized(text)


def history_check(old, new, mt, archived):
    stats = {"single": Counter(), "phrase": Counter()}
    for es, fr, _, line, translation, pos, *_ in history():
        track = stats["single" if " " not in (t.bare(es, "es") if pos == "Nom" else es) else "phrase"]
        track["rows"] += 1
        reused = (normalized(line), normalized(translation)) in archived
        track["previousExamples"] += reused
        ref = heading(fr, pos)

        def hit(index):
            return any(
                v["pos"] == pos and heading(v["fr"], pos) == ref for v in t.candidates(index, es)
            )

        local, combined = hit(old), hit(new)
        machine = heading(mt[es], pos) == ref
        exact = normalized(mt[line]) == normalized(translation)
        track["local"] += local
        track["prior"] += combined
        track["translator"] += machine
        track["combined"] += combined or machine
        track["examples"] += exact
        track["combinedExamples"] += exact or reused
        track["both"] += (exact or reused) and (combined or machine)
    return stats


@lru_cache(maxsize=60000)
def lemma(w):
    from simplemma import lemmatize

    return lemmatize(w, lang="fr")


def inflected(fr, cue):
    # Only the attested form may change. Never stem the dictionary cue itself.
    if len(cue) != 1 or len(cue[0]) < 3:
        return False
    return any(w != cue[0] and lemma(w) == cue[0] for w in fr)


def translated_pair(data, word):
    if word not in data["lines"]:
        return []
    sid, line, author = data["lines"][word]
    text = data["translation"][line]
    if not text or re.search(r"[<>{}\n\t]|https?://", text) or normalized(text) == normalized(line):
        return []
    if not 2 <= len(examples.tokens(text)) <= 18:
        return []
    return [([sid, line, author, "mt", text, MODEL], examples.tokens(line), examples.tokens(text))]


def find(word, readings, pairs, genders, labels, guard, data):
    exact, reason = b.propose(word, readings, pairs, genders, labels, guard, True)
    if exact:
        return exact, "paired", None
    if reason not in (
        "French cue absent",
        "noun context",
        "supporting words",
        "no exact Spanish example",
    ):
        return None, None, reason
    alt, _ = b.propose(word, readings, pairs, genders, labels, guard, True, inflected)
    if alt:
        return alt, "inflection", reason
    if data:
        generated = translated_pair(data, word)
        for matcher in (examples.contains, inflected):
            alt, _ = b.propose(word, readings, generated, genders, labels, guard, True, matcher)
            if alt:
                # Never invent a French source ID, author or URL.
                for key in ["authors", "links", "ids"]:
                    alt[key] = alt[key][:1]
                alt["model"] = MODEL
                alt["revision"] = REVISION
                return alt, "translated", reason
    return None, None, reason


def select_safe(queue, owners):
    # Freeze each earlier tier. A later suggestion cannot displace a good pair.
    used = set()
    route = Counter()
    held = Counter()
    methods = Counter()
    accepted = []

    def keys(item):
        return {(i, t.norm(item["draft"][i]).replace("’", "'")) for i in [0, 1, 3, 4]}

    for method in ("paired", "inflection", "translated"):
        group = [x["proposal"] for x in queue if x["method"] == method]
        conflicts = b.collisions(group)
        for item in group:
            if item["draft"][0] in conflicts or keys(item) & used:
                held["conflict"] += 1
                continue
            used.update(keys(item))
            route[b.triage(item, owners)] += 1
            accepted.append(item)
            methods[method] += 1
    held.update(x["reason"] for x in queue if not x["proposal"])
    assert len(accepted) + sum(held.values()) == len(queue)
    return accepted, dict(methods=methods, route=route, held=held)


def dictionary_senses(rows):
    # A French label may also be a fragment of a second, distinct reading.
    index = defaultdict(list)
    for es, fr, code, _, path in rows:
        if code not in t.POS:
            continue
        for cue in {t.norm(fr)} | {t.norm(part) for part in fr.split(",")}:
            index[t.norm(es), t.POS[code], cue].append((fr, path))
    return index


def evaluate(args):
    start = perf_counter()
    words, pos, genders = population(args)
    cache = json.loads(args.cache.read_text())
    data = cache["payload"]
    if (
        cache["checksum"] != digest(data)
        or data["words"] != digest(words)
        or data["history"] != digest(history())
        or data["revision"] != REVISION
        or data["model"] != MODEL
    ):
        raise ValueError("Unexpected translation snapshot")
    mt = data["translation"]
    rows = t.dictionary()
    senses = dictionary_senses(rows)
    vocab = set(words) | {t.norm(r[0]) for r in history()} | {t.bare(r[0], "es") for r in history()}
    ap = args.sources / "fra-spa.dix"
    base, _, _, previous, all_terms = t.predictions(vocab, rows, args.wordnet, ap)
    targets = {normalized(row[3]) for row in history()}
    archived = set()

    def collect():
        for pair in examples.load_pairs(args.sources):
            if normalized(pair[1]) in targets:
                archived.add((normalized(pair[1]), normalized(pair[4])))
            yield pair

    pairs = examples.index_pairs(collect(), set(words))
    labels = b.english_labels(args.wordnet / "wn.tar.gz")
    guard = pair_checks(rows)
    owners = b.translation_owners(rows, ap)
    report = dict(
        inputs=len(words),
        fingerprint=digest(words),
        history=history_check(base, previous, mt, archived),
        modelSeconds=data["seconds"],
        preparationSeconds=data["elapsed"],
    )
    queue = []
    for rank, word in enumerate(words, 1):
        readings = [v for v in t.rank(all_terms[word].values()) if v["pos"] == pos[word]]
        item, method, reason = find(
            word, readings, pairs.get((word,), []), genders[word], labels, guard, data
        )
        if item:
            item["method"] = method
            linked = senses[word, pos[word], item["draft"][1]]
            item["dictionaryReadings"] = [f for f, _ in linked]
            if len(linked) == 1 and t.norm(linked[0][0]) == item["draft"][1] and linked[0][1]:
                item["dictionaryPath"] = linked[0][1]
            entry = next(v for v in readings if v["fr"] == item["draft"][1])
            item["relatedCandidates"] = entry.get("relatedCandidates", [])
        machine = heading(mt[word], pos[word])
        queue.append(
            dict(
                word=word,
                frequencyRank=rank,
                pos=pos[word],
                options=readings[:2],
                translation=mt[word],
                corroborated=any(machine == v["fr"] for v in readings),
                proposal=item,
                method=method,
                reason=reason if readings else "no matching class",
            )
        )
    for size in (1000, 5000):
        sample = queue[:size]
        accepted, stats = select_safe(sample, owners)
        by_word = {item["draft"][0]: item for item in accepted}
        prior = [item for item in accepted if item["method"] == "paired"]
        stats["prior"] = b.exercise(prior)
        stats["priorRoutes"] = Counter(r["route"] for r in prior)
        stats["extraRoutes"] = Counter(r["route"] for r in accepted if r["method"] != "paired")
        stats["combined"] = b.exercise(accepted)
        stats["originalGaps"] = Counter((r["reason"] or "candidate") for r in sample)
        stats["recovered"] = Counter(
            r["reason"] for r in sample if r["word"] in by_word and r["reason"]
        )
        stats["wordClassCue"] = sum(bool(r["options"]) for r in sample)
        stats["mtReturned"] = sum(bool(r["translation"]) for r in sample)
        stats["mtAgrees"] = sum(r["corroborated"] for r in sample)
        stats["mapped"] = sum(r["path"][0] != "Essai" for r in accepted)
        stats["dictionaryPath"] = sum("dictionaryPath" in r for r in accepted)
        stats["uniqueMapped"] = sum(
            len(r["dictionaryReadings"]) < 2 and (r["path"][0] != "Essai" or "dictionaryPath" in r)
            for r in accepted
        )
        stats["multipleReadings"] = sum(len(r["dictionaryReadings"]) > 1 for r in accepted)
        stats["related"] = sum(bool(r["relatedCandidates"]) for r in accepted)
        stats["mappedWithSupport"] = sum(
            r["path"][0] != "Essai" and r["route"] == "review first" for r in accepted
        )
        report[str(size)] = stats
        if size == 5000:
            for row in queue:
                row["candidate"] = by_word.get(row["word"])
                if row.pop("proposal") and not row["candidate"]:
                    row["reason"] = "conflict"
            report["restore"] = json.loads(
                subprocess.check_output(
                    ["node", "scripts/scale-trial.mjs"], cwd=t.ROOT, input=json.dumps(queue), text=True
                )
            )
    for row in queue:
        item = row["candidate"]
        if item:
            item["missingSlot"] = row["word"] in report["restore"]["missingSlots"]
            item["sharedPrompt"] = row["word"] in report["restore"]["sharedPrompts"]
    report["seconds"] = round(perf_counter() - start, 2)
    args.out.mkdir()
    t.private_output(args.out / "proposals.jsonl", queue)
    (args.out / "counts.json").write_text(json.dumps(report, ensure_ascii=False, indent=2))
    print(json.dumps(report))


def cli():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("frequency", type=Path)
    p.add_argument("sources", type=Path)
    p.add_argument("wordnet", type=Path)
    mode = p.add_mutually_exclusive_group(required=True)
    mode.add_argument("--model", type=Path)
    mode.add_argument("--cache", type=Path)
    p.add_argument("--out", type=Path, required=True)
    args = p.parse_args()
    if args.out.exists() or args.out.resolve().is_relative_to(t.ROOT):
        p.error("Use a new output outside the repository")
    if args.model:
        prepare(args)
    else:
        evaluate(args)


if __name__ == "__main__":
    cli()
