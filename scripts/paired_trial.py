"""Offline matched review. Keep the Spanish inputs fixed, hide the source of each French alternative."""

import argparse
import json
from collections import Counter
from hashlib import sha256
from math import comb
from pathlib import Path

import production_trial as t
import scale_trial as s
from wave_trial import lines

SEED = "ruleta-pair-01"
N = 24


def key(label):
    return sha256((SEED + label).encode()).hexdigest()


# Authored contrasts. These are part of the reviewer's calibration only.
CONTROLS = [
    (
        "el gato",
        "le cric",
        "Usa el gato para levantar el coche.",
        "Utilise le cric pour soulever la voiture.",
        "YY",
    ),
    (
        "el gato",
        "le chat",
        "Usa el gato para levantar el coche.",
        "Utilise le chat pour soulever la voiture.",
        "NN",
    ),
    (
        "el banco",
        "le banc",
        "Me siento en el banco del parque.",
        "Je m’assieds sur le banc du parc.",
        "YY",
    ),
    (
        "el banco",
        "la banque",
        "Me siento en el banco del parque.",
        "Je m’assieds sur le banc du parc.",
        "NY",
    ),
    (
        "la carta",
        "la lettre",
        "Recibí la carta de mi hermana.",
        "J’ai reçu la carte du restaurant.",
        "YN",
    ),
    ("correr", "courir", "Me gusta correr por la mañana.", "J’aime courir le matin.", "YY"),
    ("la planta", "la plante", "Riego la planta cada día.", "J’arrose l’usine chaque jour.", "YN"),
    ("el puente", "le pont", "Cruzamos el puente a pie.", "Nous traversons le pont à pied.", "YY"),
]


def make(cache, wave):
    saved = json.loads(cache.read_text())
    mt = saved["payload"]
    if saved["checksum"] != s.digest(mt) or mt["history"] != s.digest(s.history()):
        raise ValueError("Wrong historical comparison")
    book = mt["translation"]
    selected = {}
    for row in s.history():
        es, fr, _, line, translation, pos, *_ = row
        band = "phrase" if " " in (t.bare(es, "es") if pos == "Nom" else es) else "single"
        selected.setdefault(band, []).append((es, line, fr, translation))
    pairs = {}
    for band, items in selected.items():
        for es, line, fr, translation in sorted(
            items, key=lambda item: key("sample" + item[0] + item[1])
        )[:N]:
            units = [(fr, translation), (book[es], book[line])]
            pairs[key("id" + line + es)[:7]] = (band, [(es, g, line, h) for g, h in units])
    if len(pairs) != 2 * N:
        raise ValueError("Repeated target")
    # A separate sample from the previously unpaired complete draft pipeline.
    fresh = [r["candidate"]["draft"] for r in lines(wave) if r.get("step") == "inspect mapped draft"]
    for es, fr, _, line, translation, *_ in sorted(fresh, key=lambda d: key("fresh" + d[0]))[:N]:
        pairs[key("id" + line + es)[:7]] = ("fresh", [(es, fr, line, translation)])
    for es, fr, line, translation, expected in CONTROLS:
        pairs[key("id" + line + es + fr)[:7]] = ("control" + expected, [(es, fr, line, translation)])
    return pairs


def review(pairs, person):
    result = {}
    for code, (band, group) in pairs.items():
        flip = int(key(person + code)[0], 16) % 2
        versions = group[::-1] if flip else group
        row = [code, group[0][0], group[0][2]]
        for _, fr, _, line in versions:
            row.extend([fr, line])
        result[code] = (flip, row)
    return sorted(result.values(), key=lambda r: key(person + "order" + r[1][0]))


def followup(path):
    cards = lines(path)
    pairs = {}
    for opt in ("one", "several"):
        group = [c for c in cards if c["reverse"] == opt]
        for c in sorted(group, key=lambda c: key("overlap" + c["word"]))[:20]:
            es, g, line, f = [c[k] for k in ("word", "gloss", "example", "translation")]
            pairs[key("id" + es + line)[:7]] = (opt, [(es, g, line, f)])
    return pairs


def tasks(pairs, out, people, suffix=""):
    for person in people:
        with (out / (person + suffix + ".tsv")).open("x") as f:
            for _, row in review(pairs, person):
                print(*row, sep="\t", file=f)


def prepare(args):
    pairs = make(args.cache, args.wave)
    args.out.mkdir()
    tasks(pairs, args.out, ("east", "west", "north"))
    if args.followup:
        extra = followup(args.followup)
        tasks(extra, args.out, ("north", "west"), "2")


def followup_scores(args):
    pairs = followup(args.followup)
    votes = [
        check_labels(pairs, p, (args.out / (p + "2.txt")).read_text().splitlines(), "2", args.out)
        for p in ("north", "west")
    ]
    scores = {}
    for opt in ("one", "several", "combined"):
        ids = [k for k, (b, _) in pairs.items() if opt == "combined" or opt == b]
        scores[opt] = dict(
            rows=len(ids),
            cue=sum(all(r[k][0][0] == "Y" for r in votes) for k in ids),
            both=sum(all(r[k][0] == "YY" for r in votes) for k in ids),
            sentence=sum(all(r[k][0][1] == "Y" for r in votes) for k in ids),
        )
    return scores


