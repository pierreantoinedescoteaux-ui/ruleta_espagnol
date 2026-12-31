"""Frozen, deliberately narrow consumer. A request must bind the intended argument.
All generated turns are ungraded. Semantic plausibility never filters an answer.
"""

import re


def de(fr):
    return ("d’" if fr[0].lower() in "aeiouéèêâîôûœ" else "de ") + fr


def surface(f):
    pair = f["features"].get("suppliedArticles")
    return dict(f, es=pair[0], fr=pair[1]) if pair else f


def slot(f, role, edge):
    f = surface(f)
    es, fr = f["es"], f["fr"].replace("'", "’")
    if f["features"].get("senseNote"):
        fr = re.sub(r" \([^()]+\)$", "", fr)
    fr = re.sub(
        r" \((?:Colombie|Espagne|récipient|langue|masculin|féminin|message|presse écrite|téléphonique)\)$",
        "",
        fr,
    )
    if re.search(
        r"[/;()…?!]|\b(?:quelqu’un|quelque chose|alguien|algo)\b", es + " " + fr
    ):
        return None
    if role in ("activity", "duration"):
        if role == "activity":
            es = re.sub(r"\b([a-záéíóúñ]+r)se\b", r"\1me", es)
            fr = re.sub(r"\bs’", "m’", re.sub(r"\bse ", "me ", fr))
            es = re.sub(r"\bsí (mism[oa])\b", r"mí \1", es)
            fr = re.sub(r"\bchez soi\b", "chez moi", fr)
            if re.search(r"\br?\w+rme\b", es) and not re.search(r"\bsus?\b", es):
                fr = re.sub(
                    r"\b(son|sa|ses)\b",
                    lambda m: {"son": "mon", "sa": "ma", "ses": "mes"}[m[0]],
                    fr,
                )
    elif not f["features"].get("frHead"):
        return None
    a, b = edge["action"]
    return (a + " " + es).strip(), (b + " " + fr).strip()


def request(f, role, mode):
    f = surface(f)
    if f["roles"].get(role) is not True:
        return {"skip": "role"}
    edge = f.get("edges", {}).get(role, {})
    fields = ["action", "property"]
    if mode == "plan" and role != "pain":
        fields.extend(["condition", "reason"])
    for field in fields:
        if not edge.get(field):
            return {"skip": field}
    value = slot(f, role, edge)
    if not value:
        return {"skip": "bilingual form"}
    x, y = value
    if role == "pain":
        det = f["features"]["frArticle"]
        link = {"le": "au ", "la": "à la ", "les": "aux ", "l’": "à l’"}.get(det)
        if not link:
            return {"skip": "article"}
        x = ("me duelen " if f["features"]["esNumber"] == "p" else "me duele ") + f[
            "es"
        ]
        y = "j’ai mal " + link + f["features"]["frHead"]
        if mode == "plan":
            es, fr = f"Si {x}, voy a descansar.", f"Si {y}, je vais me reposer."
        else:
            es, fr = (
                f"No puedo ir porque {x}.",
                f"Je ne peux pas y aller parce que {y}.",
            )
    elif mode == "plan":
        c, d = edge["condition"]
        e, g = edge["reason"]
        es, fr = f"Si {c}, voy a {x} porque {e}.", f"Si {d}, je vais {y} parce que {g}."
    elif mode == "desire":
        es, fr = f"Tengo ganas de {x}. ¿Y tú?", f"J’ai envie {de(y)}. Et toi ?"
    else:
        raise ValueError(mode)
    fr = re.sub("^Si (il[s]? )", r"S’\1", fr)
    return dict(
        key=f["key"], mode=mode, role=role, es=es, fr=fr, edge=edge, credit=None
    )


def emit(f):
    return [request(f, r, m) for r in f["edges"] for m in ("plan", "desire")]


