"""Read only. Measure separate practice routes and export aggregate, public-safe evidence."""

import argparse
import hashlib
import json
import re
import subprocess
import tarfile
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from pathlib import Path

import bulk_trial as b
import production_trial as t
import scale_trial as s
from production_examples import contains, tokens
from wave_trial import lines

FREE = {
    "spa-fra": "019f174e5edd90414bf50abf781b51d3c9774d253c3fcea82e5599329199cf408776e90b3bc69c1622e313a9a2f60aa2befd317b4fcd8717dde329cabd4bce82",
    "fra-spa": "983c7817e9e6e55fb554dad7621d344e62d8fd83b68072d43b74788e8c1f0362f2001748510c5e082d8f246f3802b83b21ce2152b74c60cf121803c490a682fa",
}
MUSE = {
    "es-fr": "d4868cee699027c6a0c2669817ca90b18a132789d758205c1211fb3f5c71b050",
    "fr-es": "8e7d2f46a4e99ed0492bb6e3f3cc76f10b6afc880a17d7c9e1f6d35488fbec72",
}
TAGS = {"n": "Nom", "adj": "Adjectif", "v": "Verbe", "adv": "Adverbe"}
NODE = ["node", "scripts/wave-practice.mjs"]


def parse_tei(stream, reverse):
    for _, e in ET.iterparse(stream):
        if not e.tag.endswith("}entry"):
            continue
        head = e.findtext("{*}form/{*}orth")
        pos = TAGS.get(e.findtext("{*}gramGrp/{*}pos"))
        if head and pos:
            for sense in e.findall("{*}sense"):
                fields = [d.text for d in sense.findall(".//{*}def") if d.text]
                for quote in sense.findall('{*}cit[@type="trans"]/{*}quote'):
                    if quote.text:
                        a, c = map(t.norm, (head, quote.text))
                        yield ((c, a, pos) if reverse else (a, c, pos)), fields
        e.clear()


def dictionaries(folder):
    free = defaultdict(set)
    defs = defaultdict(set)
    for name, sha in FREE.items():
        path = folder / (name + ".xz")
        if hashlib.sha512(path.read_bytes()).hexdigest() != sha:
            raise ValueError("Changed FreeDict snapshot")
        with tarfile.open(path) as a:
            for key, fields in parse_tei(a.extractfile(f"{name}/{name}.tei"), name == "fra-spa"):
                free[key].add(name)
                if name == "spa-fra":
                    defs[key].update(fields)
    muse = defaultdict(set)
    for name, sha in MUSE.items():
        path = folder / (name + ".txt")
        t.verify(path, sha)
        for line in path.read_text().splitlines():
            terms = line.split("\t")
            if len(terms) == 2:
                key = tuple(map(t.norm, terms if name == "es-fr" else reversed(terms)))
                muse[key].add(name)
    return free, defs, muse


# Match only narrow domains using existing lesson titles. Proposals are not placements.
TOPICS = {
    "Pays et langues": "gentilicio|gentilicios|países|idiomas|natural de|originario de|perteneciente o relativo a (?:un país|una nación)",
    "La météo": "meteorología|climatología",
    "Le corps en mouvement": "anatomía",
    "À la pharmacie": "medicina|farmacología",
    "Faire les courses": "alimentos|gastronomía|bebidas|frutas|verduras",
    "Sports et jeux": "deportes|deporte|juegos|fútbol",
    "Arts et sorties": "música|danza|cine|teatro|pintura",
    "Dans les transports": "transporte|vehículos|automovilismo",
    "Vêtements et boutiques": "vestimenta|prendas de vestir|indumentaria",
    "Animaux de Colombie": "mamíferos|animales|aves|insectos|peces",
    "Du jardin à la mer": "plantas|botánica|árboles",
    "Écrans et messages": "informática|internet|computación",
    "Paysages et sentiers": "geografía|geología",
    "Heure et durée": "unidades de tiempo",
    "Nombres et quantités": "unidades de medida|metrología|números|matemáticas",
}
ROOTS = {
    "08544813-n": "Pays et langues",
    "03740161-n": "À la pharmacie",
    "09287968-n": "Paysages et sentiers",
    "02913152-n": "Décrire un lieu",
    "00426928-n": "Vacances et loisirs",
}


def parents(folder):
    t.verify(folder / "wn.tar.gz", b.WNHASH)
    graph = {}
    with tarfile.open(folder / "wn.tar.gz") as a:
        for kind in ["noun", "adj", "verb"]:
            for line in a.extractfile("dict/data." + kind):
                if not line[:1].isdigit():
                    continue
                row = line.decode("ascii").partition("|")[0]
                f = row.split()
                graph[f[0] + "-" + ("a" if f[2] == "s" else f[2])] = [
                    x + "-" + y for x, y in re.findall(r"(?:@i?|\\) (\d{8}) (\w) ", row)
                ]
    return graph


