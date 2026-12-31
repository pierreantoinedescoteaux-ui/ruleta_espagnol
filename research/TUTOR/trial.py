"""Aggregate two already frozen predictions without publishing the challenge pack."""
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import sys


def lines(path):
    return [json.loads(line) for line in path.read_text().splitlines() if line.strip()]


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def counts(expected, actual):
    pairs = list(zip(expected, actual, strict=True))
    return dict(matched=sum(a == b for a, b in pairs),
                incorrectCredit=sum(a != b and b == 'independent' for a, b in pairs),
                falsePenalty=sum(a != b and b == 'miss' for a, b in pairs),
                missed=sum(a != b and b == 'probe' for a, b in pairs),
                decisions=dict(Counter(actual)))


def summarize(path, truth):
    predictions = json.loads(path.read_text())
    rows = predictions['pairs']
    kept = [r for r in rows if not r.get('skip')]
    numbers = []
    lexical = Counter()
    probes = Counter()
    for r, ref in zip(predictions['predictions'], truth, strict=True):
        if r['answer'] != ref['answer']:
            raise ValueError('Response and sealed label do not correspond')
        pending = dict(r['pending'])
        numbers.append('independent' if 'number' in r['credit'] else
                       'miss' if 'number' in r['penalty'] else
                       'bypassed' if pending.get('number') == 'bypassed' else 'probe')
        key = r.get('next', '')
        aligned = (key.startswith('[') and json.loads(key)[0] == ref['es']
                   and ref['word'] == 'independent')
        if aligned:
            probes['sameTerm'] += 1
        if r.get('check'):
            probes['newRelevant' if aligned else 'newTangential'] += 1
        words = [json.loads(k)[0] for k in r['credit'] if k.startswith('[')]
        if words:
            correct = ref['word'] == 'independent' and words == [ref['es']]
            lexical['correct' if correct else 'incorrect'] += 1
        else:
            lexical['withheld' if ref['word'] == 'independent' else 'neutral'] += 1
    return dict(sha256=digest(path), cards=len(rows), topics=len({r['topic'] for r in rows}),
                recall=sum(bool(r.get('recall')) for r in rows), paired=len(kept),
                outsideOverlap=sum(not r['overlap'] for r in kept),
                exclusions=dict(Counter(r['skip'] for r in rows if r.get('skip'))),
                agreement=counts([r['number'] for r in truth], numbers), lexical=dict(lexical), immediateChecks=dict(probes))


if __name__ == '__main__':
    reference, first, retest, *parser = map(Path, sys.argv[1:])
    truth = lines(reference)
    result = dict(reference=digest(reference), replies=len(truth),
                  first=summarize(first, truth), retest=summarize(retest, truth))
    if parser:
        other = lines(parser[0])
        if [r['answer'] for r in truth] != [r['answer'] for r in other]:
            raise ValueError('Parser input mismatch')
        result['parser'] = counts([r['number'] for r in truth], [r['number'] for r in other])
    print(json.dumps(result))
