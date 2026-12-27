"""Read-only audit of remaining lexical work. Source files and review rows stay local."""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from contextlib import redirect_stdout
import csv
from hashlib import sha256
from io import StringIO
import json
import re
from pathlib import Path
from runpy import run_path
import subprocess

from enrich import ROOT, TAGS, label, normalize

bridge = run_path(str(Path(__file__).with_name('bridge-audit.py')))
frequency = bridge['frequency']
tokens = frequency['WORD'].findall
# Only a reviewed grammatical decision counts. Neither a lesson tag nor a
# coincidental token in the sentence or in a distractor proves the intended use.
forms = {
    'gana': {'expressions-envie': 'ganas'},
    'soler': {'auxiliaires-je': 'suelo', 'auxiliaires-elle': 'suele', 'auxiliaires-nous': 'solemos'},
    'sólo': {'liens-seulement': 'solo'},
}
hold = {'san': 'title', 'vosotros': 'regional', 'miar': 'source-check'}
# Two independent practice keys per contrast. Presence is a regression check,
# never a guarantee of equivalence, automatic synonymy or CEFR certification.
contrasts = {
    'mañana': [('la mañana', 'le matin'), ('hasta mañana', 'à demain')],
    'este': [('el este', 'l’est'), ('en este barrio', 'dans ce quartier')],
    'carta': [('la carta', 'la carte des plats'), ('escribir una carta', 'écrire une lettre')],
    'banco': [('el banco', 'la banque'), ('el banco del parque', 'le banc du parc')],
    'contar': [('contar', 'raconter'), ('contar hasta diez', 'compter jusqu’à dix')],
    'tarde': [('la tarde', 'l’après-midi'), ('llegar tarde', 'arriver en retard')],
    'solo': [('solo', 'seulement'), ('vivir solo', 'vivre seul (au masculin)')],
}


def sense_check(cards):
    keys = {(c['es'], c['fr']) for c in cards}
    return {word: sum(pair in keys for pair in pairs) for word, pairs in contrasts.items()}


def sense_leads(counts, cards):
    """A word can have a second frequent part of speech even when the spelling hits."""
    keys = defaultdict(list)
    for card in cards:
        if label(card) in counts:
            keys[label(card)].append(card)
    for word, rows in sorted(keys.items()):
        unmatched = [tag for tag in counts[word]
                     if tag.startswith(('NC', 'AQ', 'VM', 'RG'))
                     and not any(tag.startswith(TAGS.get(c['pos'], ())) for c in rows)]
        if unmatched:
            yield dict(word=word, tags=sorted(unmatched), ids=sorted(c['id'] for c in rows))


def usage():
    js = """import {lessons} from './js/rule-data.js';
        console.log(JSON.stringify(lessons.filter(l=>l.type==='usage' || l.id==='para').flatMap(l=>l.items)))"""
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js], cwd=ROOT))


def grammar_index(items):
    answers = defaultdict(set)
    seen = set()
    for item in items:
        key, answer = item['id'], normalize(item['answer'])
        if key in seen or not item['fr'] or not answer or answer not in item['choices']:
            raise ValueError('Inspect grammar locator '+key)
        seen.add(key)
        # Compound chunks cannot establish a single word's sense.
        if len(answer.split()) > 1:
            continue
        if (answer not in tokens(normalize(item['es'])) or
                answer not in tokens(normalize(item['transfer']['answer']))):
            raise ValueError('Inspect grammar focus '+key)
        answers[answer].add(key)
        for term, variants in forms.items():
            if variants.get(key) == answer and (term != 'sólo' or term in item['accept']):
                answers[term].add(key)
    return answers


