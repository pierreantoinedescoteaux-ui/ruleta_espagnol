"""Counterfactual tests against the actual catalog, including second consumers."""

from copy import deepcopy
from pathlib import Path
import json
import sys
from engine import build, adjudicate, diagnostic, analyze, clarify
from language import direct
from parts import join, reason
from tasks import emit, request, pack, paint, transfer


def verify(rows, state):
    facts = state["index"]

    def get(es):
        matches = [r for r in facts.values() if r["es"] == es]
        assert len(matches) == 1, (es, len(matches))
        return matches[0]

    assert set(facts) == {r["key"] for r in rows}
    assert build(rows, state)[1] == 0
    for key, f in facts.items():
        assert key == f["key"]
        assert all(t.get("credit") is None for t in emit(f))
    assert json.loads(json.dumps(state)) == state
    colors = [get("rojo"), get("negro")]
    boots, umbrella, dress = map(get, ["las botas", "el paraguas", "el vestido"])
    assert boots["rank"]["rain"] > dress["rank"]["rain"]
    example = paint(boots, colors, "wear")
    assert (
        example["es"]
        == "Si mañana llueve, voy a ponerme las botas rojas que compré ayer porque me gustan más que las negras."
    )
    assert "achetées" in example["fr"]
    assert "me voy a poner" in paint(boots, colors, "wear", True)["es"]
    assert "me gusta más" in paint(get("el abrigo"), colors, "wear")["es"]
    assert "la robe rouge" in paint(dress, colors, "wear")["fr"]
    assert "llevar el paraguas" in paint(umbrella, colors, "carry")["es"]
    assert "skip" in paint(umbrella, colors, "wear")
    assert "skip" in paint(dress, [colors[0]] * 2, "wear")
    assert "skip" in paint(boots, [get("caliente"), colors[1]], "wear")
    assert "noires" in paint(get("los zapatos"), colors, "wear")["fr"]
    assert "vi ayer" in paint(get("el cuaderno"), colors, "buy")["es"]
    # A single deletion has a bounded effect. Rankings never veto.
    clone = deepcopy(boots)
    clone["rank"]["rain"] = -1
    assert paint(clone, colors, "wear") == example
    for name in ["action", "property", "condition", "reason"]:
        changed = deepcopy(boots)
        del changed["edges"]["wear"][name]
        assert request(changed, "wear", "plan") == {"skip": name}
        assert ("skip" in request(changed, "wear", "desire")) == (
            name in ("action", "property")
        )
    choice = {k: boots[k] for k in ("key", "es", "fr", "source")}
    corrected = adjudicate(
        state, [dict(choice, role="wear", value=None, reason="mask")]
    )
    b = corrected["index"][boots["key"]]
    assert pack(b) == pack(boots) and "skip" in paint(b, colors, "wear")
    assert "es" in paint(boots, colors, "wear")
    update, count = build([dict(key=boots["key"], es="correr", fr="courir")], corrected)
    assert (
        count == 1
        and len(update["index"]) == 1
        and "review" not in update["index"][boots["key"]]
    )
    assert "wear" not in update["index"][boots["key"]]["edges"]
    assert len(diagnostic(state, "fui")["analyses"]) >= 2
    assert ["traer", "me", "las"] in diagnostic(state, "tráemelas")["analyses"]
    assert ["levantar", "me"] in diagnostic(state, "levantarme")["analyses"]
    assert ["confirmar", "se", "lo"] in diagnostic(state, "confírmaselo")["analyses"]
    assert not analyze("confírmaselo")["reflexive"]
    assert direct("En la sala leo la revista.")[0]["head"] == "revista"
    assert direct("No compro arroz, pero sí compro queso.")[0]["positive"] is False
    assert direct("Si compro café, salgo. ") == []
    intro = transfer(
        get("tengo ganas de"), get("entrenar"), get("un café con leche"), "drink"
    )
    assert "m’entraîner" in intro["introduce"]["model"]["fr"]
    assert (
        "tengo ganas" not in str(intro["later"]).lower()
        and "cue" not in intro["lessSupport"]
    )
    assert "de tomar" in intro["privateModel"]["es"]
    assert intro["credit"] is None
    assert "skip" in transfer(
        get("tengo ganas de"), get("correr"), get("correr"), "activity"
    )
    assert "S’il" in request(get("el vendedor"), "talk", "plan")["fr"]
    assert "skip" in reason(get("la tienda"), get("cara"), "visit")
    assert "ouverte" not in reason(get("la tienda"), get("abiertos"), "visit")["fr"]
    assert "est ouvert" in reason(get("la tienda"), get("abiertos"), "visit")["fr"]
    assert "es cara" in reason(get("la blusa"), get("cara"), "wear")["es"]
    assert "il est cher" in reason(get("la blusa"), get("cara"), "wear")["fr"]
    assert "hablar con" not in str(emit(get("el computador")))
    assert "pain" not in get("el guion")["edges"]
    assert "drink" not in get("el waterpolo")["edges"]
    assert "ride" not in get("la entrada del metro")["edges"]
    if any(r["stage"] == 63 for r in rows):
        cream = get("la crema")
        assert not cream["edges"] and "eat" in clarify(cream, "edible")["edges"]
        assert "wear" in clarify(cream, "topical")["edges"] and not cream["edges"]
    assert "skip" in reason(get("el acuerdo"), get("barato"), "read")
    assert "es" in reason(get("el libro"), get("barato"), "read")
    for es in (
        "el turismo",
        "el senderismo",
        "las vacaciones",
        "la estación seca",
        "la calefacción central",
        "la aventura",
    ):
        assert "visit" not in get(es)["edges"], es
    for es in ("el amor", "el éxito"):
        assert "talk" not in get(es)["edges"]
    for es in ("la aventura", "la estación seca", "el loro"):
        assert "photograph" in get(es)["edges"]
    assert "visit" not in get("la Iglesia católica")["edges"]
    assert "visit" in get("la iglesia")["edges"]
    assert "talk" in get("el guía turístico")["edges"]
    assert "visit" not in get("la ópera")["edges"]
    assert not get("una más")["edges"]
    assert "d’être" in request(get("ser rico"), "activity", "desire")["fr"]
    from tasks import exchange, related

    handoff = exchange(state, "entrenar", "drink", "thirst")
    assert "privateModel" not in handoff and "cue" not in handoff["lessSupport"]
    assert handoff["lessSupport"]["partner"] != handoff["later"]["partner"]
    assert "del aterrizaje" in related(get("el aterrizaje"))["privateModel"]
    assert "de la confirmación" in related(get("la confirmación"))["privateModel"]
    return intro


