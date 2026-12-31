"""After CONNECT, test the incremental value of exporting first-person slots.
Runs a local trusted COMPOSE bridge read-only, changing no sibling code or keys.
"""

from pathlib import Path
from collections import Counter
import json
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scale"))
from transfer import run


def compare(trace, compose):
    changed = []
    before = []
    for r, t in trace["discovered_propagation"]:
        if r["role"] != "activity":
            continue
        pair = r["facts"][r["item"]].get("firstPerson")
        if not pair or pair == r["lexeme"]:
            continue
        changed.append(dict(r, lexeme=pair))
        before.append((r, t))
    actual = run(compose, "COMPOSE", "compose", changed)
    counts = Counter()
    examples = []
    for (r, t), revision, u in zip(before, changed, actual):

        def contains(task):
            return all(
                revision["lexeme"][lang] in task.get(lang, "") for lang in ("es", "fr")
            )

        counts["changed"] += 1
        counts["before"] += int(contains(t))
        counts["after"] += int(contains(u))
        if len(examples) < 3 or not contains(u):
            examples.append(
                dict(
                    source=r["lexeme"],
                    before=[t.get("es"), t.get("fr")],
                    after=[u.get("es"), u.get("fr")],
                )
            )
    return dict(coverage=counts, examples=examples)


if __name__ == "__main__":
    print(
        json.dumps(
            compare(
                json.loads(Path(sys.argv[1]).read_text()), Path(sys.argv[2]).resolve()
            ),
            indent=2,
            ensure_ascii=False,
        )
    )
