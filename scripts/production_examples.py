"""Retrieve attributed Spanish/French examples for offline editorial review."""

import bz2
import re
import unicodedata
from collections import defaultdict
from hashlib import sha256

FILES = {
    "spa-fra_links.tsv.bz2": "fb7d97fdfd2cde05eeadc406d1ec2501ecd503eed1c12aff8e1ac912cb853beb",
    "spa_sentences_detailed.tsv.bz2": "727197de7bc6303dfb566e913a829ee2a4b5950a51fda6225ebcd7021260f8f7",
    "fra_sentences_detailed.tsv.bz2": "d353c3f11199300d199045209b666648e39888022772602ec9c8d37697947558",
}


def tokens(text):
    return tuple(re.findall(r"[^\W_]+", unicodedata.normalize("NFC", text).casefold()))


def contains(sentence, word):
    return bool(word) and any(
        sentence[i : i + len(word)] == word for i in range(len(sentence) - len(word) + 1)
    )


def attributed(path, lang, ids):
    found = {}
    with bz2.open(path, "rt", encoding="utf8") as rows:
        for line in rows:
            sid, code, text, author, *_ = line.rstrip("\n").split("\t")
            if sid in ids and code == lang and author.strip() not in ("", r"\N") and text.strip():
                found[sid] = [text, author]
    return found


def load_pairs(folder):
    # Pin both sentence tables and the link table to the same dated snapshot.
    for name, digest in FILES.items():
        if sha256((folder / name).read_bytes()).hexdigest() != digest:
            raise ValueError("Unexpected Tatoeba snapshot for " + name)
    with bz2.open(folder / "spa-fra_links.tsv.bz2", "rt", encoding="utf8") as source:
        links = sorted(set(tuple(s.split()) for s in source))
    spanish = attributed(folder / "spa_sentences_detailed.tsv.bz2", "spa", {es for es, _ in links})
    french = attributed(folder / "fra_sentences_detailed.tsv.bz2", "fra", {fr for _, fr in links})
    for es, fr in links:
        if es in spanish and fr in french:
            yield [es, *spanish[es], fr, *french[fr]]


def index_pairs(pairs, queries):
    starts = defaultdict(set)
    for text in queries:
        seq = tokens(text)
        if seq:
            starts[seq[0]].add(len(seq))
    idx = defaultdict(list)
    for pair in pairs:
        esid, es, author, frid, fr, translator = pair
        span, translation = tokens(es), tokens(fr)
        if (
            not 3 <= len(span) <= 12
            or not 2 <= len(translation) <= 18
            or not author
            or not translator
            or not esid.isdecimal()
            or not frid.isdecimal()
            or re.search(r"[<>{}\t]|https?://", es + fr)
        ):
            continue
        keys = {
            span[i : i + n] for i, w in enumerate(span) for n in starts.get(w, ()) if i + n <= len(span)
        }
        for key in keys:
            idx[key].append((pair, span, translation))
    return idx


def warnings(seq, span):
    """Triage only. A clean flag list never proves a correct translation."""
    i = next(i for i in range(len(span)) if span[i : i + len(seq)] == seq)
    left, right = span[:i], span[i + len(seq) :]
    flags = []
    if left[-1:] in [("no",), ("ni",), ("nunca",)] and len(seq) > 1:
        flags.append("negated target")
    if seq == ("cada", "vez") and right[:1] in [("más",), ("menos",)]:
        flags.append("comparative")
    if seq == ("luego",) and right[:1] == ("de",):
        flags.append("luego de")
    if any(w in span for w in ("vosotros", "vosotras", "vuestro", "vuestra")):
        flags.append("regional form")
    return flags


def retrieve(idx, target, readings, context=()):
    # Require a contiguous target. Do not use the reference French answer.
    seq = tokens(target)
    ranked = []
    for pair, es, fr in idx.get(seq, []):
        cues = [r["fr"] for r in readings if contains(fr, tokens(r["fr"]))]
        # Keep lines that can show the target in context. Respect any accents.
        flags = warnings(seq, es)
        overlap = sorted(set(context).intersection(es).difference(seq))
        score = (
            bool(flags),
            not overlap,
            not cues,
            abs(len(es) - 6),
            abs(len(fr) - len(es)),
            pair[0],
            pair[3],
        )
        ranked.append((score, pair, cues, flags, overlap))
    result = []
    seen = set()
    for _, (a, example, author, b, translation, translator), cues, flags, overlap in sorted(ranked):
        if tokens(example) in seen:
            continue
        seen.add(tokens(example))
        result.append(
            dict(
                example=example,
                translation=translation,
                matchedGlosses=cues,
                warnings=flags,
                contextWords=overlap,
                source="Tatoeba",
                ids=[a, b],
                authors=[author, translator],
                links=["https://tatoeba.org/en/sentences/show/" + i for i in (a, b)],
                terms="https://tatoeba.org/en/terms_of_use",
            )
        )
        if len(result) == 2:
            break
    return result
