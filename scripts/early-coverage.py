"""Local word-frequency cross-check. Report aggregate evidence, never source rows.

Usage: python3 -B scripts/early-coverage.py ELELex.tsv metadata-dir [--before old-dir]
Run scripts/metadata.mjs --out outside the repository to get the directories.
"""
from argparse import ArgumentParser
import csv
import json
from pathlib import Path
import re
from runpy import run_path

from enrich import label, normalize

WORD = re.compile(r'[a-záéíóúüñ]+')


def candidates(rows, minimum):
    # Apply the cutoff to each (word, tag) row first. Adding different
    # parts of speech would double-count some of the same documents.
    return {r['word'] for r in rows if WORD.fullmatch(r['word'])
            and float(r['nb_doc@a1']) + float(r['nb_doc@a2']) >= minimum}


def coverage(words, cards):
    independent, targets, shown = set(), set(), set()
    for card in cards:
        term = normalize(card['es'])
        independent.add(label(card))
        targets.update(WORD.findall(term))
        shown.update(WORD.findall(normalize(card['example'])))
    # One spelling contributes once to its strongest available evidence.
    return {
        'standalone': words & independent,
        'in_target_only': words & (targets - independent),
        'example_only': words & (shown - targets),
        'absent': words - targets - shown,
    }


def read_cards(path):
    cards = {}
    with (path / 'active.jsonl').open(encoding='utf-8') as source:
        for line in source:
            c = json.loads(line)
            if c['id'] in cards or not all(c.get(k) for k in
                    ('id', 'es', 'fr', 'pos', 'path', 'example', 'translation')):
                raise ValueError('Duplicate ID or missing metadata for ' + str(c.get('es')))
            cards[c['id']] = c
    if not cards:
        raise ValueError('No active meanings')
    return cards


def next_inventory(path, cards):
    # Keep the B columns out of every A-level count and reference join.
    reader = run_path(str(Path(__file__).with_name('pcic-audit.py')))['Inventory']('B')
    reader.feed(path.read_text(encoding='utf-8-sig'))
    reader.close()
    if (reader.sections != set(range(1, 21)) or not reader.cells['B1'] or
            reader.cells['B1'] != reader.cells['B2']):
        raise ValueError('Inspect the paired B1 and B2 inventory columns first.')
    words = set().union(*(w for (_, band), w in reader.words.items() if band == 'B1'))
    if not words:
        raise ValueError('No B1 spellings. Check the reference format.')
    groups = coverage(words, cards)
    print(json.dumps(dict(probe='B1', spellings=len(words),
                          complex_entries=sum(band == 'B1' for _, _, band, _ in reader.complex),
                          **{k: len(v) for k, v in groups.items()})))


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('metadata', type=Path)
    parser.add_argument('--before', type=Path)
    parser.add_argument('--next-inventory', type=Path, help='Optional read-only probe of PCIC B1 columns')
    parser.add_argument('--minimum', type=int, default=20)
    parser.add_argument('--local-queue', type=Path, help='Optional private spelling list outside this repository')
    args = parser.parse_args()
    if args.minimum < 1:
        parser.error('Use a positive minimum')
    with args.source.open(encoding='utf-8-sig') as source:
        words = candidates(csv.DictReader(source, delimiter='\t'), args.minimum)
    if not words:
        parser.error('No candidates. Inspect the source or cutoff.')
    previous = {}
    for path in filter(None, (args.before, args.metadata)):
        cards = read_cards(path)
        changed = [k for k, old in previous.items() if k not in cards or
                   any(cards[k][field] != old[field] for field in ('es', 'fr', 'pos'))]
        if changed:
            raise ValueError(f'{len(changed)} missing or changed meanings. Review migration first.')
        groups = coverage(words, cards.values())
        print(json.dumps(dict(cards=len(cards), distinct_pairs=len({(c['es'], c['fr']) for c in cards.values()}),
                              spellings=len(words),
                              **{key: len(group) for key, group in groups.items()})))
        previous = cards
    if args.next_inventory:
        next_inventory(args.next_inventory, previous.values())
    if args.local_queue:
        folder = Path(__file__).resolve().parents[1]
        if args.local_queue.resolve().is_relative_to(folder):
            parser.error('Keep the private queue outside the repository.')
        with args.local_queue.open('x', encoding='utf-8') as out:
            for key in ('absent', 'example_only', 'in_target_only'):
                for word in sorted(groups[key]):
                    print(key, word, sep='\t', file=out)


if __name__ == '__main__':
    main()