def joins(rows, state, stage):
    """Measure productive slots, once per new key, against previous topics only."""
    facts = state["index"]
    prior = [facts[r["key"]] for r in rows if r["stage"] < stage]
    prior.sort(key=lambda c: c["key"])
    for c in rows:
        if c["stage"] != stage:
            continue
        f = facts[c["key"]]
        if f["kind"] not in ("property", "connector", "modal"):
            continue
        candidates = {}
        for obj in prior:
            if obj["reliability"] not in ("structural", "supported"):
                continue
            for r in obj["edges"]:
                if r in candidates:
                    continue
                result = (
                    reason(obj, f, r) if f["kind"] == "property" else join(f, obj, r)
                )
                if "es" in result and all(
                    result["es"] != other["es"] and result["fr"] != other["fr"]
                    for other in candidates.values()
                ):
                    candidates[r] = result
        yield dict(key=c["key"], kind=f["kind"], uses=candidates)


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    rows = list(map(json.loads, open(folder / "raw")))
    snapshot = json.loads((folder / "index").read_text())
    print(json.dumps(verify(rows, snapshot), ensure_ascii=False))
    for stage in [57, 63]:
        result = list(joins(rows, snapshot, stage))
        (folder / f"joins{stage}.json").write_text(
            json.dumps(result, ensure_ascii=False, indent=2)
        )
        print(stage, len(result), sum(len(row["uses"]) >= 2 for row in result))
