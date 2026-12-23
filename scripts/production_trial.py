"""Offline authoring experiment. Only writes optional, private review files."""

import argparse
import json
import re
import runpy
import subprocess
import unicodedata
import xml.etree.ElementTree as ET
from collections import defaultdict
from hashlib import sha256
from pathlib import Path

from production_examples import index_pairs, load_pairs, retrieve

ROOT = Path(__file__).resolve().parents[1]
LEX = runpy.run_path(str(ROOT / "scripts/lexical-probe.py"))
POS = dict(
    n="Nom",
    v="Verbe",
    a="Adjectif",
    d="Adverbe",
    p="Pronom",
    r="Préposition",
    c="Conjonction",
    x="Expression",
)
AP = dict(n="n", vblex="v", adj="a", adv="d", pr="r", prn="p", cnjcoo="c", cnjsub="c")
WN = dict(n="n", v="v", a="a", s="a", r="d")
# Princeton lexicographer file IDs. Broad classes are leads for the editor.
DOMAINS = {
    5: "Animaux",
    8: "Corps",
    12: "Émotions",
    13: "Alimentation",
    15: "Lieux",
    18: "Personnes",
    19: "Phénomènes naturels",
    20: "Végétaux",
    28: "Temps",
}
DIX = "c1156cb9543177d8b4fb5a8c64de46ebbf6fe95e2e974c035c3b977547065f35"


def verify(path, digest):
    if sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Unexpected snapshot for {path.name}")


def norm(text):
    return " ".join(unicodedata.normalize("NFC", text).casefold().replace("_", " ").split())


def bare(text, lang):
    prefix = (
        r"^(?:el|la|los|las|un|una|unos|unas) "
        if lang == "es"
        else r"^(?:(?:le|la|les|un|une|des) |l[’'])"
    )
    return re.sub(prefix, "", norm(text))


def dictionary():
    # No active catalog, learner state, reviewed gloss patches or example answers.
    return json.loads(
        subprocess.check_output(
            [
                "node",
                "--input-type=module",
                "-e",
                """
        import {entries} from './js/dictionary-data.js'
        import {genders} from './js/dictionary-gender.js'
        import {sourcePaths} from './scripts/metadata-labels.mjs'
        import {readFileSync} from 'node:fs'
        const source=JSON.parse(readFileSync('scripts/metadata-source.json'))
        const paths=new Map(),blocked=new Set(source.conflicts)
        for(const [code,rows] of Object.entries(source.topics))for(const i of rows){
          if(paths.has(i))blocked.add(i)
          paths.set(i,sourcePaths.get(code))
        }
        console.log(JSON.stringify(entries.map((r,i)=>[...r,genders[i],blocked.has(i)?null:paths.get(i)])))
    """,
            ],
            cwd=ROOT,
        )
    )


def apertium(path):
    verify(path, DIX)
    for record in ET.parse(path).iterfind("section/e"):
        # In fra-spa, LR entries are French to Spanish only.
        if record.get("r") not in (None, "RL") or record.get("i") == "yes":
            continue
        right, left = record.find("p/r"), record.find("p/l")
        if right is None or left is None:
            continue
        if any(tag.tag not in ("s", "b") for side in (right, left) for tag in side):
            continue

        def read(side):
            text = (side.text or "") + "".join(
                (" " if t.tag == "b" else "") + (t.tail or "") for t in side
            )
            tags = [t.get("n") for t in side.findall("s")]
            return norm(text), AP.get(tags[0]) if tags else None

        es, pos = read(right)
        fr, other = read(left)
        if es and fr and pos and pos == other:
            yield es, fr, pos


