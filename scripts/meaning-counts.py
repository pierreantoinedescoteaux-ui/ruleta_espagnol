"""Cross-check source meaning, card, reading and suggestion counts. Emits no private rows."""
import argparse
from collections import Counter
import json
from pathlib import Path
from enrich import elelex, LEVELS


def read(path):
    with path.open(encoding='utf-8') as lines:
        return [json.loads(line) for line in lines if line.strip()]


def sense(row):
    return row['es'], row['fr'], row['code']


def unique(items):
    rows = list(items)
    if len(set(rows)) != len(rows):
        raise ValueError('Duplicate key in source snapshot')
    return set(rows)


def probe(path, nouns):
    data = read(path)
    if unique(tuple(r['sense']) for r in data) != nouns:
        raise ValueError('Stale WordNet evidence. Rebuild for this dictionary.')
    return {tuple(r['sense']) for r in data if r['status'] == 'candidate'}


def snapshot(folder, match):
    rows, cards = read(folder / 'dictionary.jsonl'), read(folder / 'active.jsonl')
    all_rows = unique(map(sense, rows))
    ids = unique(r['id'] for r in cards)
    paths = {tuple(r['path']) for r in rows if r.get('path')}
    classified = {sense(r) for r in rows if r.get('path')}
    linked = {sense(r) for r in rows if r.get('card') in ids}
    if any(r.get('card') and r['card'] not in ids for r in rows):
        raise ValueError('Dictionary has a link outside this active snapshot')
    def band(row):
        return min((LEVELS.index(x['first_band']) for x in match(row)[0] if x['first_band']), default=None)
    levels = {sense(r): band(r) for r in rows}
    evidence = {s for s, b in levels.items() if b is not None}
    by_level = Counter(levels[s] for s in evidence)
    card_bands = Counter(band(r) for r in cards)
    stats = {
        'Dictionary meanings': len(all_rows), 'Spanish headwords': len({s[0] for s in all_rows}),
        'Category paths': len(paths), 'Categorized meanings': len(classified),
        'With reading clue': len(evidence), 'Distinct headwords with clue': len({s[0] for s in evidence}),
        'With clue and category': len(evidence & classified),
        'Only category': len(classified - evidence), 'Only reading clue': len(evidence - classified),
        'Neither': len(all_rows - evidence - classified),
        'Active cards': len(ids), 'Cards with clue': len(ids) - card_bands[None],
        'Dictionary rows linked to a card': len(linked),
        'Linked with clue and category': len(linked & evidence & classified)
    }
    for i, name in enumerate(LEVELS):
        stats[name+' first observed, meanings'] = by_level[i]
        stats[name+' first observed, cards'] = card_bands[i]
    return stats, all_rows, classified, evidence, linked


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ('before', 'after', 'wordnet', 'expanded', 'proposals', 'elelex'):
        parser.add_argument('--'+arg, required=True, type=Path)
    args = parser.parse_args()
    match = elelex(args.elelex, 3)
    before, old, paths, clues, linked = snapshot(args.before, match)
    after, new, current, current_clues, active = snapshot(args.after, match)
    if old != new or clues != current_clues:
        raise ValueError('Use snapshots of the same dictionary for this comparison')
    nouns = {s for s in old if s[-1] == 'n'}
    six, ten = (probe(path, nouns) for path in (args.wordnet, args.expanded))
    proposals = unique(tuple(r['sense']) for r in read(args.proposals))
    if not proposals <= ten - active - current:
        raise ValueError('Regenerate proposals using the expanded probe and the latest dictionary')
    print('| Inventory | Before | After |\n|---|---:|---:|')
    for name in before:
        print(f'| {name} | {before[name]:,} | {after[name]:,} |')
    print('\n| Probe | Suggestions | With clue | With clue and path before | With clue and path after | Card before | Card after |')
    print('|---|---:|---:|---:|---:|---:|---:|')
    for name, items in [('Six roots', six), ('Ten roots', ten), ('Review queue', proposals)]:
        print('|', name, '|', ' | '.join(str(len(x)) for x in (
            items, items & clues, items & clues & paths, items & clues & current,
            items & linked, items & active)), '|')
    print('New candidates', len(ten-six), 'superseded',len(six-ten))


if __name__ == '__main__':
    main()
