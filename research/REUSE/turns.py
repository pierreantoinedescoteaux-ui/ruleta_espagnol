"""Blind surface evaluation uses content digests. Missing judgments remain uninspected."""

from hashlib import sha256
import json
import random
import sys
from pathlib import Path
from tasks import emit
from measure import digest, reviewed, substitute


def code(t):
    return sha256((t["es"] + "\t" + t["fr"]).encode()).hexdigest()[:16]


def cases(folder, methods):
    state = json.loads((folder / "index").read_text())
    labels = reviewed()
    for c in map(json.loads, open(folder / "raw")):
        key = digest(c)
        if c["stage"] < 57 or key not in labels:
            continue
        for method in methods:
            f = substitute(state["index"][c["key"]], c, labels[key], method)
            for t in emit(f):
                if "es" in t:
                    yield c, method, t, t["role"] in labels[key]


def packet(folders, dest):
    unique = {}
    for x in folders:
        for c, method, t, _ in cases(x, ["hybrid", "trusted", "lookup"]):
            key = code(t)
            unique[key] = [key, c["es"], c["fr"], t["es"], t["fr"]]
    rows = list(unique.values())
    random.Random(277).shuffle(rows)
    with dest.open("x") as file:
        for row in rows:
            print(*row, sep="\t", file=file)
    print(len(rows))


if __name__ == "__main__":
    packet(list(map(Path, sys.argv[2:])), Path(sys.argv[1]))
