"""Scope a claim before inheriting from a head. No rules here grade a learner."""

import re
from functools import lru_cache
from zipfile import ZipFile
from sources import DATA


def qualification(es, fr):
    both = es + " " + fr
    if re.match(
        r"^(?:un[ao]?s?|el|los|las|la) (?:más|menos|otro|otra|mismo|misma)$", es
    ):
        return None, "missing referent"
    if re.match(r"^(?:la|les|une|des) saisons?\b", fr):
        return "season", "seasonal period"
    if re.search(r"\b(?:no|non|im|in)[ -]?potables?\b", both):
        return "unfit", "not potable"
    if re.search(
        r"\b(?:venenos[ao]s?|tóxic[oa]s?|vénéneu(?:x|se|ses)|toxiques?|peligros[oa]s?|dangereu(?:x|se|ses)|contaminad[oa]s?|contaminée?s?|caducad[oa]s?|périmée?s?)\b",
        both,
    ):
        return "unfit", "unsafe qualifier"
    if re.search(r"\b(?:no|non|sans|sin)\s+(?:comestibles?|apt[oa]s?|aptes?)\b", both):
        return "unfit", "not for consumption"
    if re.search(r"\b(?:comestibles?)\b", both):
        return "edible", "explicit property"
    if re.search(r"\b(?:saison|époque|période|heure|minute|journée)s?$", fr):
        return "event", "temporal complement"
    if re.search(
        r"\b(?:de montaña|de turismo|de randonnée|de montagne)\b", both
    ) and re.search(r"\b(?:guía|guide)s?\b", both):
        return None, "agent or handbook"
    if re.search(
        r"\b(?:carpa|tente|bâche|couverture|lampe|torche|brújula|boussole|compas)\b", fr
    ):
        if re.search(r"\b(?:boussole|compas)\b", fr):
            return "guide", "direction instrument"
        return "portable", "equipment qualifier"
    if re.search(r"\b(?:à air|de aire|appareil photo|equipo de mano)\b", both):
        return "portable", "equipment qualifier"
    return None


def purpose(kind, es, fr):
    """Purpose priors need positive evidence of a function. Never expand a role."""
    both = es + " " + fr
    scores = {}
    if kind in ("portable", "wearable", "warm", "boots", "container", "rainGear"):
        if re.search(
            r"\b(?:impermeables?|imperméables?|étanches?|antilluvia|de lluvia)\b", both
        ) and not re.search(r"\b(?:no|non|pas)\b", both):
            scores["rain"] = 0.97
        elif kind == "warm":
            scores["rain"] = 0.28
    if kind == "document" and re.search(
        r"\b(?:billetes?|billets?|tickets?|pasaportes?|passeports?|embarque|embarquement|viaje|voyage)\b",
        both,
    ):
        scores["travel"] = 0.9
    if kind in ("portable", "container") and re.search(
        r"\b(?:mochilas?|maletas?|equipajes?|bagages?|valises?|sacs? à dos)\b", both
    ):
        scores["travel"] = 0.86
    return scores


@lru_cache(None)
def domains():
    """Independent WordNet lexicographer file numbers before ancestor collapsing."""
    if not DATA:
        return {}
    with ZipFile(DATA / "wordnet.zip") as z:
        return {
            s[:8]: int(s[9:11])
            for s in z.read("wordnet/data.noun").decode().splitlines()
            if s[0].isdigit()
        }


def ambiguity(kind, source, obs):
    """Guard against a place associated with an event and a metaphorical speaker."""
    wn = obs.get("wn3", {})
    senses = wn.get("senses", {})
    if not senses or kind not in ("site", "person", "body", "animal"):
        return None
    codes = {domains().get(v) for items in senses.values() for v in items}
    g = obs.get("gloss1", {})
    score = g.get(kind, 0)
    opponent = max(g.get("event", 0), g.get("other", 0))
    top, strength = obs.get("ridge2", [[None, 0]])[0]
    # 04 act, 11 event, 12 feeling, 26 state, 27 substance, 28 time.
    if (
        kind == "site"
        and source == "ancestor"
        and not wn.get("shared")
        and top != "site"
        and "event" in senses
    ):
        return "equipment or installation"
    if (
        kind == "site"
        and source == "ancestor"
        and not wn.get("shared")
        and strength < 0.25
        and "event" in senses
    ):
        return "equipment or installation"
    if kind == "site" and source == "ridge":
        if codes <= {4, 11, 28}:
            return "recordable event"
        if codes <= {4, 11, 12, 26, 27, 28} or (26 in codes and 6 not in codes):
            return "event, state or substance"
        if "site" not in senses and g.get("event", 0) > 0.55:
            return "associated with event"
    if kind == "person" and source in ("graph + ridge", "ancestor", "common ancestor"):
        if (
            12 in codes
            or opponent > score + 0.09
            or (
                strength < 0.37
                and score < opponent + 0.04
                and (7 in codes or not wn.get("shared") and score < 0.4)
            )
        ):
            return "metaphor or abstract competitor"
    if (
        kind == "body"
        and source == "body head"
        and (top != "body" and score < opponent)
    ):
        return "anatomical homonym"
    if (
        kind == "animal"
        and source == "animal or metaphor"
        and 9 in codes
        and 14 in codes
        and top != "animal"
    ):
        return "animal metaphor"
    return None


# A supplied sense note is stronger than a model guess. Never treat a register
# or region note as a sense, or a property of an answer as learner evidence.
NOTES = {
    "personne": "person",
    "la personne": "person",
    "profession": "person",
    "animal": "animal",
    "animal vivant": "animal",
    "récipient": "container",
    "musique": "other",
    "matière scolaire": "other",
    "sport": "event",
    "boisson": "beverage",
    "aliment": "edible",
    "bâtiment": "site",
}


def note(fr):
    m = re.search(r" \(([^()]+)\)$", fr)
    if m:
        return NOTES.get(m[1])


def reference(card):
    # Inspect raw case before lowercasing erases a proper institutional reading.
    # Both the common and institutional readings may share a synset.
    head = r"^(?:la |las |los |el |les |le |l[’'])"
    parts = [re.sub(head, "", card[lang], flags=re.I).strip() for lang in ("es", "fr")]
    if all(p and p[0].isupper() for p in parts):
        return "proper name or institution"
    if " " not in parts[0] and re.search(r"\bd[’']une? ", parts[1]):
        return "unresolved referent"
    return None
