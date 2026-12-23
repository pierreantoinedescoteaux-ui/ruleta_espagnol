"""Build a local, read-only companion to metadata.mjs. Never edits lesson data."""
import argparse
from collections import Counter, defaultdict
from hashlib import sha256
import json
from pathlib import Path
import sqlite3
import tempfile

from concept_candidates import BROAD, candidates
from concept_pilot import E5, PINS, POS, ROOT, graph, key, lemma, read
from discovery_vectors import embeddings, external


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=True)


def identity(row):
    if "index" in row:
        return "dictionary", encode([row["es"], row["fr"], row["code"]])
    return "course", row["id"]


def prepare(rows):
    prepared, keys = [], set()
    for i, row in enumerate(rows):
        source, sid = identity(row)
        if (source, sid) in keys:
            raise ValueError("Duplicate source identity")
        keys.add((source, sid))
        prepared.append(dict(row, id=i, source=source, source_id=sid,
                             path=row.get("path") or [], example=row.get("example", ""),
                             gloss=lemma(row["fr"], "fra", POS.get(row["pos"])),
                             head=lemma(row["es"], "spa", POS.get(row["pos"])),
                             linked=row.get("card") if source == "dictionary" else sid))
    return prepared


def unique_neighbours(rows, source, ranked, limit=5):
    """A second sense or a dictionary copy is not a new neighbour."""
    item = rows[source]
    seen = {item["head"]}
    for j, score in ranked:
        peer = rows[j]
        if (peer["head"] in seen or peer["pos"] != item["pos"]
                or (item["linked"] and item["linked"] == peer["linked"])):
            continue
        seen.add(peer["head"])
        yield j, float(score)
        if len(seen) > limit:
            return


def neighbours(rows, vectors):
    import numpy as np
    groups = defaultdict(list)
    for r in rows:
        groups[r["pos"]].append(r["id"])
    for group in groups.values():
        pool = vectors[group]
        # A bounded block, never a vocabulary-sized square matrix.
        n = min(len(group), 32)
        for offset in range(0, len(group), 128):
            batch = group[offset:offset+128]
            scores = vectors[batch] @ pool.T
            for i, weights in zip(batch, scores, strict=True):
                top = np.argpartition(-weights, n - 1)[:n]
                order = sorted(top, key=lambda j: (-float(weights[j]), int(j)))
                yield i, list(unique_neighbours(rows, i, ((group[j], weights[j]) for j in order)))


def proposal(rows, near):
    # A weak clue only. No recursive votes from this script's own suggestions.
    paths = Counter(tuple(rows[j]["path"]) for j, _ in near if rows[j]["path"]
                    and rows[j].get("origin") != "conflict")
    if paths:
        path, count = paths.most_common(1)[0]
        if count >= 3:
            return path, count


SCHEMA = """
PRAGMA foreign_keys=ON;
CREATE TABLE entry(
 id INTEGER PRIMARY KEY, source TEXT, source_id TEXT, es TEXT, fr TEXT, pos TEXT, head TEXT,
 gloss TEXT, anchor TEXT, original TEXT NOT NULL, UNIQUE(source,source_id));
CREATE INDEX spelling ON entry(head);
CREATE INDEX anchor_lookup ON entry(anchor);
CREATE INDEX concept_lookup ON entry(json_extract(original,'$.concept')) WHERE source='course';
CREATE TABLE sense(entry_id INTEGER REFERENCES entry, synset TEXT, PRIMARY KEY(entry_id,synset));
CREATE INDEX synset_lookup ON sense(synset);
CREATE TABLE broader(synset TEXT, parent TEXT, PRIMARY KEY(synset,parent));
CREATE TABLE peer(entry_id INTEGER REFERENCES entry, target INTEGER REFERENCES entry,
 rank INTEGER, similarity REAL, shared_sense INTEGER, PRIMARY KEY(entry_id,target), CHECK(entry_id<>target));
CREATE TABLE suggestion(entry_id INTEGER REFERENCES entry, reason TEXT, label TEXT, support INTEGER,
 status TEXT CHECK(status IN ('candidate','hold')), PRIMARY KEY(entry_id,reason,label));
CREATE TABLE context_link(entry_id INTEGER REFERENCES entry, context_id TEXT, title TEXT, via TEXT,
 PRIMARY KEY(entry_id,context_id,via));
CREATE INDEX context_by_title ON context_link(title);
CREATE TABLE vote_check(entry_id INTEGER PRIMARY KEY REFERENCES entry, support INTEGER, matches INTEGER);
CREATE TABLE provenance(key TEXT PRIMARY KEY, value TEXT);
CREATE VIEW other_readings AS SELECT a.id AS entry_id,b.id AS target
 FROM entry a JOIN entry b ON a.head=b.head AND a.id<>b.id AND a.gloss<>b.gloss
 WHERE a.anchor IS NULL OR b.anchor IS NULL OR a.anchor<>b.anchor;
CREATE VIEW shared_meanings AS SELECT a.entry_id,b.entry_id AS target,a.synset
 FROM sense a JOIN sense b ON a.synset=b.synset AND a.entry_id<>b.entry_id
 JOIN entry x ON x.id=a.entry_id JOIN entry y ON y.id=b.entry_id
 WHERE x.head<>y.head AND x.pos=y.pos AND (x.anchor IS NULL OR y.anchor IS NULL OR x.anchor<>y.anchor);
CREATE VIEW course_links AS SELECT d.id AS entry_id, c.id AS target, json_extract(c.original,'$.concept') AS concept,
 json_extract(c.original,'$.field') AS field FROM entry d JOIN entry c
 ON d.source='dictionary' AND c.source='course' AND d.anchor=c.source_id;
CREATE VIEW practice_pairs AS SELECT a.id AS entry_id,b.id AS target,
 json_extract(a.original,'$.concept') AS concept FROM entry a JOIN entry b
 ON a.source='course' AND b.source='course' AND a.id<>b.id
 AND json_extract(a.original,'$.concept')=json_extract(b.original,'$.concept');
CREATE VIEW discovery AS SELECT a.source,a.source_id,a.es,a.fr,b.es AS neighbour,b.fr AS gloss,
 p.rank,p.shared_sense,p.similarity FROM peer p JOIN entry a ON a.id=p.entry_id
 JOIN entry b ON b.id=p.target;
"""