# A genuinely new operation on a frozen property. No membership edits.
def pack(f):
    f = surface(f)
    edge = f.get("edges", {}).get("carry", {})
    if edge.get("property") not in ("portable", "orientation", "shelter") or not slot(
        f, "carry", edge
    ):
        return {"skip": "packable object"}
    return dict(
        es="¿Dónde guardo " + f["es"] + "?",
        fr="Où est-ce que je range " + f["fr"] + " ?",
        credit=None,
    )


def paint(f, colors, role, move=False):
    if role not in ("wear", "carry", "buy"):
        return {"skip": "unsupported role"}
    f = surface(f)
    from parts import merchandise

    if role == "buy" and not merchandise(f):
        return {"skip": "purchase requires merchandise"}
    use = "carry" if role == "buy" else role
    edge = f.get("edges", {}).get(use)
    if (
        not edge
        or not edge.get("condition")
        or not edge.get("action")
        or not f["roles"].get(use)
    ):
        return {"skip": "role"}
    if (
        len(colors) != 2
        or len({c["es"] for c in colors}) != 2
        or not all(c["roles"].get("color") for c in colors)
    ):
        return {"skip": "two colors"}
    fs = f["features"]
    if fs.get("esArticle") not in ("el", "la", "los", "las") or not fs.get("esGender"):
        return {"skip": "definite noun"}
    # French plural and elided determiners hide gender. Require another source.
    gender = fs.get("frGender")
    if not gender or fs.get("frArticle") not in ("le", "la", "les", "l’"):
        return {"skip": "French gender"}

    def adj(c):
        es, fr = c["es"], c["fr"]
        if fr not in ("rouge", "noir", "vert", "bleu", "jaune", "gris", "blanc"):
            raise ValueError("unsupported color inflection")
        if fs["esGender"] == "f" and es.endswith("o"):
            es = es[:-1] + "a"
        if fs["esNumber"] == "p":
            es += "s" if es[-1] in "aeiou" else "es"
        if gender == "f" and not fr.endswith("e"):
            fr = "blanche" if fr == "blanc" else fr + "e"
        if fs["frNumber"] == "p" and not fr.endswith("s"):
            fr += "s"
        return es, fr

    try:
        (a, b), (c, d) = map(adj, colors)
    except ValueError:
        return {"skip": "color inflection"}
    x, y = edge["action"]
    p, q = edge["condition"]
    if role == "buy":
        x, y, p, q = (
            "comprar",
            "acheter",
            "la tienda está abierta",
            "le magasin est ouvert",
        )
    plan = "me voy a poner" if move and role == "wear" else "voy a " + x
    art = "la" if fs["esGender"] == "f" and fs["esNumber"] == "s" else fs["esArticle"]
    n = "n" if fs["esNumber"] == "p" else ""
    pl = fs["frNumber"] == "p"
    agr = ("e" if gender == "f" else "") + ("s" if pl else "")
    pron = ("elle" if gender == "f" else "il") + ("s" if pl else "")
    det = "les" if pl else "la" if gender == "f" else "le"
    past, participle = ("vi", "vu") if role == "buy" else ("compré", "acheté")
    return dict(
        es=f"Si {p}, {plan} {f['es']} {a} que {past} ayer porque me gusta{n} más que {art} {c}.",
        fr=f"Si {q}, je vais {y} {f['fr']} {b} que j’ai {participle}{agr} hier parce qu’{pron} me {'plaisent' if pl else 'plaît'} plus que {det} {d}.".replace(
            "Si il ", "S’il "
        ),
        credit=None,
    )


