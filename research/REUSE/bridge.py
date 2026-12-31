"""Read raw bilingual labels only. The common harness supplies no topics or answers."""

import json
import sys
from engine import build
from tasks import slot
import os


def discover(rows):
    # Only use the request identity for alignment. Repeated labels share work.
    identities = [
        json.dumps([r.get("key"), r["es"], r["fr"]], ensure_ascii=False) for r in rows
    ]
    raw = list(
        {
            k: dict(key=k, es=r["es"], fr=r["fr"])
            for k, r in zip(identities, rows, strict=True)
        }.values()
    )
    method = "withoutVectors" if os.getenv("REUSE_LIGHT") == "1" else "hybrid"
    snapshot, _ = build(raw, method=method)
    for f in snapshot["index"].values():
        if "activity" in f["edges"]:
            pair = slot(f, "activity", f["edges"]["activity"])
            if pair:
                f["firstPerson"] = dict(zip(("es", "fr"), pair))
    return [
        {k: v for k, v in c.items() if k not in ("es", "fr", "key", "evidence")}
        for key in identities
        for c in [snapshot["index"][key]]
    ]


if __name__ == "__main__":
    if sys.argv[1:] != ["discover"]:
        raise SystemExit("bridge.py discover")
    json.dump(discover(json.load(sys.stdin)), sys.stdout, ensure_ascii=False)