def tags(item, match, vote):
    # Source disagreements and a known computer-file trap stay visible for investigation.
    # A bilingual dictionary overlap is not proof of a teaching sense.
    hold = item.get("origin") == "conflict"
    for k in match["categories"]:
        if k not in BROAD:
            continue
        label = BROAD[k]
        if label == item.get("field"):
            continue
        mismatch = (item.get("field") in BROAD.values() and label != item["field"])
        trap = item["head"] == "archivo" and "fichier" in key(item["fr"])
        yield "wordnet", label, len(match["joint"]), "hold" if hold or mismatch or trap else "candidate"
    if vote and list(vote[0]) != item["path"]:
        # Differences from an existing category are held. The original remains intact.
        yield "peer_vote", encode(vote[0]), vote[1], "hold" if hold or item["path"] else "candidate"


def context_links(rows, contexts):
    # Only direct subject links and explicit category shortcuts. Never walk from
    # a related context to all of its categories or to required vocabulary.
    direct = {c["id"]: c["title"] for c in contexts}
    references = defaultdict(set)
    for c in contexts:
        for category in c["categories"]:
            references[category].add(c["id"])
    # Equal names occurring under different parents are unsafe to propagate.
    parents = defaultdict(set)
    for r in rows:
        for path in r.get("paths") or [r["path"]]:
            for i, name in enumerate(path):
                parents[name].add(tuple(path[:i]))
    for r in rows:
        own = set(r.get("contexts", []))
        for ctx in sorted(own):
            yield r["id"], ctx, direct[ctx], "direct"
        if r.get("origin") == "conflict":
            continue
        for name in sorted({n for path in r.get("paths") or [r["path"]] for n in path}):
            if len(parents[name]) == 1:
                for ctx in sorted(references[name] - own):
                    yield r["id"], ctx, direct[ctx], "category/" + name


