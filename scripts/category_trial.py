"""Crosswalk unique bilingual noun senses to existing paths. No writes to the app."""

import argparse
import json
import subprocess
from collections import Counter
from pathlib import Path

from production_examples import contains, tokens
from production_trial import ROOT, dictionary, lexical_index, norm, private_output

# Explicit crosswalk to the French catalog, verified against the real importer.
PATHS = {
    "bird": "Nature/Animaux/Oiseaux",
    "mammal": "Nature/Animaux/Mammifères",
    "insect": "Nature/Animaux/Insectes",
    "animal": "Nature/Animaux/Autres animaux",
    "body": "Sport et santé/Parties du corps/Corps et mouvement",
    "fruit": "Repas et boissons/Alimentation/Fruits",
    "food": "Repas et boissons/Produits et cuisine",
    "clothing": "Achats et services/Vêtements",
    "vehicles": "Voyage/Trajet",
    "furniture": "Vie quotidienne/Logement",
    "Émotions": "Vie intérieure/Nommer une émotion",
    "Lieux": "Vie quotidienne/Lieux et impressions",
    "Personnes": "Vie quotidienne/Personnes et relations",
    "Végétaux": "Nature/Espaces et plantes",
    "Temps": "Vie quotidienne/Temps et positions",
}


def classify(row, lexicon):
    ids, terms, labels, domains = lexicon
    if row["origin"] != "unmapped" or row.get("path") or row.get("card") or row["code"] != "n":
        return "preserved", None
    es, fr = norm(row["es"]), norm(row["fr"])
    shared = {sid for sid in ids.get(es, ()) if sid.endswith("-n") and fr in labels[sid]}
    if len(shared) != 1:
        return ("multiple meanings" if shared else "no exact pair"), None
    sid = next(iter(shared))
    source = domains.get(sid)
    if source not in PATHS:
        return "no crosswalk", None
    return "suggested", dict(
        sense=[row["es"], row["fr"], row["code"]],
        path=PATHS[source].split("/"),
        reason="Review MCR/WOLF " + sid,
        sourceGroup=source,
        synset=sid,
        relatedCandidates=sorted(terms[sid] - {es})[:5],
        gender=row["gender"],
        review=True,
    )


def propose(folder):
    data = json.loads(
        subprocess.check_output(
            [
                "node",
                "--input-type=module",
                "-e",
                "import {audit} from './scripts/metadata.mjs'; console.log(JSON.stringify(audit().dictionary))",
            ],
            cwd=ROOT,
        )
    )
    lexicon = lexical_index(folder, {norm(row["es"]) for row in data if row["code"] == "n"})
    counts, queue = Counter(), []
    for row in data:
        status, lead = classify(row, lexicon)
        counts[status] += 1
        if lead:
            queue.append(lead)
    # Verify serialization, collision handling and scope, without persisting a patch.
    patch = "\n".join(json.dumps({k: r[k] for k in ("sense", "path", "reason")}) for r in queue)
    subprocess.run(
        [
            "node",
            "--input-type=module",
            "-e",
            """
        import {readFileSync} from 'node:fs'
        import assert from 'node:assert/strict'
        import {audit} from './scripts/metadata.mjs'
        const input=readFileSync(0,'utf8'), before=audit(), after=audit(input)
        const changed=after.dictionary.filter((r,i)=>!before.dictionary[i].path && r.path)
        assert.equal(changed.length, input ? input.split('\\n').length : 0)
        assert.deepEqual(before.active,after.active)
        for (const [i,original] of before.dictionary.entries()){
            if(original.origin!=='unmapped')assert.deepEqual(original,after.dictionary[i])
        }
    """,
        ],
        cwd=ROOT,
        input=patch,
        text=True,
        check=True,
    )
    return counts, queue


def quarantine(queue):
    """Withhold all competing drafts. Never pick the first meaning by file order."""
    fields = (0, 1, 4)
    keys = Counter((i, norm(r["draft"][i])) for r in queue if "draft" in r for i in fields)
    for row in queue:
        if "draft" in row and any(keys[i, norm(row["draft"][i])] > 1 for i in fields):
            row["hold"] = "conflicting prompt"
            del row["draft"]


def noun_evidence(target, example, gender):
    """Return a conservative review signal, not a part-of-speech parser."""
    seq, span = tokens(target), tokens(example)
    articles = {
        "m": {"el", "un", "del", "al", "este", "ese", "aquel"},
        "f": {"la", "una", "esta", "esa", "aquella"},
    }
    return bool(seq) and any(
        span[i : i + len(seq)] == seq and span[i - 1] in articles.get(gender, set())
        for i in range(1, len(span) - len(seq) + 1)
    )


