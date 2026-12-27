"""Compare two local catalogue exports to the same external samples.

Print aggregate evidence only. No learner data, downloaded source rows or
review queue is saved. See docs/CONVERSATION-BRIDGE.md for the five inputs.
"""
from argparse import ArgumentParser
from collections import Counter
from contextlib import redirect_stdout
from io import StringIO
import csv
import json
from pathlib import Path
from runpy import run_path

base = Path(__file__).resolve().parent
frequency = run_path(str(base / 'early-coverage.py'))
pcic = run_path(str(base / 'pcic-audit.py'))


def inventory(path, series):
    probe = pcic['Inventory'](series)
    probe.feed(path.read_text(encoding='utf-8-sig'))
    probe.close()
    if (probe.sections != set(range(1, 21)) or not probe.cells[series+'1']
            or probe.cells[series+'1'] != probe.cells[series+'2']):
        raise ValueError('Inspect source columns and subject boundaries first.')
    return probe


def compare(old, new, a, b, elelex):
    before, after = (frequency['read_cards'](path) for path in (old, new))
    if any(k not in after or any(v[x] != after[k][x] for x in ('es', 'fr', 'pos'))
           for k, v in before.items()):
        raise ValueError('Old ID, target, cue or class changed. Review migration first.')
    early = inventory(a, 'A')
    middle = inventory(b, 'B')
    with redirect_stdout(StringIO()):
        links = pcic['verify_uses'](early, a.read_bytes(), base.parent / 'data/practical-uses.json')
    for cards in (before, after):
        list(pcic['review_lines'](early, list(cards.values()), links))
    samples = {}
    for name, probe in [('A1', early), ('A2', early), ('B1', middle)]:
        samples[name] = set().union(*(words for (_, band), words in probe.words.items() if band == name))
        if not samples[name]:
            raise ValueError('Empty band '+name)
    with elelex.open(encoding='utf-8-sig') as f:
        rows = list(csv.DictReader(f, delimiter='\t'))
    samples['ELELex A1 + A2 ≥20'] = frequency['candidates'](rows, 20)
    if not samples['ELELex A1 + A2 ≥20']:
        raise ValueError('No frequency matches. Inspect the source format.')
    # The B1 cross-check is a shortlist, never a promotion to a learner level.
    common = {r['word'] for r in rows
              if sum(float(r['nb_doc@'+level]) for level in ('a1','a2','b1')) >= 20}
    samples['B1 with ≥20 A1–B1 document hits on one tag'] = samples['B1'] & common
    results = {}
    for name, labels in samples.items():
        prev, now = (frequency['coverage'](labels, cards.values()) for cards in (before, after))
        results[name] = dict(sample=len(labels), before=len(prev['standalone']),
                             now=len(now['standalone']), still_missing=len(labels-now['standalone']),
                             component_only=len(now['in_target_only']),
                             main_example_only=len(now['example_only']), absent=len(now['absent']))
    return dict(previous=len(before), current=len(after),
                linked_examples=dict(Counter(band for _, _, band, _ in early.complex)),
                comparison=results)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    for field in ['before', 'after', 'pcic_a', 'pcic_b', 'elelex']:
        parser.add_argument(field, type=Path)
    args = parser.parse_args()
    print(json.dumps(compare(args.before, args.after, args.pcic_a, args.pcic_b, args.elelex),
                     indent=2, ensure_ascii=False))