def rank(words, counts, cards, dictionary, links, grammar):
    """Prioritize productive review. Keep spelling, corroboration and approval separate."""
    independent, phrases, examples, reviewed, senses = [defaultdict(set) for _ in range(5)]
    for c in cards:
        independent[label(c)].add(c['id'])
        for w in tokens(normalize(c['es'])):
            phrases[w].add(c['id'])
        for w in tokens(normalize(c['example'])):
            examples[w].add(c['id'])
    for ref, _, _, _, es, *_ in links:
        for w in tokens(normalize(es)):
            reviewed[w].add(ref)
    for d in dictionary:
        if d['es'] in words:
            senses[d['es']].add((d['fr'], d['pos'], d['code']))
    queue = []
    for w in words:
        tags = counts[w]
        options = sorted(senses[w])
        compatible = [k for k in options if any(tag.startswith(TAGS.get(k[1], ())) for tag in tags)]
        block = hold.get(w)
        if len(w) == 1 and set(tags) <= {'NCM', 'NCF'}:
            block = 'letter'
        elif all(t.startswith('NP') for t in tags):
            block = 'name'
        if independent[w]:
            state = 'catalogue'
        elif block:
            state = 'hold'
        elif grammar.get(w):
            state = 'reviewed-form' if w in forms else 'grammar-focus'
        elif len(compatible) == 1:
            state = 'single-lead'
        elif compatible:
            state = 'select-sense'
        else:
            state = 'needs-cue'
        queue.append(dict(word=w, state=state, reason=block, tags=tags, hits=max(tags.values()),
                          active=sorted(independent[w]), expressions=sorted(phrases[w]-independent[w]),
                          examples=sorted(examples[w]), reviewed_uses=sorted(reviewed[w]),
                          grammar=sorted(grammar.get(w, [])), dictionary=options, compatible=compatible))
    priority = ['single-lead', 'select-sense', 'needs-cue', 'catalogue', 'grammar-focus', 'reviewed-form', 'hold']
    return sorted(queue, key=lambda x: (priority.index(x['state']), -x['hits'], x['word']))


def paired_leads(rows, cards, dictionary, links):
    """Build review drafts. A bilingual co-occurrence is not an alignment."""
    # Never infer a new category from the host sentence's topic. A race
    # can occur inside an example teaching a date. Keep dictionary paths.
    pool = {row['word']: row for row in rows
            if row['state'] in ('single-lead', 'select-sense', 'needs-cue')}
    examples = defaultdict(dict)

    def put(ref, es, fr):
        terms = Counter(tokens(normalize(es)))
        for word in terms.keys() & pool.keys():
            if terms[word] == 1:
                examples[word].setdefault((es, fr), ref)

    for c in cards:
        put(c['id'], c['example'], c['translation'])
    for ref, _, _, _, es, fr, *_ in links:
        put('use-'+str(ref), es, fr)
    hypotheses = defaultdict(list)
    for sense in dictionary:
        w = sense['es']
        if w in pool and (sense['fr'], sense['pos'], sense['code']) in pool[w]['compatible']:
            hypotheses[w].append({key: sense.get(key) for key in
                                  ('fr','pos','code','gender','origin','path','topics')})

    for word, row in pool.items():
        senses = hypotheses[word]
        frames, matched, overlap = [], set(), False
        for (es, fr), ref in sorted(examples[word].items()):
            cues = []
            for index, sense in enumerate(senses):
                # Full gloss only. Splitting "course, trajet d’un taxi" at
                # the comma would turn a taxi ride into a running event.
                cue = normalize(sense['fr'])
                if (len(cue) >= 3 and re.fullmatch(r"[^\W\d_]+(?:[ ’'-][^\W\d_]+)*", cue)
                        and len(re.findall(r'(?<!\w)'+re.escape(cue)+r'(?!\w)', normalize(fr))) == 1):
                    cues.append(index)
                    if any(normalize(s['fr']).startswith(cue+sep) for s in senses
                           for sep in (',',' (',' /',';')):
                        overlap = True
            matched.update(cues)
            frames.append(dict(source=ref, example=es, translation=fr, supports=cues))
        if not frames:
            continue
        verdict = ('context-only' if not matched else
                   'ambiguous' if overlap or len(matched)>1 else 'paired-lead')
        yield dict(word=word, group=row['group'], state=verdict, candidates=senses,
                   frames=frames, requires_review=True)


