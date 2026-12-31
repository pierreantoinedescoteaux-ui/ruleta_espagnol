"""Scope a claim before inheriting from a head. No rules here grade a learner."""

import re


def qualification(es, fr):
    both = es + " " + fr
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
