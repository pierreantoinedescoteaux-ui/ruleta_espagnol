"""Test whether a Spanish word supports a particular French span. No training or publication."""

import argparse
import json
import re
from collections import Counter
from pathlib import Path
from time import perf_counter

import production_trial as t
from offline_es_fr import Translator
from scale_trial import examples, inflected

# Known positive and nearby wrong Spanish word for each cue, two uses of each spelling.
PROBES = [
    ("banco", "parque", "banc", "El banco del parque está mojado.", "Le banc du parc est mouillé."),
    ("banco", "dinero", "banque", "Dejé el dinero en el banco.", "J’ai laissé l’argent à la banque."),
    ("carta", "correo", "lettre", "Envié la carta por correo.", "J’ai envoyé la lettre par la poste."),
    (
        "carta",
        "restaurante",
        "carte",
        "Pedí la carta del restaurante.",
        "J’ai demandé la carte du restaurant.",
    ),
    ("gato", "cama", "chat", "El gato duerme en mi cama.", "Le chat dort sur mon lit."),
    (
        "gato",
        "rueda",
        "cric",
        "Necesito un gato para cambiar la rueda.",
        "Il me faut un cric pour changer la roue.",
    ),
    ("hoja", "árbol", "feuille", "La hoja del árbol es verde.", "La feuille de l’arbre est verte."),
    (
        "hoja",
        "cuchillo",
        "lame",
        "La hoja del cuchillo está afilada.",
        "La lame du couteau est tranchante.",
    ),
    ("muñeca", "niña", "poupée", "La niña juega con una muñeca.", "La fille joue avec une poupée."),
    ("muñeca", "reloj", "poignet", "Llevo el reloj en la muñeca.", "Je porte la montre au poignet."),
    ("planta", "agua", "plante", "La planta necesita agua.", "La plante a besoin d’eau."),
    ("planta", "segunda", "étage", "Vivo en la segunda planta.", "J’habite au deuxième étage."),
    ("vela", "barco", "voile", "La vela del barco es blanca.", "La voile du bateau est blanche."),
    ("vela", "mesa", "bougie", "Encendí la vela de la mesa.", "J’ai allumé la bougie sur la table."),
    ("copa", "vino", "verre", "Quiero una copa de vino.", "Je voudrais un verre de vin."),
    ("copa", "equipo", "coupe", "El equipo ganó la copa.", "L’équipe a gagné la coupe."),
]
TOK = re.compile(r"[^\W_]+")


def cue_span(text, gloss):
    target = examples.tokens(gloss)
    matches = list(TOK.finditer(text))
    hits = []
    for i in range(len(matches) - len(target) + 1):
        segment = matches[i : i + len(target)]
        candidate = tuple(t.norm(m[0]) for m in segment)
        if target and (candidate == target or inflected(candidate, target)):
            hits.append((segment[0].start(), segment[-1].end()))
    if len(hits) == 1:
        return hits[0]


def ablations(word, foil, fr, es, line):
    # Marian was trained on straight apostrophes. Keep offsets in the same string.
    line = line.replace("’", "'")
    loc = cue_span(line, fr)
    if not loc:
        return []
    words = list(TOK.finditer(es))

    def remove(key):
        hits = [w for w in words if t.norm(w[0]) == key]
        if len(hits) != 1:
            return None
        w = hits[0]
        return " ".join((es[: w.start()] + es[w.end() :]).split())

    source = [es, remove(word), remove(foil)]
    if not all(source) or len(set(source)) != 3:
        return []
    return [(s, line, *loc) for s in source]


def support(values):
    if not values or any(x is None for x in values):
        return "unknown"
    whole, missing, control = values
    if min(whole, control) - missing > 0.5:
        return "target"
    if min(whole, missing) - control > 0.5:
        return "rival"
    return "unclear"


def control(row):
    if row.get("competingWords"):
        return row["competingWords"][0]
    word, _, _, es = row["draft"][:4]
    return max((w for w in examples.tokens(es) if w != word and len(w) > 2), key=len, default="")


def evaluate(model, probes):
    blocks = [ablations(*x) for x in probes]
    result = iter(model.conditional([entry for block in blocks for entry in block]))
    return [support([next(result) for _ in block]) for block in blocks]


def example_risks(card):
    """Warnings, never automatic substitutions. Check supporting words as well as the target."""
    word, _, _, es, fr = card["draft"][:5]
    spanish, french = set(examples.tokens(es)), set(examples.tokens(fr))
    flags = []
    if re.search(r"\b(\w+)\s+n['’]\1\b|\w\s+-\s+\w", fr, re.I):
        flags.append("French repetition or spacing")
    if (
        "gato" in spanish
        and spanish.intersection({"rueda", "neumático", "llanta"})
        and "levantar" in spanish
        and "chat" in french
    ):
        flags.append("jack or animal")
    if "intachable" in spanish and "inaccessible" in french:
        flags.append("impeccable or inaccessible")
    domain = card["path"][-1]
    if domain == "Espaces et plantes" and "planta" in spanish and "usine" in french:
        flags.append("plant or factory")
    if domain in {"Mammifères", "Insectes", "Oiseaux", "Autres animaux"} and re.search(
        r"\bes (?:una? )?" + re.escape(word) + r"\b", es.casefold()
    ):
        if (
            spanish.intersection({"madre", "padre", "hombre", "mujer", "hermano", "persona"})
            or es[:1].isupper()
            and es.split()[0].lower()
            not in {"el", "la", "un", "una", "este", "esta", "ese", "esa", "es"}
        ):
            flags.append("possible metaphor")
    return flags


def review_step(card, signal):
    # Signal alone can never provide a category, resolve a homograph or approve a lesson.
    if len(card["dictionaryReadings"]) > 1:
        return "split meanings"
    if signal != "target" or card["route"] != "review first":
        return "verify sense"
    if card["missingSlot"] or card["sharedPrompt"]:
        return "clarify prompt"
    if example_risks(card):
        return "check example"
    if card["path"][0] != "Essai":
        return "inspect mapped draft"
    if card.get("dictionaryPath"):
        return "verify dictionary category"
    return "needs topic"


def run(args):
    start = perf_counter()
    if args.out.resolve().is_relative_to(t.ROOT) or args.out.exists():
        raise ValueError("New external file required")
    model = Translator(args.model)
    examples_run = evaluate(model, PROBES)
    print("Known prompts", Counter(examples_run), flush=True)
    rows = [json.loads(r)["candidate"] for r in args.queue.read_text().splitlines()]
    rows = [x for x in rows if x]
    probes = [(c["draft"][0], control(c), c["draft"][1], *c["draft"][3:5]) for c in rows]
    verdict = evaluate(model, probes)
    report = [
        dict(
            word=r["draft"][0],
            gloss=r["draft"][1],
            rival=p[1],
            support=s,
            method=r["method"],
            route=r["route"],
        )
        for r, p, s in zip(rows, probes, verdict, strict=True)
    ]
    for entry, card in zip(report, rows, strict=True):
        entry["warnings"] = example_risks(card)
        entry["step"] = review_step(card, entry["support"])
    print("Review", Counter(r["step"] for r in report))
    print(
        "Mapped by method", Counter(r["method"] for r in report if r["step"] == "inspect mapped draft")
    )
    t.private_output(args.out, report)
    print("Probes", examples_run)
    for route in ["review first", "check sense", "check alignment"]:
        print(route, Counter(r["support"] for r in report if r["route"] == route))
    print("Seconds", round(perf_counter() - start, 2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    parser.add_argument("queue", type=Path)
    parser.add_argument("out", type=Path)
    run(parser.parse_args())
