"""Sample without reading any prediction. This file is evaluation-only."""

from collections import defaultdict
from hashlib import sha256
import json
import re
import sys


def sample(rows):
    topics = defaultdict(list)
    for c in rows:
        topics[c["topics"][0]].append(c)
    for group in topics.values():
        ordered = sorted(
            group, key=lambda r: sha256(("reuse audit 1" + r["key"]).encode()).digest()
        )
        # Three per topic where possible, with at least one non-noun and noun if available.
        for test in [True, False]:
            item = next(
                (
                    r
                    for r in ordered
                    if bool(re.match("^(el|la|los|las|un|una) ", r["es"])) == test
                ),
                None,
            )
            if item:
                yield item
                ordered.remove(item)
        yield from ordered[:1]


if __name__ == "__main__":
    rows = [
        r for r in map(json.loads, open(sys.argv[1])) if r["stage"] == int(sys.argv[2])
    ]
    for c in sample(rows):
        print(c["es"], c["fr"], sep="\t")