def lexical_index(folder, words):
    for name, digest in LEX["DIGESTS"].items():
        verify(folder / name, digest)
    ids, terms, labels = defaultdict(set), defaultdict(set), defaultdict(set)
    for lang in ("spa", "fra"):
        with (folder / f"wn-data-{lang}.tab").open() as source:
            for line in source:
                fields = line.strip().split("\t")
                if len(fields) != 3 or fields[1] != lang + ":lemma":
                    continue
                sid, _, word = fields
                word = norm(word)
                if lang == "spa":
                    if word in words:
                        ids[word].add(sid)
                    terms[sid].add(word)
                else:
                    labels[sid].add(word)
    domains = {}
    with (folder / "data.noun").open(encoding="ascii") as source:
        for line in source:
            if line[0].isdigit():
                offset, number = line.split(maxsplit=2)[:2]
                if int(number) in DOMAINS:
                    domains[offset + "-n"] = DOMAINS[int(number)]
    # Keep the project's narrower roots where available.
    roots = LEX["ROOTS"] | LEX["EXPANDED_ROOTS"]
    subgroups = LEX["noun_categories"](folder / "data.noun", roots)
    for name, offsets in sorted(subgroups.items(), key=lambda t: -len(t[1])):
        for offset in offsets:
            domains[offset + "-n"] = name
    return ids, terms, labels, domains


def add(index, es, fr, pos, origin, gender=None, path=None, sid=None):
    if not fr or not es:
        return
    entry = index[es].setdefault((fr, pos), dict(es=es, fr=fr, pos=POS[pos], sources=[], synsets=[]))
    if origin not in entry["sources"]:
        entry["sources"].append(origin)
    if gender in ("f", "m"):
        entry["gender"] = gender
    if path:
        entry["path"] = path
    if sid and sid not in entry["synsets"]:
        entry["synsets"].append(sid)


def rank(entries):
    # Whole gloss precedes fragments. A matching source improves rank, never credit.
    return sorted(
        entries,
        key=lambda r: (
            -len(r["sources"]),
            "Kaikki" not in r["sources"],
            "Apertium" not in r["sources"],
            len(r["fr"]),
            r["fr"],
            r["pos"],
        ),
    )


def predictions(words, rows, lexdir, apfile):
    idx = defaultdict(dict)
    for es, fr, code, gender, path in rows:
        es, fr = norm(es), norm(fr)
        if es not in words:
            continue
        add(idx, es, fr, code, "Kaikki", gender, path)

    def snapshot():
        return {e: rank(v.values())[:2] for e, v in idx.items()}

    base = snapshot()
    for es, fr, code, gender, _ in rows:
        es, fr = norm(es), norm(fr)
        if es in words and "," in fr and not re.search(r"[()/;]", fr):
            for term in fr.split(","):
                add(idx, es, term.strip(), code, "Kaikki-fragment", gender)
    split = snapshot()
    for es, fr, code in apertium(apfile):
        if es in words:
            add(idx, es, fr, code, "Apertium")
    ap = snapshot()
    ids, terms, labels, domains = lexical_index(lexdir, words)
    for word in sorted(words):
        for sid in sorted(ids[word]):
            code = WN.get(sid[-1])
            if code:
                for fr in sorted(labels[sid]):
                    add(idx, word, fr, code, "WordNet", sid=sid)
    for entries in idx.values():
        for entry in entries.values():
            if len(entry["synsets"]) == 1:
                sid = entry["synsets"][0]
                if sid in domains:
                    entry["suggestedCategory"] = domains[sid]
                entry["relatedCandidates"] = sorted(terms[sid] - {entry["es"]})[:5]
    return base, split, ap, snapshot(), idx


def targets():
    rows = [
        (u["unit"], *r)
        for u in json.loads((ROOT / "data/spoken-topics.json").read_text())
        for r in u["rows"]
    ]
    rows.extend(
        (f"theme-{unit}", *r)
        for _, unit, *r in json.loads((ROOT / "data/spoken-additions.json").read_text())
    )
    cases = []
    for unit, es, fr, _, _, _, pos, *_ in rows:
        # Labels are reserved for scoring. Split by unit before sampling.
        cases.append(dict(unit=unit, es=es, fr=fr, pos=pos))
    return cases


