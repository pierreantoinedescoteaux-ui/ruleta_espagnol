"""Blind editor attacks. Only ES & FR enter the builder. Replay old and new drafts separately."""

import csv
import json
from collections import Counter, defaultdict
from engine import HERE, build, query
from tasks import emit, paint, precaution, request
from measure import digest


def replay():
    cases = []
    for path in ("attack", "fresh"):
        with (HERE / "audit" / (path + ".tsv")).open() as data:
            cases.extend(csv.reader(data, delimiter="\t"))
    # Post-review transfer checks in a new setting. No hand links in the builder.
    for es, fr in [
        ("la Universidad nacional", "l’Université nationale"),
        ("la biblioteca de barrio", "la bibliothèque de quartier"),
        ("la estación central", "la gare centrale"),
        ("el centro", "le centre d’une région"),
        ("el modelo", "le modèle (personne)"),
        ("el pato", "le canard (animal vivant)"),
        ("la escuela", "l’école (bâtiment)"),
        ("la estación lluviosa", "la saison des pluies"),
        ("la estación de bomberos", "la caserne de pompiers"),
        ("la tristeza", "la tristesse"),
        ("una menos", "une de moins"),
        ("el libro de botánica", "le livre de botanique"),
        ("la opinión", "l’opinion"),
        ("el pasaporte diplomático", "le passeport diplomatique"),
        ("el cuchillo de cocina", "le couteau de cuisine"),
        ("la leche caducada", "le lait périmé"),
        ("el pan contaminado", "le pain contaminé"),
        ("la flor comestible", "la fleur comestible"),
        ("el jugo de guayaba", "le jus de goyave"),
        ("el zumo de guayaba", "le jus de goyave"),
        ("volver a lavarse las manos", "se laver de nouveau les mains"),
        ("ir a prepararse", "aller se préparer"),
        ("el agua potable", "l’eau potable"),
        ("la bebida no apta para el consumo", "la boisson impropre à la consommation"),
    ]:
        cases.append(["after", es, fr, "new", "0", "unseen"])
    data = {}
    for _, es, fr, *_ in cases:
        c = dict(es=es, fr=fr)
        data[es, fr] = dict(c, key=digest(c))
    snapshot, _ = build(list(reversed(data.values())))
    facts = {(f["es"], f["fr"]): f for f in snapshot["index"].values()}
    totals = defaultdict(Counter)
    trace = []
    for run, es, fr, group, old, judgment in cases:
        f = facts[es, fr]
        out = [t for t in emit(f) if "es" in t]
        assert all(t["credit"] is None for t in out)
        totals[run + " " + group].update(
            keys=1, before=int(int(old) > 0), now=int(bool(out)), drafts=len(out)
        )
        trace.append(
            dict(
                run=run,
                es=es,
                fr=fr,
                before=judgment,
                source=f["source"],
                kind=f["kind"],
                drafts=out,
                negative=precaution(f),
            )
        )

    def item(es, fr=None):
        (f,) = [x for (a, b), x in facts.items() if a == es and (not fr or b == fr)]
        return f

    assert "visit" not in item("la Universidad nacional")["edges"]
    assert "visit" not in item("el centro")["edges"]
    for label in ("la biblioteca de barrio", "la estación central"):
        assert "visit" in item(label)["edges"]
    assert "la personne" not in request(item("el modelo"), "talk", "plan")["fr"]
    assert "photograph" in item("el pato")["edges"]
    assert "visit" in item("la escuela")["edges"]
    assert "visit" not in item("la estación del año")["edges"]
    assert "visit" not in item("la estación lluviosa")["edges"]
    assert "visit" in item("la estación de bomberos")["edges"]
    assert "talk" not in item("la tristeza")["edges"]
    assert not item("una menos")["edges"]
    from parts import merchandise

    assert merchandise(item("el libro de botánica")) and not merchandise(
        item("la opinión")
    )
    assert not merchandise(item("el pasaporte diplomático"))
    assert (
        item("el pasaporte diplomático")["rank"]["travel"]
        > item("el cuchillo de cocina")["rank"]["travel"]
    )
    for es in [
        "correr",
        "la manzana",
        "gustar la música",
        "hacer frío",
        "acabar de llegar",
        "echar de menos",
        "el guía de montaña",
    ]:
        assert not item(es)["edges"], es
    assert "eat" not in item("la granada", "la grenade à main")["edges"]
    assert "eat" in item("la granada", "le fruit du grenadier")["edges"]
    assert "talk" in item("la guía turística")["edges"]
    for es, lang, part in [
        ("ir a bañarse", "es", "bañarme"),
        ("irse a dormir", "fr", "me coucher"),
        ("volver a ponerse los guantes", "fr", "mes gants"),
        ("volver a casa", "fr", "chez moi"),
        ("quitarse los zapatos", "fr", "mes chaussures"),
        ("ir a prepararse", "fr", "me préparer"),
        ("volver a lavarse las manos", "es", "lavarme"),
    ]:
        t = request(item(es), "activity", "plan")
        assert part in t.get(lang, ""), (es, t)
    for es in (
        "el agua no potable",
        "la seta venenosa",
        "la leche caducada",
        "el pan contaminado",
        "la bebida no apta para el consumo",
    ):
        f = item(es)
        assert not f["edges"] and f["rank"]["thirst"] < 0 and "es" in precaution(f), es
    for es in ("la flor comestible", "la seta comestible"):
        assert item(es)["edges"].get("eat")
    for es in ("el jugo de guayaba", "el zumo de guayaba", "el agua potable"):
        assert "drink" in item(es)["edges"], es
    assert "consult" in item("la brújula")["edges"]
    assert (
        "la blanca"
        in paint(item("el agua de colonia"), [item("azul"), item("blanco")], "carry")[
            "es"
        ]
    )
    tops = {}
    hiking = {
        v["key"] for run, es, fr, *_ in cases if run == "n" for v in [data[es, fr]]
    }
    for role, ctx in [
        ("wear", "rain"),
        ("wear", "cold"),
        ("carry", "travel"),
        ("consult", "navigate"),
        ("drink", "thirst"),
    ]:
        tops[ctx] = [
            f["es"] for f in query(snapshot, role, ctx, 1000) if f["key"] in hiking
        ][:3]
    assert (
        "el pico" not in tops["travel"] and "la tarjeta de embarque" in tops["travel"]
    )
    assert "la brújula" in tops["navigate"] and "las botas de montaña" in tops["rain"]
    return dict(groups=totals, hiking=tops), trace


if __name__ == "__main__":
    import sys

    info, trace = replay()
    print(json.dumps(info, ensure_ascii=False, indent=2))
    with open(sys.argv[1], "w") as file:
        json.dump(trace, file, ensure_ascii=False, indent=1)
