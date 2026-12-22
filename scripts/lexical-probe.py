"""Offline category evidence for dictionary noun senses. See docs/LEXICAL-SOURCES.md."""
import argparse
from collections import Counter, defaultdict
from hashlib import sha256
import json
from pathlib import Path
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
DIGESTS = {
    "data.noun": "489f145e0f68877c0be5bd0eb4117adaaac52f38f6204eb8d85dbe2158b614cc",
    "wn-data-spa.tab": "0ec37ce94ee2acc63ad6b120e1051f9841d172778cc24adc0023fb8dccf0a7cd",
    "wn-data-fra.tab": "6effab15723bbb482f2922d42eb1db37c8586984ce7735ebfe0a096000b69f86",
}
# Offsets are specific to Princeton WordNet 3.0 nouns.
ROOTS = {"animal": "00015388", "bird": "01503061", "mammal": "01861778",
         "insect": "02159955", "body": "05220461", "fruit": "07705931"}
EXPANDED_ROOTS = {"food": "07555863", "clothing": "03051540",
                 "furniture": "03405725", "vehicles": "04524313"}


def key(text):
    return unicodedata.normalize("NFC", text).casefold().replace("_", " ").strip()


def index(path, lang):
    senses = defaultdict(set)
    with path.open(encoding="utf8") as source:
        for line in source:
            fields = line.rstrip().split("\t")
            if len(fields) == 3 and fields[0].endswith("-n") and fields[1] == lang + ":lemma":
                senses[key(fields[2])].add(fields[0][:-2])
    return senses


def noun_categories(path, roots=ROOTS):
    children = defaultdict(set)
    with path.open(encoding="ascii") as source:
        for line in source:
            if not line[0].isdigit():
                continue
            fields = line.partition("|")[0].split()
            count = 4 + 2 * int(fields[3], 16)
            for i in range(count + 1, count + 1 + 4 * int(fields[count]), 4):
                relation, parent, pos, link = fields[i:i+4]
                if relation == "@" and pos == "n" and link == "0000":
                    children[parent].add(fields[0])

    def branch(root):
        seen, todo = set(), [root]
        while todo:
            current = todo.pop()
            if current not in seen:
                seen.add(current)
                todo.extend(children[current])
        return seen

    groups = {name: branch(offset) for name, offset in roots.items()}
    for name in ("bird", "mammal", "insect"):
        if not groups[name] < groups["animal"]:
            raise ValueError("Unexpected WordNet hierarchy for " + name)
    return groups


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="Directory with the three pinned data files")
    parser.add_argument("--show", choices=list(ROOTS) + list(EXPANDED_ROOTS), help="Print evidence per dictionary row")
    parser.add_argument("--words", nargs="+", help="Limit the displayed rows to these Spanish words")
    parser.add_argument("--candidates", type=Path, help="Create an external JSONL evidence queue, never live cards")
    parser.add_argument("--expanded", action="store_true", help="Also probe food, clothing, furniture and vehicles roots")
    args = parser.parse_args()
    for name, digest in DIGESTS.items():
        if sha256((args.directory / name).read_bytes()).hexdigest() != digest:
            parser.error(f"Unexpected snapshot for {name}. See docs/LEXICAL-SOURCES.md")
    roots = ROOTS | (EXPANDED_ROOTS if args.expanded else {})
    groups = noun_categories(args.directory / "data.noun", roots)
    es = index(args.directory / "wn-data-spa.tab", "spa")
    fr = index(args.directory / "wn-data-fra.tab", "fra")
    text = (ROOT / "js/dictionary-data.js").read_text(encoding="utf8")
    data = json.loads(text.split("export const entries = ", 1)[1].strip().removesuffix(";"))
    nouns = [(entry[0], entry[1]) for entry in data if entry[2] == "n"]
    print(f"{len(nouns)} dictionary noun rows, {sum(key(e) in es for e, _ in nouns)} Spanish noun hits")
    if args.candidates:
        # Emit each sense once. Resolve nested branches to the narrowest match.
        # Neither language alone is enough, even if the requested topic fits.
        suggested = 0
        with args.candidates.open("x", encoding="utf8") as out:
            for spanish, french in nouns:
                pair = es.get(key(spanish), set()) & fr.get(key(french), set())
                inside = [name for name, group in groups.items() if pair & group]
                leaves = [name for name in inside if not any(groups[other] < groups[name] for other in inside)]
                reason = ("no-pair" if not pair else "ambiguous" if len(pair)>1 else
                          "outside" if not leaves else "overlap" if len(leaves)>1 else "candidate")
                row = {"sense":[spanish, french, "n"], "status":reason, "branches":leaves,
                       "synsets":sorted(pair)}
                out.write(json.dumps(row, ensure_ascii=False)+"\n")
                suggested += reason == "candidate"
        print(suggested, "single-sense suggestions, all require review")
    selected = {key(word) for word in args.words or []}
    print("category\tSpanish hits\tsingle\tmultiple\telsewhere\tno pair")
    for name, members in groups.items():
        counts = Counter()
        for spanish, french in nouns:
            candidates = es.get(key(spanish), set())
            if not members & candidates:
                continue
            # Intersect across ALL noun senses first. Filtering on the category
            # first would erase competing senses such as meat vs live poultry.
            pair = candidates & fr.get(key(french), set())
            if not pair:
                status = "no pair"
            elif not pair & members:
                status = "elsewhere"
            elif len(pair) > 1:
                status = "multiple"
            else:
                status = "single"
            counts[status] += 1
            if args.show == name and (not selected or key(spanish) in selected):
                ids = ",".join(offset + "-n" for offset in sorted(pair))
                print(f"  {spanish}\t{french}\t{status}\t{ids}")
        print(name, sum(counts.values()), *(counts[k] for k in
              ("single", "multiple", "elsewhere", "no pair")), sep="\t")


if __name__ == "__main__":
    main()