def routes(key, card, defs, graph, examples):
    es, fr, pos = key
    out = defaultdict(set)
    for field in defs.get(key, ()):
        domain, sep, _ = t.norm(field).partition("|")
        for title, pattern in TOPICS.items():
            if sep and re.search(r"\b(?:" + pattern + r")\b", domain):
                out[title].add("domain")
            elif (
                title == "Pays et langues"
                and pos == "Adjectif"
                and re.search(r"\b(?:natural|originari[oa]|oriund[oa]) de [A-ZÁÉÍÓÚÑ]", field)
            ):
                out[title].add("definition")
    keys = {card["synset"]}
    for _ in range(4):
        for k in keys:
            if k in ROOTS:
                out[ROOTS[k]].add("parent")
        keys = {parent for k in keys for parent in graph.get(k, ())}
    for title, french in examples.get(es, []):
        if contains(french, tokens(fr)):
            out[title].add("lesson pair")
    return {k: sorted(v) for k, v in sorted(out.items())}


def basic(row, free, senses, genders, prior):
    """Unique explicit gloss, lexical corroboration, no known homograph or cue conflict."""
    w, pos = row["word"], row["pos"]
    opts = []
    for item in row["options"]:
        f = item["fr"]
        if not re.fullmatch(r"[a-zàâçéèêëîïôûùüÿœæ'-]{2,}", f) or f in prior:
            continue
        if "Kaikki" not in item["sources"] and "Apertium" not in item["sources"]:
            continue
        if len(senses.get((w, pos, f), ())) > 1:
            continue
        if f != s.heading(row["translation"], pos):
            continue
        if not free.get((w, f, pos)) and not {"Apertium", "Kaikki"}.issubset(item["sources"]):
            continue
        g = b.gender(item, genders[w]) if pos == "Nom" else ""
        if g is None:
            continue
        opts.append([w, f, pos, g])
    if len(opts) == 1:
        return opts[0]


def clear_readings(rows, free):
    # A stricter second pass. Every whole dictionary cue for this class must agree.
    labels = defaultdict(set)
    for es, fr, code, _, _ in rows:
        if code in t.POS:
            labels[t.norm(es), t.POS[code]].add(t.norm(fr))
    for es, fr, pos in free:
        labels[es, pos].add(fr)
    return {(w, next(iter(choices)), pos) for (w, pos), choices in labels.items() if len(choices) == 1}


def reverse_prompts(book, clear, in_sentences, free):
    """A unique forward label can still have multiple answers when asked in French."""
    spanish = defaultdict(set)
    for (es, fr, pos), sources in free.items():
        if "fra-spa" in sources:
            spanish[fr, pos].add(es)
    rows = []
    for es, fr, pos, _ in book:
        if es in in_sentences or (es, fr, pos) not in clear:
            continue
        alternatives = spanish[fr, pos]
        if es not in alternatives:
            status = "unconfirmed"
        elif len(alternatives) == 1:
            status = "one"
        else:
            status = "several"
        rows.append(dict(word=es, gloss=fr, pos=pos, status=status, choices=sorted(alternatives)))
    return rows


def replay_history(args, free, senses, genders, clear):
    # Keep French answers hidden until the selection has finished.
    mt = json.loads(args.previous.read_text())
    if mt["checksum"] != s.digest(mt["payload"]) or mt["payload"]["history"] != s.digest(s.history()):
        raise ValueError("Incompatible reference cache")
    items = [
        row for row in s.history() if " " not in (t.bare(row[0], "es") if row[5] == "Nom" else row[0])
    ]
    vocab = {t.bare(r[0], "es") for r in items}
    *_, all_terms = t.predictions(vocab, t.dictionary(), args.wordnet, args.production / "fra-spa.dix")
    pending = []
    for es, fr, _, _, _, pos, *rest in items:
        w = t.bare(es, "es")
        options = [v for v in t.rank(all_terms[w].values()) if v["pos"] == pos][:2]
        choice = basic(
            dict(word=w, pos=pos, options=options, translation=mt["payload"]["translation"][es]),
            free,
            senses,
            genders,
            set(),
        )
        if choice:
            pending.append((choice, s.heading(fr, pos)))
    counts = Counter(c[1] for c, _ in pending)
    result = [(c, label) for c, label in pending if counts[c[1]] == 1]
    strict = [(c, label) for c, label in result if tuple(c[:3]) in clear]
    return dict(
        input=len(items),
        returned=len(result),
        matched=sum(c[1] == label for c, label in result),
        strict=len(strict),
        strictMatches=sum(c[1] == label for c, label in strict),
    ), [pair for pair in result if pair[0][1] != pair[1]]


def topic_quality(paths):
    # A word in one lesson sentence can be incidental. Require a semantic signal.
    if not paths:
        return "unassigned"
    if len(paths) > 1:
        return "competing"
    return "semantic" if set(next(iter(paths.values()))) - {"lesson pair"} else "incidental"


