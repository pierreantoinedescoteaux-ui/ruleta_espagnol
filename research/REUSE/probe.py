"""Exercise the upstream APIs on frozen synthetic inputs. No learner state."""
import json
import logging
import os
import re
import subprocess
import sys
import time
from pathlib import Path

from counts import realize, units

logging.disable(logging.INFO)
from rapidfuzz import fuzz
from verbecc import CompleteConjugator
from verbecc.core.defs.types.data.verbs import config
from verbecc.core.defs.types.exceptions import VerbNotFoundError
from verbecc.core.defs.types.lang_code import LangCodeISO639_1 as Lang
import es_core_news_sm


def dump(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + "\n"


def transducer(work, words):
    stream = subprocess.check_output(
        [work / "lt/usr/bin/lt-proc", work / "spa.bin"], input="\n".join(words) + "\n",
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


def revised(doc, initial, nlp):
    # A capitalized verb in a short utterance can be parsed as a proper name.
    # Inject a subject for analysis only, when all readings support 1st singular.
    if any(t.lower_ in {"no", "nunca", "jamás", "si", "¿", "?"} for t in doc):
        return set()
    lemma = only(lemmas_for(initial))
    supply = lemma and all("<p1><sg>" in a and "<v" in a for a in initial)
    if supply:
        doc = nlp("Yo " + doc.text[0].lower() + doc.text[1:])
    pairs = set()
    for token in doc:
        obj = token.head if token.dep_ == "conj" else token
        if token.pos_ == "NOUN" and obj.dep_ == "obj" and obj.head.pos_ == "VERB":
            pairs.add((lemma if supply and obj.head.i == 1 else obj.head.lemma_, token.lemma_))
    return pairs


def fuzzy(forms, text, threshold):
    scores = [max(fuzz.ratio(text, model) for model in options) for options in forms]
    return only([i for i, score in enumerate(scores) if score == max(scores) and score >= threshold])


def compare(group, local, engine, nlp, work):
    verbs, lemmas, pairs, relations = [], [], [], []
    for (v, t, p, expected), (base, split) in zip(group["verbs"], local["verbs"], strict=True):
        bare, adapted = inflect(engine, v, t, p)
        verbs.append(dict(case=f"{v} {t} {p}", expected=expected, ruleta=base,
                          localSplit=split, bare=bare, verbecc=adapted))
    words = [w for w, _ in group["lemmas"]]
    for (word, expected), current, gloss, readings in zip(group["lemmas"], local["lemmas"],
            local["hasGloss"], transducer(work, words), strict=True):
        candidates = lemmas_for(readings)
        parts = attached(readings)
        fallback = parts[0] if parts and not current and not gloss else only(current)
        lemmas.append(dict(case=word, expected=expected, current=current, candidates=candidates,
                           hasGloss=gloss, parts=parts, ruleta=only(current),
                           first=candidates[0] if candidates else None,
                           unique=only(candidates), fallback=fallback))
    for (unit, n, es, fr), (base, extension) in zip(group["pairs"], local["pairs"], strict=True):
        pairs.append(dict(case=[unit, n], expected=[es, fr] if es else None, ruleta=base,
                          localCount=extension, default=realize(unit, n, gendered=False),
                          gendered=realize(unit, n)))
    docs = nlp.pipe([r[0] for r in group["relations"]])
    initials = transducer(work, [re.search(r"\w+", r[0]).group().lower() for r in group["relations"]])
    for (text, verb, noun, expected), baseline, doc, initial in zip(
            group["relations"], local["relations"], docs, initials, strict=True):
        candidates = parse_objects(doc)
        changed = revised(doc, initial, nlp)
        relations.append(dict(case=[text, verb, noun], expected=expected, bag=baseline,
                              extracted=sorted(candidates), spacy=(verb, noun) in candidates,
                              revisedPairs=sorted(changed), revised=(verb, noun) in changed))
    dialog = local["dialogue"]
    for row in dialog["rows"]:
        for threshold in (90, 100):
            row["ratio" + str(threshold)] = fuzzy(dialog["forms"], row["text"], threshold)
    return dict(verbs=verbs, lemmas=lemmas, pairs=pairs, relations=relations,
                replies=dialog.pop("rows"), ink=dialog)


methods = dict(verbs="ruleta localSplit bare verbecc", lemmas="ruleta first unique fallback",
               pairs="ruleta localCount default gendered", relations="bag spacy revised",
               replies="ruleta libre strict ratio90 ratio100")


def matches(group, actual, expected):
    if group == "pairs" and actual and expected:
        # Traditional and rectified French number spelling. Compare the entire phrase.
        return actual[0] == expected[0] and actual[1].replace("-et-", " et ") == expected[1]
    return actual == expected


def summarize(results):
    for split, report in results.items():
        print(split)
        for group, names in methods.items():
            rows = report[group]
            counts = []
            for name in names.split():
                correct = sum(matches(group, row[name], row["expected"]) for row in rows)
                wrong = sum(not matches(group, row[name], row["expected"]) and row[name] is not None and row[name] is not False
                            for row in rows)
                counts.append(f"{name} {correct}/{wrong}/{len(rows)-correct-wrong}")
            print(f"  {group} ({len(rows)})", ", ".join(counts))


def main():
    work = Path(sys.argv[1]).resolve()
    here = Path(__file__).resolve().parent
    root = here.parents[1]
    groups = json.loads((here / "cases.json").read_text())
    cases = {name: groups[name] for name in sys.argv[2:]} if sys.argv[2:] else groups
    start = time.monotonic()
    local = json.loads(subprocess.check_output(
        ["node", work / "dialogue.mjs", root], text=True,
        input=dump(dict(cases=cases, units=units))))
    # Same inflector, exclude prediction on unknowns and training on first use.
    config.ENABLE_ML_PREDICTION = False
    engine = CompleteConjugator(Lang.es)
    nlp = es_core_news_sm.load()
    results = {name: compare(group, local[name], engine, nlp, work) for name, group in cases.items()}
    (work / "results.json").write_text(dump(results))
    print("Correct / wrong proposal / missing answer (including correct abstentions in correct)")
    summarize(results)
    print(f"Results in {work}, {time.monotonic()-start:.2f}s after imports")


if __name__ == "__main__":
    main()
