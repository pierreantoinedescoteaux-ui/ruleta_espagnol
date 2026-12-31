"""Generate public depth observations and representative, inspectable claims."""

from pathlib import Path
import json
import sys
from counts import draft
from engine import HERE, infer
from language import analyze, direct
from tasks import emit


def assertion(c):
    es, fr = c["es"], c["fr"]
    sense = f"{es} ({fr})"
    for role, edge in c["edges"].items():
        if any(t.get("role") == role for t in emit(c)):
            action = edge["action"][0] or "tener ganas de"
            return (
                role,
                f"{sense} → {action} · {edge['property']} · si {edge['condition'][0]}",
            )
    k = c["kind"]
    fs = c["features"]
    if k in ("verb", "activity") and fs.get("yo"):
        return "verb morphology", f"{sense} → {fs['lemma']} · yo {fs['yo']} (base only)"
    if k == "subject":
        return "agreement", f"{sense} → {es} {fs['example']} · present"
    if k == "conjugated":
        return "verb morphology", f"{sense} → {fs['lemma']} · yo · {fs['tense']}"
    if k == "question" and "answerType" in fs:
        return "reply slot", f"{sense} → response slot · {fs['answerType']}"
    if k == "derivation":
        return "derivation", f"{fs['lemma']} → {es} · {fs['stem']} + {fs['suffix']}"
    if k == "property":
        return (
            "attribute",
            f"{sense} → {fs['base']} · {fs['property']} for {', '.join(fs['compatible'])}",
        )
    if k == "color":
        return "color", f"{sense} → adjective for a color contrast"
    if k == "connector":
        return "connector", f"{sense} → {fs['function']} between clauses"
    if k == "modal":
        return "modal", f"{sense} → {fs['person']} + infinitive"
    if k == "modifier":
        return (
            "modifier",
            f"{sense} → {'exclude' if fs['polarity'] == 'sin' else 'include'} a complement",
        )
    if k == "adverb":
        return "derivation", f"{sense} → {fs['stem']} + mente"
    if (
        c["family"] == "noun"
        and fs.get("esGender")
        and fs.get("frGender")
        and "?" not in fr
    ):

        def control(lang):
            return fs[lang + "Gender"] + fs[lang + "Number"]

        return (
            "agreement",
            f"{sense} → agreement ES {control('es')} · FR {control('fr')}",
        )
    return None, "no supported relation or diagnostic"


# Observable questions are mapped to semantic arguments, not cases. No gold file
# enters inference. An unparsed verb returns unknown, not a negative observation.
FIELDS = {
    "comprar": {"pan": "buys_bread", "leche": "buys_milk"},
    "cortar": {"papas": "cuts_potatoes", "cocina": "cuts_kitchen"},
    "reparar": {"bicicleta": "repairs_bike", "taller": "repairs_workshop"},
}


def probe(task, word, index):
    if "wearable" in task or "food" in task:
        matches = [c for c in index.values() if c["es"] == word]
        c = (
            matches[0]
            if len(matches) == 1
            else infer(dict(key="probe", es=word, fr=""), {})
        )
        field, role = ("wearable", "wear") if "wearable" in task else ("food", "eat")
        return {field: c["roles"].get(role)}, [c["kind"], c["source"]]
    if "object" in task:
        edges = direct(word)
        out = {}
        for verb, heads in FIELDS.items():
            links = [e for e in edges if e["verb"] == verb]
            if links:
                for head, key in heads.items():
                    out[key] = any(e["head"] == head and e["positive"] for e in links)
        return out, edges
    if "gender" in task:
        value, label = word.split()
        unit = {"minutes": "min", "arepas": "arepa", "kilometres": "km"}.get(label)
        result = draft(unit, int(value))
        return {"es": result and result["es"]}, result
    a = analyze(word)
    if "unique infinitive" in task:
        return {"commits_to_one": a["unique"]}, a
    if "reflexivity" in task:
        return {"asserts_reflexive": a["reflexive"] is True}, a
    return {"parts": a["analyses"][0] if a["unique"] else None}, a


def write(rows, state, dest):
    dest.mkdir(exist_ok=True, parents=True)
    index = state["index"]
    with (dest / "coverage.jsonl").open("w") as file:
        for r in rows:
            c = index[r["key"]]
            family, result = assertion(c)
            row = dict(key=c["key"], batch=r["stage"])
            row.update(
                dict(family=family, output=result) if family else dict(skip=result)
            )
            print(json.dumps(row, ensure_ascii=False, separators=(",", ":")), file=file)
    obs, trace = {}, {}
    for row in json.loads((HERE / "regressions.json").read_text()):
        result, detail = probe(row["task"], row["input"], index)
        obs[row["id"]] = result
        trace[row["id"]] = detail
    for name, value in [("observations", obs), ("probe-trace", trace)]:
        (dest / (name + ".json")).write_text(
            json.dumps(value, ensure_ascii=False, indent=2) + "\n"
        )


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    write(
        list(map(json.loads, open(folder / "raw"))),
        json.loads((folder / "index").read_text()),
        Path(sys.argv[2]) if len(sys.argv) > 2 else HERE,
    )
