"""Recover the source topics of retained Spanish/French senses only."""
import argparse
import hashlib
import json
from collections import defaultdict
from pathlib import Path
import runpy

root = Path(__file__).resolve().parents[1]
candidates = runpy.run_path(root / 'scripts/import-dictionary.py')['candidates']


def recover(source):
    dictionary = (root / 'js/dictionary-data.js').read_text()
    rows = json.loads(dictionary.split('export const entries = ')[1].strip().removesuffix(';'))
    index = {tuple(row): i for i, row in enumerate(rows)}
    digest = hashlib.sha256()
    matches = defaultdict(set)
    with source.open('rb') as stream:
        for raw in stream:
            digest.update(raw)
            record = json.loads(raw)
            for sense in record.get('senses', []):
                for (es, code), fr, _ in candidates({**record, 'senses': [sense]}):
                    i = index.get((es, fr, code))
                    if i is not None:
                        matches[i].add(tuple(sorted(set(sense.get('topics', [])))))
    if '// Source SHA-256 ' + digest.hexdigest() not in dictionary or len(matches) != len(rows):
        raise ValueError('Source mismatch. Check scripts/import-dictionary.py first.')
    # Repeated source senses that collapse to one gloss must agree on tags.
    by_topic = defaultdict(list)
    conflicts = []
    for i in range(len(rows)):
        if len(matches[i]) > 1:
            conflicts.append(i)
        else:
            for topic in next(iter(matches[i])):
                by_topic[topic].append(i)
    return dict(license='CC-BY-SA-4.0', attribution='French Wiktionary via Kaikki · docs/DICTIONARY.md',
                source=digest.hexdigest(), dictionary=hashlib.sha256(dictionary.encode()).hexdigest(),
                conflicts=conflicts, topics=by_topic)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    target = root / 'scripts/metadata-source.json'
    text = json.dumps(recover(args.source), sort_keys=True, separators=(',', ':')) + '\n'
    if args.check:
        if text != target.read_text():
            raise SystemExit('Regenerate the dictionary metadata snapshot')
    else:
        target.write_text(text)