def build(con, raw, vectors, lexical, meta, contexts):
    rows = prepare(raw)
    concepts, index = lexical
    matches = list(candidates(rows, concepts, index))
    hits = [set(m["joint"]) for m in matches]
    con.executescript(SCHEMA)
    con.executemany("INSERT INTO provenance VALUES(?,?)", meta.items())
    con.executemany("INSERT INTO entry VALUES(?,?,?,?,?,?,?,?,?,?)",
        ((r["id"],r["source"],r["source_id"],r["es"],r["fr"],r["pos"],r["head"],r["gloss"],r["linked"],encode(orig))
         for r, orig in zip(rows, raw, strict=True)))
    con.executemany("INSERT INTO context_link VALUES(?,?,?,?)", context_links(rows, contexts))
    con.executemany("INSERT INTO sense VALUES(?,?)",
                    ((i,k) for i, keys in enumerate(hits) for k in sorted(keys)))
    todo = set().union(*hits)
    done = set()
    while todo:
        k = todo.pop()
        done.add(k)
        parents = set(concepts[k]["parents"])
        con.executemany("INSERT INTO broader VALUES(?,?)", [(k,p) for p in sorted(parents)])
        todo.update(parents - done)
    votes = Counter()
    for i, near in neighbours(rows, vectors):
        con.executemany("INSERT INTO peer VALUES(?,?,?,?,?)",
            ((i,j,rank,round(score,6),int(bool(hits[i] & hits[j]))) for rank,(j,score) in enumerate(near,1)))
        vote = proposal(rows, near)
        # Predict the original path using other headwords only. This measures
        # exact path recovery on labelled entries, not precision on missing ones.
        if vote and rows[i]["path"]:
            same = tuple(rows[i]["path"]) == vote[0]
            votes["same" if same else "different"] += 1
            con.execute("INSERT INTO vote_check VALUES(?,?,?)", (i, vote[1], int(same)))
        con.executemany("INSERT INTO suggestion VALUES(?,?,?,?,?)",
                        ((i,*tag) for tag in tags(rows[i], matches[i], vote)))
    con.commit()
    if con.execute("PRAGMA integrity_check").fetchone()[0] != "ok" or con.execute("PRAGMA foreign_key_check").fetchone():
        raise ValueError("Broken index")
    if [json.loads(r[0]) for r in con.execute("SELECT original FROM entry ORDER BY id")] != raw:
        raise ValueError("Source drift")
    print("Other-headword path check", dict(votes))


def report(con):
    for scope in ["course","dictionary"]:
        stats = con.execute("""
         SELECT count(*),sum(has_sense>0),sum(has_sense=1),sum(has_peer),sum(has_shared),
            sum(other),sum(extended),sum(unplaced),sum(held),sum(has_parent)
         FROM (SELECT e.id,
           (SELECT count(*) FROM sense WHERE entry_id=e.id) has_sense,
           EXISTS(SELECT 1 FROM peer WHERE entry_id=e.id) has_peer,
           EXISTS(SELECT 1 FROM shared_meanings WHERE entry_id=e.id) has_shared,
           EXISTS(SELECT 1 FROM other_readings WHERE entry_id=e.id) other,
           EXISTS(SELECT 1 FROM suggestion WHERE entry_id=e.id AND status='candidate') extended,
           (json_extract(original,'$.path') IS NULL AND EXISTS(SELECT 1 FROM suggestion
             WHERE entry_id=e.id AND status='candidate')) unplaced,
           EXISTS(SELECT 1 FROM suggestion WHERE entry_id=e.id AND status='hold') held,
           EXISTS(SELECT 1 FROM sense JOIN broader USING(synset) WHERE entry_id=e.id) has_parent
           FROM entry e WHERE source=?)""",(scope,)).fetchone()
        print(scope,dict(zip("rows matched single peer shared other category new_path held parent".split(),stats)))
    print("Category shortcuts", con.execute("""
        SELECT source, count(distinct entry_id) FROM context_link JOIN entry ON entry_id=entry.id
        WHERE via<>'direct' GROUP BY source""").fetchall())
    print("Exact path recovery (support, agreeing, total)", con.execute("""
        SELECT support,sum(matches),count(*) FROM vote_check GROUP BY support""").fetchall())
    print("Local proposals only. No accepted answers, grade changes or phone files.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ["export", "graph", "cache", "database"]:
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    out = external(args.database)
    if out.exists():
        parser.error("Choose a new file outside the checkout")
    files = [args.export / f"{s}.jsonl" for s in ["active","dictionary"]]
    raw = read(files[0]) + read(files[1])
    files.append(args.export / "contexts.jsonl")
    meta = {p.name: sha256(p.read_bytes()).hexdigest() for p in files}
    meta.update(E5=encode(E5), wordnet=encode(PINS), schema="1", usage="local discovery proposals only")
    meta["dictionary_credits"] = (ROOT / "docs/DICTIONARY.md").read_text().split("## Reproduction")[0]
    meta["source_notes"] = (ROOT / "docs/LEXICAL-SOURCES.md").read_text().split("## Sources and reuse")[-1]
    meta["wordnet_notice"] = "".join(line for line in (args.graph / "dict/data.noun").read_text().splitlines(True)
                                       if line.startswith("  "))
    meta["model"] = "intfloat/multilingual-e5-small via Xenova/multilingual-e5-small, MIT. Local similarity only."
    meta["modifications"] = "Local cross-references and candidate tags. Original Spanish and French labels preserved."
    vectors = embeddings(raw, args.graph / "e5", args.cache)
    with tempfile.TemporaryDirectory(dir=out.parent) as scratch:
        tmp = Path(scratch) / "discovery.sqlite"
        con = sqlite3.connect(tmp)
        try:
            build(con, raw, vectors, graph(args.graph), meta, read(files[2]))
            report(con)
        finally:
            con.close()
        tmp.replace(out)


if __name__ == "__main__":
    main()
