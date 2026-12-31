"""Additional reusable slots. Keep lexical cues separate from generated clauses."""

from functools import lru_cache
from collections import defaultdict
import re
from signals import DATA

# Properties license an explanation, never a ban or a fact about a real object.
FITS = {
    "price": ("barato caro económico costoso", "wear carry eat drink read"),
    "taste": ("rico delicioso sabroso fresco dulce", "eat drink"),
    "opening": ("abierto cerrado", "visit"),
    "size": ("grande pequeño enorme ligero pesado", "wear carry"),
    "capacity": ("lleno vacío libre disponible", "ride"),
}
JOIN = {
    "porque": "cause",
    "aunque": "concession",
    "pero": "contrast",
    "sino": "correction",
}


@lru_cache(None)
def adjectives():
    base = defaultdict(set)
    table = defaultdict(set)
    if DATA and (DATA / "fr.tsv").exists():
        with (DATA / "fr.tsv").open() as src:
            for line in src:
                word, _, lemma, pos, g, n = line.split("\t", 6)[:6]
                if pos == "ADJ":
                    base[word].add(lemma)
                    table[lemma, g, n].add(word)
    return base, table


def agree(es, gender, number):
    if es.endswith("o") and gender == "f":
        es = es[:-1] + "a"
    if number == "p":
        es += "s" if es[-1] in "aeiou" else "es"
    return es


def fr_adj(word, g, n):
    if word == "bon marché":
        return word
    bases, table = adjectives()
    choices = set()
    for lemma in bases[word]:
        for gender in (g, ""):
            for number in (n, ""):
                choices.update(table[lemma, gender, number])
    return next(iter(choices)) if len(choices) == 1 else None


def patterns(es, fr, forms):
    # Extract bilingual quoted source/target as a form link only. A derivative
    # is not necessarily a name for the action in ordinary use.
    quoted = re.findall("«\\s*(.*?)\\s*»", fr)
    if len(quoted) == 2 and quoted[0] in forms:
        lemma = quoted[0]
        stem = lemma[:-2]
        target = es.split()[-1]
        if len(stem) >= 3 and target.startswith(stem):
            return "derivation", dict(
                lemma=lemma, stem=stem, suffix=target[len(stem) :], gloss=quoted[1]
            )
    if es in JOIN:
        return "connector", dict(function=JOIN[es])
    for prop, (words, roles) in FITS.items():
        for lemma in words.split():
            if es in {agree(lemma, g, n) for g in "mf" for n in "sp"}:
                gloss = re.split(" ou |,| \\(", fr)[0]
                return "property", dict(
                    base=lemma, frBase=gloss, property=prop, compatible=roles.split()
                )
    # Mode, person and complement are independent of the action that follows.
    text = es.strip("¿?… .")
    cue = re.sub(r" \\(.*?\\)$", "", fr).strip(" ?….")
    cue = cue.removesuffix(" (politesse)").strip(" ?….")
    if text in (
        "tengo ganas de",
        "tenemos ganas de",
        "me gustaría",
        "quiero",
        "podemos",
        "deberíamos",
        "deberías",
        "podrías",
        "podría usted",
        "quisiera",
        "tengo que",
        "hay que",
        "voy a",
    ):
        person = (
            "we"
            if text.endswith(("mos", "íamos"))
            else "you"
            if text.endswith("ías")
            else "formal"
            if "usted" in text
            else "me"
        )
        return "modal", dict(
            link=text, frLink=cue, person=person, question=es.startswith("¿")
        )
    return None


def merchandise(f):
    # Readability alone does not establish a sellable object. A printed edition
    # can supply a second, physical role. Even a portable credential needs review.
    return f["kind"] in (
        "printed",
        "portable",
        "container",
        "wearable",
        "warm",
        "boots",
        "rainGear",
        "topical",
        "edible",
        "beverage",
    )


def reason(f, p, role):
    """Use one new property, over a different sense. Gender is language local."""
    from tasks import surface

    f = surface(f)
    a, b = f["features"], p["features"]
    edge = f["edges"].get(role)
    if p["kind"] != "property" or not edge or role not in b["compatible"]:
        return {"skip": "incompatible property"}
    if (
        not a.get("frGender")
        or not a.get("esGender")
        or "(" in f["fr"]
        or "?" in f["fr"]
    ):
        return {"skip": "agreement or label"}
    es = agree(b["base"], a["esGender"], a["esNumber"])
    fr = fr_adj(b["frBase"], a["frGender"], a["frNumber"])
    if not fr:
        return {"skip": "French adjective"}
    plural = a["esNumber"] == "p"
    plural_fr = a["frNumber"] == "p"
    cop = (
        ("están" if plural else "está")
        if b["property"] in ("taste", "capacity", "opening")
        else "son"
        if plural
        else "es"
    )
    pron = ("elle" if a["frGender"] == "f" else "il") + ("s" if plural_fr else "")
    x, y = edge["action"]
    if b["property"] == "price":
        if not merchandise(f):
            return {"skip": "price requires merchandise"}
        x, y = "comprar", "acheter"
    neg = b["base"] in ("caro", "costoso", "cerrado", "lleno", "pesado")
    a1 = "no voy a" if neg else "voy a"
    b1 = "je ne vais pas" if neg else "je vais"
    return dict(
        es=f"Si tengo tiempo, {a1} {x} {f['es']} porque {cop} {es}.",
        fr=f"Si j’ai le temps, {b1} {y} {f['fr']} parce qu’{pron} {'sont' if plural_fr else 'est'} {fr}.",
        keys=[f["key"], p["key"]],
        property=b["property"],
        credit=None,
    )


def join(link, f, role):
    from tasks import slot, de

    if (
        role not in f["edges"]
        or role == "pain"
        or link["kind"] not in ("modal", "connector")
    ):
        return {"skip": "frame"}
    edge = f["edges"][role]
    args = slot(f, role, edge)
    if not args:
        return {"skip": "form"}
    es, fr = args
    b = link["features"]
    if link["kind"] == "modal":
        if b["person"] != "me" and (
            f["features"].get("attached")
            or es.startswith("ponerme")
            or fr.startswith(("me ", "m’"))
        ):
            return {"skip": "person"}
        if any(w in b["frLink"] for w in ("/", "(", "…")):
            return {"skip": "ambiguous modal"}
        x = b["link"] + " " + es
        y = b["frLink"]
        y = y[:-3] + " " + de(fr) if y.endswith(" de") else y + " " + fr
        x, y = x[0].upper() + x[1:], y[0].upper() + y[1:]
        x, y = ("¿" + x + "?", y + " ?") if b["question"] else (x + ".", y + ".")
    elif b["function"] == "cause":
        x = "Voy a " + es + " porque " + edge["reason"][0] + "."
        y = "Je vais " + fr + " parce que " + edge["reason"][1] + "."
    elif b["function"] == "contrast":
        x = "Quiero " + es + ", pero no puedo hoy."
        y = "Je veux " + fr + ", mais je ne peux pas aujourd’hui."
    elif b["function"] == "concession":
        x = "Aunque tengo poco tiempo, voy a " + es + "."
        y = "Même si j’ai peu de temps, je vais " + fr + "."
    else:
        x = "No voy a descansar, sino a " + es + "."
        y = "Je ne vais pas me reposer, mais plutôt " + fr + "."
    return dict(es=x, fr=y, keys=[link["key"], f["key"]], credit=None)