def shortlist(rows, levels):
    # Never pool hits across tags. Multiple tags can cover the same documents.
    out = defaultdict(dict)
    for r in rows:
        n = sum(float(r['nb_doc@'+level]) for level in levels)
        if n >= 20 and frequency['WORD'].fullmatch(r['word']):
            out[r['word']][r['tag']] = n
    return out


def write_private(path, entries):
    if path.resolve().is_relative_to(ROOT):
        raise ValueError('Store private editorial rows outside the repository.')
    with path.open('x', encoding='utf-8') as output:
        for item in entries:
            print(json.dumps(item, ensure_ascii=False, sort_keys=True), file=output)


def inspect(before, after, pcic_a, pcic_b, source, queue=None, sense_queue=None, drafts=None):
    for path, digest in [(source, '87a28dc6d3c5c2344883698f7bc77e259bd42212446ac2b52761a3fc8f5f26cf'),
                         (pcic_b, '80bf28f151c04b31917fcc4f5a8e45ccc37cfdb5cd06fb9490009f86ff576fc7')]:
        if sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError('Recheck reference revision: '+str(path))
    old, current = (frequency['read_cards'](p) for p in (before, after))
    if any(k not in current or any(c[x] != current[k][x] for x in ('es','fr','pos')) for k,c in old.items()):
        raise ValueError('Review changed study keys first.')
    early, middle = bridge['inventory'](pcic_a, 'A'), bridge['inventory'](pcic_b, 'B')
    pcic = bridge['pcic']
    with redirect_stdout(StringIO()):
        links = pcic['verify_uses'](early, pcic_a.read_bytes(), ROOT/'data/practical-uses.json')
    list(pcic['review_lines'](early, list(current.values()), links))
    with source.open(encoding='utf-8-sig') as stream:
        rows = list(csv.DictReader(stream, delimiter='\t'))
    a, b = shortlist(rows, ['a1','a2']), shortlist(rows, ['a1','a2','b1'])
    b_words = set().union(*(words for (_,band), words in middle.words.items() if band == 'B1')) & b.keys()
    grammar = grammar_index(usage())
    contrasts_before, contrasts_now = (sense_check(cards.values()) for cards in (old, current))
    result = dict(contrast_pairs_before=sum(v == 2 for v in contrasts_before.values()),
                  contrast_pairs_now=sum(v == 2 for v in contrasts_now.values()))
    leads = list(sense_leads(a, current.values()))
    result['early_cross_class_review'] = len(leads)
    local = []
    for name, candidates, counts in [('early', set(a), a), ('b1', b_words, b)]:
        residual = candidates - {label(c) for c in old.values()}
        with (after/'dictionary.jsonl').open(encoding='utf-8') as stream:
            items = rank(residual, counts, current.values(), map(json.loads, stream), links, grammar)
        result[name] = dict(sample=len(candidates), previous_gaps=len(residual),
                            states=Counter(i['state'] for i in items),
                            evidence={key: sum(bool(i[key]) for i in items) for key in
                                      ('dictionary','compatible','expressions','examples','reviewed_uses','grammar')})
        local.extend(dict(group=name, **item) for item in items)
    with (after/'dictionary.jsonl').open(encoding='utf-8') as stream:
        pairs = list(paired_leads(local, current.values(), map(json.loads, stream), links))
    result['bilingual_drafts'] = Counter(r['state'] for r in pairs)
    if drafts:
        write_private(drafts, pairs)
    if queue:
        write_private(queue, local)
    if sense_queue:
        write_private(sense_queue, leads)
    return result


if __name__ == '__main__':
    p = ArgumentParser(description=__doc__)
    for field in ['before','after','pcic_a','pcic_b','elelex']:
        p.add_argument(field, type=Path)
    p.add_argument('--queue', type=Path)
    p.add_argument('--sense-queue', type=Path)
    p.add_argument('--drafts', type=Path)
    args = p.parse_args()
    print(json.dumps(inspect(args.before, args.after, args.pcic_a, args.pcic_b, args.elelex, args.queue, args.sense_queue, args.drafts), indent=2))
