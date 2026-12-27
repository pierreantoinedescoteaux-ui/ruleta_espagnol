"""Rank local verb leads against missing frequent targets. Never publishes cards.

Only exported project IDs and local dictionary keys go into the optional
private queue. The script never automatically accepts a match or edits a unit.
"""
from argparse import ArgumentParser
from collections import defaultdict
import csv
import json
from pathlib import Path
import re
from runpy import run_path

coverage = run_path(str(Path(__file__).with_name('early-coverage.py')))


def locate(words, active, dictionary):
    by_verb = defaultdict(set)
    examples = defaultdict(list)
    for row in dictionary:
        if row['pos'] == 'Verbe' and row['es'] in words:
            by_verb[row['es']].add(row['fr'])
    for row in active:
        verb, sep, tail = row['es'].partition(' ')
        if sep and tail and verb in words:
            examples[verb].append(row)
    for verb in sorted(words):
        sources = sorted(by_verb[verb])
        promoted = []
        for phrase in examples[verb]:
            cue = phrase['fr'].casefold()
            # Require a complete French word and retain competing senses.
            for source in sources:
                alternatives = re.split(r'[,;/]', source.casefold())
                if any(w.strip() and cue.startswith(w.strip()+' ') for w in alternatives):
                    promoted.append((phrase['id'], [verb, source, 'v']))
        yield verb, dict(phrases=sorted(c['id'] for c in examples[verb]),
                         senses=[[verb, s, 'v'] for s in sources],
                         suggestions=sorted(promoted), review_required=True)


def inspect(old, source, new=None, output=None):
    before = coverage['read_cards'](old)
    with source.open(encoding='utf-8-sig') as f:
        rows = list(csv.DictReader(f, delimiter='\t'))
    early = coverage['candidates'](rows, 20)
    if not early:
        raise ValueError('No usable inventory. Inspect the document columns.')
    missing = early - coverage['coverage'](early, before.values())['standalone']
    verbs = missing & coverage['candidates']((r for r in rows if r['tag'] == 'VM'), 20)
    with (old / 'dictionary.jsonl').open(encoding='utf-8') as data:
        leads = dict(locate(verbs, before.values(), map(json.loads, data)))
    matched = {v for v, item in leads.items() if item['suggestions']}
    result = dict(early_gaps=len(missing), verb_gaps=len(verbs),
                  with_dictionary=sum(bool(x['senses']) for x in leads.values()),
                  with_expression=sum(bool(x['phrases']) for x in leads.values()),
                  with_prefix=len(matched))
    if new:
        after = coverage['read_cards'](new)
        if any(k not in after or any(row[x] != after[k][x] for x in ('es', 'fr', 'pos'))
               for k, row in before.items()):
            raise ValueError('Review changed target IDs before comparing production.')
        added = {row['es']: row for row in after.values() if row['pos'] == 'Verbe' and row['es'] in verbs}
        # A match can reduce a lookup. It still needs verification and examples.
        aligned = {v for v in matched & added.keys()
                   if any(key[1].casefold() == (added[v].get('sourceGloss') or added[v]['fr']).casefold()
                          for _, key in leads[v]['suggestions'])}
        result.update(verb_targets_added=len(added), suggested_sense_matches=len(aligned),
                      added_without_prefix=len(added.keys() - matched))
    if output:
        if output.resolve().is_relative_to(Path(__file__).resolve().parents[1]):
            raise ValueError('Keep the editorial queue outside the repository.')
        with output.open('x', encoding='utf-8') as f:
            for entry in leads.values():
                if entry['phrases'] or entry['senses']:
                    print(json.dumps(entry, ensure_ascii=False), file=f)
    return result


if __name__ == '__main__':
    p = ArgumentParser(description=__doc__)
    p.add_argument('before', type=Path)
    p.add_argument('source', type=Path)
    p.add_argument('--after', type=Path)
    p.add_argument('--queue', type=Path)
    opts = p.parse_args()
    print(json.dumps(inspect(opts.before, opts.source, opts.after, opts.queue), indent=2))
