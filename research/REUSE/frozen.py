"""Replay two immutable first-round boundaries with the same word-level projection.
Only the evaluation side reads the fixture. No answer acceptance is implemented here.
"""

import json
from pathlib import Path
import sys
from tasks import slot
from measure import substitute

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scale"))
from transfer import controls


def normal(text):
    return text.casefold().strip(" .")


def project(facts):
    for f in facts:
        for r, e in f["edges"].items():
            if r not in ("activity", "wear", "carry", "ride", "drink", "eat"):
                continue
            args = slot(f, r, e)
            if args:
                x, y = args
                yield "voy a " + x, "je vais " + y
                if x.startswith("ponerme "):
                    yield "me voy a poner " + x[8:], "je vais " + y


if __name__ == "__main__":
    folder, compose, tutor = map(Path, sys.argv[1:])
    cards = list(map(json.loads, open(folder / "raw")))
    reference, _ = controls(cards)
    gold = {k: {r for r, v in f["roles"].items() if v} for k, f in reference.items()}
    rows = [r for r in cards if r["key"] in gold]
    original = json.loads((folder / "index").read_text())["index"]
    c = json.loads(compose.read_text())
    cases = [("compose", c["supplied"]["cue"], c["accepted"])]
    for t in json.loads(tutor.read_text()):
        if "accepted" in t and t.get("cue", "").startswith("Je vais "):
            cases.append(("tutor", t["cue"], t["accepted"]))
    for method in ("trusted", "lookup", "hybrid", "missing", "corrupt", "masked"):
        facts = [
            substitute(original[r["key"]], r, gold[r["key"]], method) for r in rows
        ]
        offered = set(project(facts))
        print(
            method,
            [
                (owner, cue, sum((normal(a), normal(cue)) in offered for a in accepted))
                for owner, cue, accepted in cases
            ],
        )