def sample(rows):
    sets = {"trial": [], "reserved": [r for r in rows if r["unit"] == "theme-56"]}
    for multi, limit in ((False, 35), (True, 65)):
        pool = [r for r in rows if r["unit"] != "theme-56" and (" " in bare(r["es"], "es")) == multi]
        sets["trial"].extend(
            sorted(pool, key=lambda x: sha256((x["unit"] + "|" + x["es"]).encode()).digest())[:limit]
        )
    sets["all"] = rows
    return sets


def match(row, entry):
    return row["pos"] == entry["pos"] and entry["fr"] == (
        bare(row["fr"], "fr") if row["pos"] == "Nom" else norm(row["fr"])
    )


def candidates(index, text):
    key = norm(text)
    return index.get(key) or index.get(bare(key, "es"), [])


def measure(rows, indexes):
    result = {}
    for name, index in zip(("local", "fragments", "plus_apertium", "plus_wordnet"), indexes):
        hits = [[match(row, p) for p in candidates(index, row["es"])] for row in rows]
        result[name] = dict(
            offered=sum(map(bool, hits)),
            first=sum(bool(h and h[0]) for h in hits),
            either=sum(map(any, hits)),
        )
    return result


def private_output(path, data):
    if path.resolve().is_relative_to(ROOT):
        raise ValueError("Keep research files outside the repository")
    with path.open("x", encoding="utf8") as out:
        for row in data:
            out.write(json.dumps(row, ensure_ascii=False, sort_keys=True) + "\n")


# Reusable topic anchors. Do not derive these from held-out translations.
CONTEXT = {
    "theme-51": {"agua", "vaso", "café", "bebida", "jugo", "té", "leche", "refresco", "cerveza"},
    "theme-41": {"jabón", "ducha", "dientes", "cara", "manos", "pelo"},
    "theme-47": {"museo", "exposición", "arte", "cuadro", "teatro", "artista", "pintor"},
}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("sources", type=Path)
    p.add_argument("wordnet", type=Path)
    p.add_argument("--out", type=Path, help="New external JSONL file for review")
    p.add_argument("--examples", action="store_true", help="Use the three pinned Tatoeba exports")
    p.add_argument("--input", type=Path, help="Custom JSONL with es and unit only")
    args = p.parse_args()
    sets = sample(targets())
    if args.input:
        rows = [json.loads(s) for s in args.input.read_text().splitlines() if s.strip()]
        if not rows or any(
            set(row) != {"unit", "es"} or not all(isinstance(v, str) and v.strip() for v in row.values())
            for row in rows
        ):
            p.error("Provide only Spanish targets and unit IDs")
        sets = {"custom": rows}
    targets_list = sets.get("all") or sets["custom"]
    words = {word for r in targets_list for word in [norm(r["es"]), bare(r["es"], "es")]}
    base, split, ap, wn, idx = predictions(
        words, dictionary(), args.wordnet, args.sources / "fra-spa.dix"
    )
    report = {
        name: {"size": len(rows), **(measure(rows, [base, split, ap, wn]) if name != "custom" else {})}
        for name, rows in sets.items()
    }
    examples = {}
    if args.examples:
        index = index_pairs(load_pairs(args.sources), [r["es"] for r in targets_list])
        examples = {
            (r["unit"], r["es"]): retrieve(
                index, r["es"], candidates(wn, r["es"]), CONTEXT.get(r["unit"], ())
            )
            for r in targets_list
        }
        for key, rows in sets.items():
            found = [examples[r["unit"], r["es"]] for r in rows]
            report[key]["examples"] = dict(
                hasPair=sum(bool(e) for e in found),
                pairedGloss=sum(bool(e and e[0]["matchedGlosses"]) for e in found),
            )
    if args.out:
        private_output(
            args.out,
            (
                dict(
                    unit=r["unit"],
                    es=r["es"],
                    review=True,
                    candidates=candidates(wn, r["es"]),
                    examples=examples.get((r["unit"], r["es"]), []),
                )
                for r in targets_list
            ),
        )
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