def transfer(link, known, new, role):
    """Evidence-free handoff. Keep the hidden response OUT of the partner turn.
    The caller selects a target and familiar anchors. Nothing below updates progress.
    """
    from parts import join

    if link["kind"] != "modal" or link["features"]["link"] != "tengo ganas de":
        return {"skip": "outside lesson"}
    if (
        known["key"] == new["key"]
        or known["es"] == new["es"]
        or known["fr"] == new["fr"]
    ):
        return {"skip": "same example"}
    lesson = join(link, known, "activity")
    reply = join(link, new, role)
    if "skip" in lesson or "skip" in reply:
        return {"skip": "missing argument"}
    positions = {
        "drink": "¿Qué se te antoja tomar?",
        "eat": "¿Qué se te antoja comer?",
        "read": "¿Qué te gustaría leer?",
        "visit": "¿Qué quieres visitar?",
        "activity": "¿Qué te apetece hacer el fin de semana?",
    }
    if role not in positions:
        return {"skip": "partner"}
    return dict(
        introduce={
            "fr": "Pour dire « avoir envie de », garde de avant l’infinitif.",
            "model": lesson,
        },
        focus={"cue": lesson["fr"], "gap": lesson["es"].replace(" de ", " ___ ", 1)},
        later={"partner": positions[role], "cue": reply["fr"]},
        lessSupport={"partner": positions[role]},
        privateModel=reply,
        target=link["key"],
        credit=None,
    )


def contrast(f, prop):
    from parts import reason

    return [task for r in f["edges"] if "skip" not in (task := reason(f, prop, r))]


def precaution(f):
    """An explicit written contraindication can teach a negative decision."""
    f = surface(f)
    if f["kind"] != "unfit" or not f["features"].get("frHead"):
        return {"skip": "no stated caution"}
    if f["features"]["caution"] == "not potable":
        return dict(
            es="No voy a beber " + f["es"] + " porque me puede hacer daño.",
            fr="Je ne vais pas boire "
            + f["fr"]
            + " parce que ça peut me faire du mal.",
            credit=None,
        )
    return dict(
        es="Por seguridad, voy a evitar " + f["es"] + ".",
        fr="Par précaution, je vais éviter " + f["fr"] + ".",
        credit=None,
    )


def exchange(snapshot, known, role, context=""):
    """Unscored handoff. The caller supplies a familiar Spanish action.
    Show the model once. Return two partner turns without leaking the answer.
    """
    from engine import query

    facts = snapshot["index"].values()
    links = [
        f
        for f in facts
        if f["kind"] == "modal" and f["features"].get("link") == "tengo ganas de"
    ]
    anchors = [f for f in facts if f["es"] == known and "activity" in f["edges"]]
    if len(links) != 1 or len(anchors) != 1:
        return {"skip": "need an unambiguous supported action and target"}
    for f in query(snapshot, role, context, len(facts)):
        trial = transfer(links[0], anchors[0], f, role)
        if "skip" not in trial:
            trial.pop("privateModel")
            trial["source"] = f["source"]
            # The least supported turn takes a second, different complement.
            for target, setting in [
                ("eat", "hunger"),
                ("visit", "travel"),
                ("read", "read"),
            ]:
                if target == role:
                    continue
                for other in query(snapshot, target, setting):
                    if other["key"] == f["key"]:
                        continue
                    extra = transfer(links[0], anchors[0], other, target)
                    if "skip" not in extra:
                        trial["lessSupport"] = extra["lessSupport"]
                        trial["laterSource"] = other["source"]
                        return trial
            return trial
    return {"skip": "missing new setting"}


def related(f):
    """An explicit derivative supports form recall and asking for more information.
    Preserve ambiguity in both languages. No deduction about the underlying event.
    """
    if f["kind"] != "derivation":
        return {"skip": "no attested derivative"}
    fs = f["features"]
    if not f["es"].startswith(("el ", "la ")) or not fs["gloss"].startswith(
        ("le ", "la ", "l’")
    ):
        return {"skip": "unsupported determiner"}
    es = "del " + f["es"][3:] if f["es"].startswith("el ") else "de " + f["es"]
    fr = (
        "du " + fs["gloss"][3:]
        if fs["gloss"].startswith("le ")
        else "de " + fs["gloss"]
    )
    return dict(
        anchor=fs["lemma"],
        stem=fs["stem"],
        gloss=fs["gloss"],
        partner="Cuéntame, ¿qué te interesa?",
        cue="Je veux en savoir plus à propos " + fr + ".",
        privateModel="Quiero saber más " + es + ".",
        credit=None,
    )
