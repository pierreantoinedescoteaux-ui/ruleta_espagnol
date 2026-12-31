"""Exercise the upstream APIs on frozen synthetic inputs. No learner state."""
import json
import logging
import os
import re
import subprocess
import sys
import time
from pathlib import Path

from counts import draft, realize, units

# Load only the pure-Python API. The docopt CLI is outside the comparison.
sys.path.insert(0, str(Path.cwd() / "num2words-0.5.14-py3-none-any.whl"))
from num2words import num2words

logging.disable(logging.INFO)
from rapidfuzz import fuzz
from verbecc import CompleteConjugator
from verbecc.core.defs.types.data.verbs import config
from verbecc.core.defs.types.exceptions import VerbNotFoundError
from verbecc.core.defs.types.lang_code import LangCodeISO639_1 as Lang
import es_core_news_sm


def dump(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + "\n"


def transducer(work, words, binary='spa.bin'):
    stream = subprocess.check_output(
        [work / "lt/usr/bin/lt-proc", work / binary], input="\n".join(words) + "\n",
        env={**os.environ, "LD_LIBRARY_PATH": str(work / "lt/usr/lib/x86_64-linux-gnu")},
        text=True)
    for word, line in zip(words, stream.splitlines(), strict=True):
        assert line.startswith("^" + word + "/") and line.endswith("$"), line
        analyses = line[1:-1].split("/")[1:]
        yield [a for a in analyses if not a.startswith("*")]


def lemmas_for(analyses):
    return list(dict.fromkeys(a.split("<")[0] for a in analyses))


def attached(analyses):
    """Keep the full clitic sequence. Never resolve a sense or invent a translation."""
    if not analyses or not all("<enc>" in a for a in analyses):
        return None
    sequences = {tuple(s.split("<")[0] for s in a.split("+")) for a in analyses}
    return list(next(iter(sequences))) if len(sequences) == 1 else None


def surface(word, analyses):
    """Apertium supplies boundaries by analysis count, but +lo can surface as las.
    Recover only an unambiguous written suffix. Do not infer its referent.
    """
    if not analyses or not all("<enc>" in a for a in analyses):
        return None
    counts = {a.count("<enc>") for a in analyses}
    root = only(lemmas_for(analyses))
    if len(counts) != 1 or not root:
        return None
    tokens = []
    for _ in range(counts.pop()):
        suffix = re.search(r"(nos|me|te|se|les?|l[oa]s?)$", word)
        if not suffix:
            return None
        tokens.insert(0, suffix[0])
        word = word[:suffix.start()]
    return [root, *tokens] if word else None


def only(items):
    return items[0] if len(items) == 1 else None


def inflect(engine, verb, tense, person):
    # Match the five Ruleta persons. Check the pronoun before removing it.
    slot = [0, 1, 3, 6, 8][person]
    prefix = ["yo ", "tú ", "él ", "nosotros ", "ellos "][person]
    args = (verb, "indicativo", {"pres": "presente", "pret": "pretérito-perfecto-simple"}[tense])
    try:
        full = engine.conjugate_mood_tense(*args)[slot][0]
        bare = engine.conjugate_mood_tense(*args, conjugate_pronouns=False)[slot][0]
    except VerbNotFoundError:
        return None, None
    return bare, full[len(prefix):] if full.startswith(prefix) else None


def parse_objects(doc):
    return {(token.head.lemma_, token.lemma_) for token in doc
            if token.dep_ == "obj" and token.pos_ == "NOUN" and token.head.pos_ == "VERB"}


def revised(doc, morph, nlp):
    # A capitalized verb in a short utterance can be parsed as a proper name.
    # Inject a subject for analysis only, when all readings agree.
    if any(t.lower_ in {"no", "nunca", "jamás", "si", "¿", "?"} for t in doc):
        return set()
    initial = morph.get(doc[0].lower_, [])
    lemma = only(lemmas_for(initial))
    subjects = {"<p1><sg>": "Yo ", "<p1><pl>": "Nosotros "}
    supply = lemma and only([subj for tag, subj in subjects.items()
                             if all(tag in a and "<v" in a for a in initial)])
    if supply:
        doc = nlp(supply + doc.text[0].lower() + doc.text[1:])
    pairs = set()
    for token in doc:
        obj = token.head if token.dep_ == "conj" else token
        if token.pos_ == "NOUN" and obj.dep_ == "obj" and obj.head.pos_ == "VERB":
            nouns = [a for a in morph[token.lower_] if "<n>" in a]
            noun = only(lemmas_for(nouns)) or token.lemma_
            pairs.add((lemma if supply and obj.head.i == 1 else obj.head.lemma_, noun))
    return pairs


def fuzzy(forms, text, threshold):
    scores = [max(fuzz.ratio(text, model) for model in options) for options in forms]
    return only([i for i, score in enumerate(scores) if score == max(scores) and score >= threshold])


def compare(group, local, engine, nlp, work):
    verbs, lemmas = [], []
    for (v, t, p, expected), (base, split) in zip(group["verbs"], local["verbs"], strict=True):
        bare, adapted = inflect(engine, v, t, p)
        verbs.append(dict(case=f"{v} {t} {p}", expected=expected, ruleta=base,
                          localSplit=split, bare=bare, verbecc=adapted))
    words = [w for w, _ in group["lemmas"]]
    for (word, expected), current, lookup, readings in zip(
            group["lemmas"], local["lemmas"], local["lookup"], transducer(work, words), strict=True):
        gloss = lookup["hasGloss"]
        combined = only(lookup["roots"])
        gap = not lookup["roots"] and not gloss
        candidates = lemmas_for(readings)
        parts = attached(readings)
        written = surface(word, readings)
        fallback = parts[0] if parts and not current and not gloss else only(current)
        lemmas.append(dict(case=word, expected=expected, current=current, candidates=candidates,
                           hasGloss=gloss, parts=parts, surface=written, ruleta=only(current),
                           first=candidates[0] if candidates else None,
                           unique=only(candidates), fallback=fallback, glossary=combined,
                           suffix=lookup["split"][0] if gap and lookup["split"] else combined,
                           combined=written[0] if gap and written else combined))
    pairs = check_counts(group["pairs"], local["pairs"])
    relations = links(group["relations"], local["relations"], nlp, work)
    dialog = local["dialogue"]
    for row in dialog["rows"]:
        for threshold in (90, 100):
            row["ratio" + str(threshold)] = fuzzy(dialog["forms"], row["text"], threshold)
    return dict(verbs=verbs, lemmas=lemmas, pairs=pairs, relations=relations,
                replies=dialog.pop("rows"), ink=dialog)


def alternative(unit, n, adapt):
    if unit not in units or type(n) is not int or not 1 <= n <= 999:
        return None
    es, fr = num2words(n, lang="es_CO"), num2words(n, lang="fr")
    (sg, s, ss), (fg, f, fs) = units[unit]
    if adapt:
        if sg == "feminine":
            es = re.sub(r"ientos(?= |$)", "ientas", es)
            es = re.sub("uno$", "una", es)
        else:
            es = re.sub("veintiuno$", "veintiún", es)
            es = re.sub("uno$", "un", es)
        if fg == "feminine":
            fr = re.sub("un$", "une", fr)
    return [es + " " + (s if n == 1 else ss), fr + " " + (f if n == 1 else fs)]


def check_counts(requests, local):
    pairs = []
    for (unit, n, es, fr), (base, extension) in zip(requests, local, strict=True):
        result = draft(unit, n)
        pairs.append(dict(case=[unit, n], expected=[es, fr] if es else None, ruleta=base,
                          localCount=extension, num2words=alternative(unit, n, False),
                          adjusted=alternative(unit, n, True), default=realize(unit, n, gendered=False),
                          gendered=realize(unit, n),
                          clean=[result["es"], result["fr"]] if result else None))
    return pairs


def links(rows, baseline, nlp, work):
    docs = list(nlp.pipe([r[0] for r in rows]))
    words = sorted({t.lower_ for doc in docs for t in doc if t.is_alpha})
    morph = dict(zip(words, transducer(work, words), strict=True))
    results = []
    for (text, verb, noun, expected), bag, doc in zip(rows, baseline, docs, strict=True):
        raw, changed = parse_objects(doc), revised(doc, morph, nlp)
        results.append(dict(case=[text, verb, noun], expected=expected, bag=bag,
                            extracted=sorted(raw), spacy=(verb, noun) in raw,
                            revisedPairs=sorted(changed), revised=(verb, noun) in changed))
    return results


def challenge_run(group, local, nlp, work):
    words = [w for w, _ in group["parts"]]
    rows = []
    for (word, gold), info, normal, strict in zip(group["parts"], local["parts"],
            transducer(work, words), transducer(work, words, "strict.bin"), strict=True):
        gap = not (info["roots"] or info["hasGloss"])
        rows.append(dict(case=word, expected=gold, gap=gap, suffix=info["split"],
                         attached=attached(normal), strict=attached(strict), surface=surface(word, normal)))
    if "pairs" in group:
        return dict(parts=rows, pairs=check_counts(group["pairs"], local["pairs"]))
    return dict(parts=rows, relations=links(group["links"], local["links"], nlp, work),
                choices=local["choices"])


methods = dict(verbs="ruleta localSplit bare verbecc", lemmas="ruleta first unique fallback glossary suffix combined",
               pairs="ruleta localCount num2words adjusted default gendered clean", relations="bag spacy revised",
               replies="ruleta libre strict ratio90 ratio100", parts="suffix attached strict surface",
               choices="ruleta libre strict")


def matches(group, actual, expected):
    if group == "pairs" and actual and expected:
        # Traditional and rectified French number spelling. Compare the entire phrase.
        return actual[0] == expected[0] and actual[1].replace("-et-", " et ") == expected[1]
    return actual == expected


def positive(value):
    # Zero is the first dialogue choice.
    return value is not None and value is not False


def summarize(results):
    lines = ["split\ttask\tmethod\tpositive\tnegative\thit\twrong\tmiss\twithheld"]
    for split, report in results.items():
        for group, names in methods.items():
            if group not in report:
                continue
            rows = report[group]
            pos = sum(positive(r["expected"]) for r in rows)
            for name in names.split():
                hit = wrong = miss = withheld = 0
                for row in rows:
                    actual, expected = row[name], row["expected"]
                    if positive(actual):
                        if matches(group, actual, expected):
                            hit += 1
                        else:
                            wrong += 1
                    elif positive(expected):
                        miss += 1
                    else:
                        withheld += 1
                lines.append("\t".join(map(str, [split, group, name, pos, len(rows)-pos,
                                                 hit, wrong, miss, withheld])))
    return "\n".join(lines) + "\n"


def crosscheck():
    # Agreement between tools is only a discrepancy check, not a language score.
    for unit in units:
        for n in range(1, 1000):
            row = draft(unit, n)
            assert matches("pairs", [row["es"], row["fr"]], alternative(unit, n, True)), row
    print("ICU and adapted num2words agree on 2,997 in-scope phrases.")


def main():
    work = Path(sys.argv[1]).resolve()
    here = Path(__file__).resolve().parent
    root = here.parents[1]
    groups = json.loads((here / "cases.json").read_text())
    cases = {name: groups[name] for name in sys.argv[2:]} if sys.argv[2:] else groups
    challenge = json.loads((here / "challenge.json").read_text()) if not sys.argv[2:] else None
    confirm = json.loads((here / "confirm.json").read_text()) if challenge else None
    author = json.loads((here / "author.json").read_text()) if challenge else None
    start = time.monotonic()
    local = json.loads(subprocess.check_output(
        ["node", work / "dialogue.mjs", root], text=True,
        input=dump(dict(cases=cases, units=units, challenge=challenge, confirm=confirm, author=author))))
    # Same inflector, exclude prediction on unknowns and training on first use.
    config.ENABLE_ML_PREDICTION = False
    engine = CompleteConjugator(Lang.es)
    nlp = es_core_news_sm.load()
    results = {name: compare(group, local[name], engine, nlp, work) for name, group in cases.items()}
    if challenge:
        results["challenge"] = challenge_run(challenge, local["challenge"], nlp, work)
        results["confirm"] = challenge_run(confirm, local["confirm"], nlp, work)
        results["author"] = dict(pairs=check_counts(author, local["author"]))
        crosscheck()
        drafts = [draft(u, n) for split in [*cases.values(), confirm] for u, n, *_ in split["pairs"]]
        export = work / "drafts.jsonl"
        export.write_text("".join(json.dumps(d, ensure_ascii=False) + "\n" for d in drafts if d))
        examples = subprocess.check_output(["node", here / "export_check.mjs", export], text=True)
        (work / "examples.json").write_text(dump(json.loads(examples)))
    (work / "results.json").write_text(dump(results))
    table = summarize(results)
    (work / "results.tsv").write_text(table)
    print(table, end="")
    print(f"Results in {work}, {time.monotonic()-start:.2f}s after imports")


if __name__ == "__main__":
    main()
