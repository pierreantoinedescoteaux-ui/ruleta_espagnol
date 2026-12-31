"""Form-level transfer. Never treat shared morphology as a meaning or an answer."""

from collections import defaultdict
from functools import lru_cache
import re

SUBJECTS = {
    "yo": (0, "hablo"),
    "tú": (1, "hablas"),
    "ella": (2, "habla"),
    "él": (2, "habla"),
    "usted": (2, "habla"),
    "nosotros": (3, "hablamos"),
    "nosotras": (3, "hablamos"),
    "ustedes": (4, "hablan"),
    "ellos": (4, "hablan"),
    "ellas": (4, "hablan"),
}


@lru_cache(None)
def personal():
    from language import resources

    results = defaultdict(list)
    for inf, variants in resources()[0].items():
        for tense, value in zip(
            ["pres", None, "pret", "impf", "fut", "cond"], variants
        ):
            if tense:
                results[value].append((inf, tense))
    return results


def grammatical(es, fr, forms):
    if es in SUBJECTS and re.match(r"^(?:je|tu|il|elle|nous|vous|ils|elles)\b", fr):
        index, model = SUBJECTS[es]
        return "subject", dict(personIndex=index, example=model)
    if "«" in fr and es.endswith("mente"):
        quoted = re.findall("«\\s*(.*?)\\s*»", fr)
        if len(quoted) == 2:
            lemma = quoted[0]
            if (lemma[:-1] + "a" if lemma.endswith("o") else lemma) + "mente" == es:
                return "adverb", dict(stem=es[:-5], lexicalBase=lemma, gloss=quoted[1])
    if es.startswith("¿") and es.endswith("?") and "?" in fr and "…" not in es:
        stem = es.strip("¿?").split()
        if stem[0] in (
            "cómo",
            "por",
            "dónde",
            "cuándo",
            "cuánto",
            "qué",
            "quién",
            "cuál",
            "adónde",
        ):
            return "question", dict(
                answerType={
                    "dónde": "location",
                    "cuándo": "time",
                    "cuánto": "quantity",
                    "cómo": "manner or state",
                    "quién": "person",
                    "adónde": "destination",
                }.get(stem[0], "open")
            )
        if len(stem) == 1 and stem[0].endswith(("amos", "emos", "imos")):
            return "question", dict(answerType="group proposal or polar")
    if re.match(r"^(?:je |j’)", fr) and " " not in es:
        matches = personal().get(es, [])
        if len(matches) == 1:
            lemma, tense = matches[0]
            return "conjugated", dict(lemma=lemma, tense=tense, personIndex=0)
    if es.startswith("voy a ") and fr.startswith("je vais ") and es[6:] in forms:
        return "conjugated", dict(lemma=es[6:], tense="irA", personIndex=0)
    return None