def pair_checks(rows):
    """Identify longer constructions and supporting nouns that need a second look."""
    forms, phrases = {}, {}
    for es, fr, code, gender, _ in rows:
        seq = tokens(es)
        if code == "n" and len(seq) == 1:
            forms.setdefault(seq[0], set()).add((gender, fr))
        if len(seq) > 1:
            for token in seq:
                phrases.setdefault(token, set()).add(seq)

    def warnings(target, es, fr):
        seq, span, translation = tokens(target), tokens(es), tokens(fr)
        issues = []
        if any(
            len(other) > len(seq) and contains(other, seq) and contains(span, other)
            for word in seq
            for other in phrases.get(word, ())
        ):
            issues.append("inside a longer expression")
        for word in sorted(set(span) - set(seq)):
            options = forms.get(word, set())
            if len(options) == 1:
                gender, gloss = next(iter(options))
                if noun_evidence(word, es, gender) and not any(
                    contains(translation, tokens(fragment)) for fragment in gloss.split(",")
                ):
                    issues.append("check supporting noun " + word)
        return issues

    return warnings


def draft_cards(queue, folder, lexdir):
    from production_examples import index_pairs, load_pairs, retrieve

    inspect = pair_checks(dictionary())
    english = {}
    for line in (lexdir / "data.noun").read_text(encoding="ascii").splitlines():
        if line and line[0].isdigit():
            fields = line.split()
            english[fields[0] + "-n"] = fields[4].split("(")[0].replace("_", " ").strip()
    idx = index_pairs(load_pairs(folder), (r["sense"][0] for r in queue))
    for row in queue:
        es, fr, _ = row["sense"]
        row["examples"] = retrieve(idx, es, [dict(fr=norm(fr))])
        row["englishHint"] = english.get(row["synset"])
        for pair in row["examples"]:
            pair["warnings"].extend(inspect(es, pair["example"], pair["translation"]))
            pair["nounEvidence"] = noun_evidence(es, pair["example"], row["gender"])
        if any(p["warnings"] and p["matchedGlosses"] for p in row["examples"]):
            row["hold"] = "check example"
        for pair in sorted(row["examples"], key=lambda pair: not pair["nounEvidence"]):
            if (
                not pair["matchedGlosses"]
                or pair["warnings"]
                or not row["englishHint"]
                or row["gender"] not in ("m", "f")
            ):
                continue
            # Keep the original target. Do not guess a noun's article or a learner level.
            row.pop("hold", None)
            row["draft"] = [
                es,
                fr,
                row["englishHint"],
                pair["example"],
                pair["translation"],
                "Nom",
                fr,
                row["gender"],
            ]
            row["exampleIDs"] = pair["ids"]
            row["nounEvidence"] = pair["nounEvidence"]
            break
    quarantine(queue)
    for row in queue:
        if "draft" in row and not row["nounEvidence"]:
            row["hold"] = "check grammatical use"
            del row["draft"]
    drafts = [r for r in queue if "draft" in r]
    if drafts:
        # Test the real course compiler on a temporary unit assembled in memory.
        subprocess.run(
            [
                "node",
                "--input-type=module",
                "-e",
                """
            import {readFileSync} from 'node:fs'
            import {inputs,inspectImport,compile,preserve} from './scripts/foundations.mjs'
            import {topics} from './js/catalog.js'
            const items = JSON.parse(readFileSync(0,'utf8'))
            const groups = inputs()
            groups.push({unit:'theme-'+topics.length,title:'Essai hors ligne',
                intro:'Brouillons en attente de relecture.',aliases:'essai',art:'map',
                path:items[0].path,rows:items.map(x=>x.draft),
                domains:Object.fromEntries(items.map(x=>[x.sense[0],x.path]))})
            const scan = inspectImport(groups)
            if(scan.errors.length) throw Error(scan.errors.join(' / '))
            preserve(compile(groups))
        """,
            ],
            cwd=ROOT,
            input=json.dumps(drafts),
            text=True,
            check=True,
        )
    return dict(
        exampleLeads=sum(bool(r["examples"]) for r in queue),
        compiledDrafts=len(drafts),
        held=Counter(r["hold"] for r in queue if "hold" in r),
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("wordnet", type=Path)
    parser.add_argument("--out", type=Path)
    parser.add_argument("--examples", type=Path, help="Directory containing pinned Tatoeba files")
    args = parser.parse_args()
    counts, queue = propose(args.wordnet)
    draftResults = draft_cards(queue, args.examples, args.wordnet) if args.examples else {}
    if args.out:
        private_output(args.out, queue)
    print(
        json.dumps(
            dict(
                counts=counts,
                **draftResults,
                groups=Counter(r["sourceGroup"] for r in queue),
                withLinks=sum(bool(r["relatedCandidates"]) for r in queue),
            ),
            ensure_ascii=False,
        )
    )