def profile(args):
    import csv

    q = lines(args.wave / "queue.jsonl")
    stats = json.loads((args.wave / "stats.json").read_text())
    previous = json.loads((args.baseline / "counts.json").read_text())
    if (
        s.digest([r["word"] for r in q]) != stats["cohort"]
        or stats["cohort"] != previous["fingerprint"]
    ):
        raise ValueError("Changed list")
    free, defs, muse = dictionaries(args.sources)
    graph = parents(args.wordnet)
    app = json.loads(subprocess.check_output([*NODE, "--catalog"], cwd=t.ROOT))
    lessons = dict(app["lessons"])
    if (set(TOPICS) | set(ROOTS.values())) - lessons.keys():
        raise ValueError("Unknown lesson")
    prior = {s.heading(fr, pos) for _, fr, pos in app["known"]}
    examples = defaultdict(list)
    for title, items in lessons.items():
        for line, fr in items:
            if line and fr:
                for w in set(tokens(line)):
                    examples[w].append((title, tokens(fr)))
    t.verify(args.frequency, b.LEXHASH)
    with args.frequency.open() as f:
        _, _, genders = b.select(csv.DictReader(f, delimiter="\t"), set())
    senses = s.dictionary_senses(t.dictionary())
    clear = clear_readings(t.dictionary(), free)
    stats["replay"], diff = replay_history(args, free, senses, genders, clear)
    pool = [item for r in q if (item := basic(r, free, senses, genders, prior))]
    counts = Counter(item[1] for item in pool)
    book = [item for item in pool if counts[item[1]] == 1]
    tested = json.loads(subprocess.check_output(NODE, cwd=t.ROOT, input=json.dumps(book), text=True))
    assert tested["tested"] == len(book)
    standalone = {item[0]: item[1] for item in book}
    in_sentences = {r["word"] for r in q if r["candidate"]}
    lookup = Counter(
        singleGloss=sum(tuple(c[:3]) in clear for c in book),
        singleOutside=sum(tuple(c[:3]) in clear and c[0] not in in_sentences for c in book),
    )
    reverse = reverse_prompts(book, clear, in_sentences, free)
    stats["reverse"] = Counter(r["status"] for r in reverse)
    routes_out = []
    decisions = defaultdict(Counter)
    blocked_pos = Counter()
    for r in q:
        w = r["word"]
        pairs = [(w, op["fr"], r["pos"]) for op in r["options"]]
        lookup["original"] += bool(pairs)
        lookup["freeConfirmed"] += any(pair in free for pair in pairs)
        lookup["museConfirmed"] += any(pair[:2] in muse for pair in pairs)
        if w in standalone:
            lookup["practice"] += 1
            lookup["outside"] += not bool(r["candidate"])
            lookup["slot"] += any(terms == [w, standalone[w]] for terms in app["slots"])
        c = r["candidate"]
        if not c:
            continue
        key = (w, c["draft"][1], r["pos"])
        rec = dict(word=w, gloss=key[1], step=r["step"], new=r["method"] == "retry")
        lanes = ["all"] if rec["new"] else ["all", "original"]
        if r["step"] == "needs topic":
            paths = routes(key, c, defs, graph, examples)
            rec["topics"] = paths
            if not rec["new"]:
                blocked_pos[r["pos"]] += 1
            for lane in lanes:
                decisions[lane][topic_quality(paths)] += 1
        if r["step"] == "verify sense":
            rec["free"] = sorted(free.get(key, ()))
            rec["muse"] = sorted(muse.get(key[:2], ()))
            # An exact pair in a frequency lexicon alone never confirms a sense.
            if r["support"] != "target" or c["route"] == "check alignment":
                tag = "alignment"
            elif key in free and s.heading(r["translation"], r["pos"]) == key[1]:
                tag = "dictionaryAndModel"
            elif key in free:
                tag = "dictionaryOnly"
            elif key[:2] in muse:
                tag = "museOnly"
            else:
                tag = "unsupported"
            rec["group"] = tag
            for lane in lanes:
                decisions[lane][tag] += 1
        routes_out.append(rec)
    stats["previousSteps"] = dict(Counter(r["step"] for r in routes_out if not r["new"]))
    stats["sample"] = len(q)
    stats["compiler"].pop("compilerMs", None)
    stats.update(
        earlier=previous["5000"]["methods"],
        oldHeld=previous["5000"]["held"],
        basic=lookup,
        groups=decisions,
        blockedPos=blocked_pos,
    )
    if args.out.resolve().is_relative_to(t.ROOT):
        raise ValueError("Use an external directory")
    args.out.mkdir()
    t.private_output(args.out / "review.jsonl", routes_out)
    t.private_output(args.out / "mismatches.jsonl", diff)
    t.private_output(args.out / "basic.jsonl", book)
    t.private_output(args.out / "reverse.jsonl", reverse)
    (args.out / "aggregate.json").write_text(json.dumps(stats, indent=2, sort_keys=True) + "\n")
    print(json.dumps(dict(basic=lookup, groups=decisions, blockedPos=blocked_pos)))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    for key in [
        "sources",
        "frequency",
        "wordnet",
        "baseline",
        "wave",
        "production",
        "previous",
        "out",
    ]:
        p.add_argument(key, type=Path)
    profile(p.parse_args())
