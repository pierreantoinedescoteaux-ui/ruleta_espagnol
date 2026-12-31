"""Snapshot CLI. Updating creates a new file, retaining the previous generation."""

import argparse
import json
from pathlib import Path
import resource
from time import perf_counter, process_time
from engine import build, diagnostic, query, adjudicate
from review import queue
from tasks import emit, exchange, related


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "operation",
        choices=[
            "build",
            "query",
            "diagnose",
            "export",
            "tasks",
            "review",
            "apply",
            "compact",
            "exchange",
            "related",
        ],
    )
    p.add_argument("file", type=Path)
    p.add_argument("args", nargs="*")
    p.add_argument("--previous", type=Path)
    p.add_argument("--method", default="hybrid")
    args = p.parse_args()
    if args.operation == "build":
        before = perf_counter(), process_time()
        (dest,) = args.args
        old = json.loads(args.previous.read_text()) if args.previous else None
        with args.file.open() as f:
            data, n = build(list(map(json.loads, f)), old, args.method)
        with open(dest, "x") as f:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        print(
            json.dumps(
                dict(
                    total=len(data["index"]),
                    computed=n,
                    bytes=Path(dest).stat().st_size,
                    wall=round(perf_counter() - before[0], 3),
                    cpu=round(process_time() - before[1], 3),
                    peakKiB=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,
                )
            )
        )
        return
    snapshot = json.loads(args.file.read_text())
    if args.operation == "apply":
        path, dest = args.args
        with open(path) as src:
            updated = adjudicate(snapshot, list(map(json.loads, src)))
        with open(dest, "x") as file:
            json.dump(updated, file, ensure_ascii=False, separators=(",", ":"))
        return
    if args.operation == "compact":
        (dest,) = args.args
        # Runtime projection supports the existing task and lookup interfaces.
        # Never use this as the source for another authoring update.
        for f in snapshot["index"].values():
            f.pop("evidence", None)
        snapshot["config"] = ["runtime", *snapshot["config"]]
        with open(dest, "x") as file:
            json.dump(snapshot, file, ensure_ascii=False, separators=(",", ":"))
        return
    if args.operation == "review":
        old = json.loads(args.previous.read_text()) if args.previous else {"index": {}}
        out = queue(
            [v for k, v in snapshot["index"].items() if v != old["index"].get(k)],
            *args.args,
        )
    elif args.operation == "exchange":
        out = [exchange(snapshot, *args.args)]
    elif args.operation == "related":
        out = [
            related(f) for f in snapshot["index"].values() if f["kind"] == "derivation"
        ]
    elif args.operation == "diagnose":
        out = [diagnostic(snapshot, *args.args)]
    elif args.operation == "query":
        out = query(snapshot, *args.args)
    elif args.operation == "tasks":
        out = [
            task
            for c in query(snapshot, *args.args)
            for task in emit(c)
            if task.get("role") == args.args[0]
        ]
    else:
        out = snapshot["index"].values()
    for item in out:
        print(json.dumps(item, ensure_ascii=False))


if __name__ == "__main__":
    main()
