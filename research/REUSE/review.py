"""Select review work without access to judgments. A row shows all uses of one sense."""

from collections import defaultdict
from hashlib import sha256
from tasks import emit


def queue(facts, policy="triage"):
    chosen = defaultdict(list)
    groups = set()
    for f in sorted(facts, key=lot):
        edges = f["edges"]
        key = f["key"]
        if edges:
            for role in edges:
                cluster = (role, f["source"], f["kind"])
                if cluster not in groups:
                    groups.add(cluster)
                    chosen[key].append("sample " + role)
        if lot(f) % 10 == 0:
            chosen[key].append("sample uses" if edges else "audit omission")
        if policy in ("triage", "full", "recover") and (
            edges
            and f["reliability"] == "draft"
            or f["clarify"]
            or "review" in f["features"]
        ):
            chosen[key].append("uncertain")
        if (
            policy == "recover"
            and not edges
            and f["family"] == "noun"
            and not f["features"].get("caution")
        ):
            from engine import infer

            challenger = infer(f, f.get("evidence", {}), "broad")
            if any("es" in t for t in emit(challenger)):
                chosen[key].append("check missed argument")
        if policy == "full" and edges:
            chosen[key].append("every proposed sense")
        if policy not in ("sample", "triage", "full", "recover"):
            raise ValueError(policy)
    for f in facts:
        if f["key"] in chosen:
            yield dict(
                **{
                    k: f[k]
                    for k in ("key", "es", "fr", "source", "reliability", "clarify")
                },
                inspect=chosen[f["key"]],
                drafts=emit(f),
                roles=list(f["edges"]),
            )


def lot(f):
    return int.from_bytes(
        sha256(("REUSE queue 1 " + f["key"]).encode()).digest()[:4], "big"
    )