def check_labels(pairs, person, labels, suffix, out):
    actual = (out / (person + suffix + ".tsv")).read_text().splitlines()
    if actual != ["\t".join(row) for _, row in review(pairs, person)]:
        raise ValueError("Review sample has changed")
    results = {}
    for (flip, row), line in zip(review(pairs, person), labels, strict=True):
        code, *grades = line.split()
        if (
            code != row[0]
            or len(grades) != len(pairs[code][1])
            or any(g not in ("YY", "YN", "NY", "NN") for g in grades)
        ):
            raise ValueError("Check " + person + " near " + row[0] + " got " + code)
        if len(grades) == 2 and row[3:5] == row[5:] and grades[0] != grades[1]:
            raise ValueError("Inconsistent scores for identical versions " + code)
        results[code] = grades[::-1] if flip else grades
    return results


def cue_hit(record):
    _, fr, _, line = record
    text = s.examples.tokens(line)
    cue = s.examples.tokens(t.bare(fr, "fr"))
    if not cue:
        return False
    return s.examples.contains(text, cue) or s.inflected(text, cue)


def contrast(wins, losses):
    # Two-sided sign test of discordant matched pairs. Exploratory, no quality certificate.
    n = wins + losses
    return round(min(1, 2 * sum(comb(n, k) for k in range(min(wins, losses) + 1)) / 2**n), 6)


def evaluate(args):
    pairs = make(args.cache, args.wave)
    judges = [
        check_labels(pairs, p, (args.out / (p + ".txt")).read_text().splitlines(), "", args.out)
        for p in ("east", "west", "north")
    ]
    groups = {}
    sample = []
    for band in ("single", "phrase", "combined", "fresh", "control"):
        counts = Counter()
        for k, (b, options) in pairs.items():
            if not (b.startswith(band) or (band == "combined" and b in ("single", "phrase"))):
                continue
            counts["rows"] += 1
            scores = []
            majority = []
            for i, record in enumerate(options):
                a, h, j = [r[k][i] for r in judges]
                tag = "new" if b == "fresh" else ("model" if i else "course")
                if b.startswith("control"):
                    for name, g in [("east", a), ("west", h), ("north", j)]:
                        counts[name + "Correct"] += g == b[-2:]
                    continue
                if band != "combined":
                    sample.append([k, b, tag, a, h, j, *record])
                ok = a == h == "YY"
                scores.append(ok)
                votes = sum(g == "YY" for g in (a, h, j))
                majority.append(votes >= 2)
                counts[tag + "Calibrated"] += h == j == "YY"
                counts[tag + "North"] += j == "YY"
                counts[tag + "Majority"] += votes >= 2
                counts[tag + "Unanimous"] += votes == 3
                counts[tag + "MajorityCue"] += sum(g[0] == "Y" for g in (a, h, j)) >= 2
                counts[tag + "MajoritySentence"] += sum(g[1] == "Y" for g in (a, h, j)) >= 2
                counts[tag + "Both"] += ok
                counts[tag + "Cue"] += a[0] == h[0] == "Y"
                counts[tag + "Sentence"] += a[1] == h[1] == "Y"
                counts[tag + "East"] += a == "YY"
                counts[tag + "West"] += h == "YY"
                counts[tag + "Disagree"] += (a == "YY") != (h == "YY")
                hit = cue_hit(record)
                counts[tag + "Flagged"] += not hit
                counts[tag + "FlaggedGood"] += not hit and ok
                counts[tag + "PassedBad"] += hit and not ok
            if len(scores) == 2:
                counts["onlyCourse"] += scores[0] and not scores[1]
                counts["onlyModel"] += scores[1] and not scores[0]
                counts["majorityOnlyCourse"] += majority[0] and not majority[1]
                counts["majorityOnlyModel"] += majority[1] and not majority[0]
                counts["both"] += all(scores)
                counts["neither"] += not any(scores)
        if band in ("single", "phrase", "combined"):
            counts["majoritySignP"] = contrast(
                counts["majorityOnlyCourse"], counts["majorityOnlyModel"]
            )
            counts["signP"] = contrast(counts["onlyCourse"], counts["onlyModel"])
        groups[band] = dict(counts)
    book = json.loads(args.cache.read_text())["payload"]["translation"]
    groups["fullCueCheck"] = {
        "total": len(s.history()),
        "course": sum(cue_hit((es, fr, line, h)) for es, fr, _, line, h, *_ in s.history()),
        "model": sum(cue_hit((es, book[es], line, book[line])) for es, _, _, line, *_ in s.history()),
    }
    if args.followup:
        groups["followup"] = followup_scores(args)
    print(json.dumps(groups, indent=2, sort_keys=True))
    with (args.out / "grades.tsv").open("w") as f:
        for row in sample:
            print(*row, file=f, sep="\t")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    for field in ("cache", "wave", "out"):
        p.add_argument(field, type=Path)
    p.add_argument("--followup", type=Path)
    p.add_argument("--score", action="store_true")
    args = p.parse_args()
    if args.out.resolve().is_relative_to(t.ROOT):
        raise ValueError("Choose an external output")
    (evaluate if args.score else prepare)(args)
