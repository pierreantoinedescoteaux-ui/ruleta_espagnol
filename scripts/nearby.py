"""Rank bilingual public course cards offline for editorial review.

Run with a local multilingual E5 model and an output folder outside Git.
Scores order proposals only. Inspect both examples and the existing options
before editing nearby-data.js by hand. Never use this report to grade answers.
"""
import argparse
import csv
import json
from pathlib import Path
import subprocess

import numpy as np

from discovery_vectors import ROOT, embeddings, external


def catalog():
    code = """
    import {metadata} from './js/taxonomy.js';
    import {uniqueCards} from './js/catalog.js';
    import {senseFor} from './js/connections.js';
    import {wordLinks} from './js/word-links.js';
    import {nearbyPairs} from './js/nearby-data.js';
    import {load} from './js/store.js';
    const st=load(); // fresh Node state, no browser or learner input
    const index=new Map(uniqueCards.map((card,i)=>[card,i]));
    const course=uniqueCards.map(c=>{
      const links=wordLinks(c,st);
      return {
        es:c.es,fr:c.fr,...metadata(c),paths:senseFor(c)?.paths,
        example:c.example,translation:c.translation,
        skip:!!(c.contextOnly || c.target || !senseFor(c)),
        exclude:[...links?.aliases||[],...links?.synonyms.map(x=>x.es)||[],...links?.pairs.map(x=>x.es)||[]],
        // With empty progress the original theme order is catalogue order.
        theme:links?.related.map(x=>index.get(x)).sort((a,b)=>a-b)||[],
        shown:links?.suggestions.slice(0,3).map(x=>index.get(x))||[]
      };
    });
    console.log(JSON.stringify([course,nearbyPairs]));
    """
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', code], cwd=ROOT))


def rank(rows, vectors):
    pos = np.array([r['pos'] for r in rows])
    for i, row in enumerate(rows):
        scores = vectors @ vectors[i]
        order = np.argsort(-scores, kind='stable')

        def hits(indices):
            result = []
            for j in indices:
                if rows[j]['es'] != row['es'] and scores[j] > 0:
                    result.append([int(j), round(float(scores[j]), 5)])
                    if len(result) == 8:
                        break
            return result

        same = pos[order] == row['pos']
        yield dict(row, hits=hits(order[same]), cross=hits(order[~same]))


def proposals(rows):
    for i, row in enumerate(rows):
        if row['skip']:
            continue
        for field in ('hits', 'cross'):
            for n, (j, score) in enumerate(row[field], 1):
                other = rows[j]
                if other['skip'] or row['fr'] == other['fr'] or other['es'] in row['exclude'] or row['es'] in other['exclude']:
                    continue
                reverse = next((k for k, (index, _) in enumerate(other[field], 1) if index == i), None)
                # A short review queue. Sparsely linked cards warrant a second look
                # even when the neighbour does not return the match.
                if not row['theme'] and n <= 3:
                    reason = 'empty theme'
                elif i < j and reverse == n == 1 and (field == 'hits' or score >= .944):
                    reason = 'mutual first'
                elif i < j and field == 'hits' and reverse and max(n, reverse) <= 3 and score >= .96:
                    reason = 'mutual top three'
                else:
                    continue
                yield [reason, score, n, reverse, j in row['theme'], j in row['shown'],
                       *[r.get(k) for r in (row, other) for k in ('es', 'fr', 'pos', 'category', 'example', 'translation')]]


def audit(rows, pairs):
    """Compare the reviewed data with the same cards and current answer rules."""
    index = {(r['es'], r['fr']): i for i, r in enumerate(rows)}
    links = [(index[tuple(a)], index[tuple(b)]) for a, b in pairs]
    first = {(i, j) for i, row in enumerate(rows) for j in row['shown']}
    reviewed = set(links) | {(j, i) for i, j in links}
    ranked = {(i, j) for i, row in enumerate(rows) for j, _ in row['hits'] + row['cross']}
    return {
        'eligible_cards': sum(not r['skip'] for r in rows),
        'cards_with_theme_neighbors': sum(bool(r['theme']) for r in rows),
        'cards_with_suggestions': sum(bool(r['shown']) for r in rows),
        'cards_gaining_a_first_page_option': sum(bool(set(r['shown']) - set(r['theme'][:3])) for r in rows),
        'reviewed_pairs': len(links),
        'pairs_in_either_top_eight': sum((i, j) in ranked or (j, i) in ranked for i, j in links),
        'pairs_crossing_paths': sum(rows[i]['paths'][0] != rows[j]['paths'][0] for i, j in links),
        'pairs_crossing_word_classes': sum(rows[i]['pos'] != rows[j]['pos'] for i, j in links),
        'reviewed_directions_on_first_page': len(reviewed & first),
        'new_directions': sum(j not in rows[i]['theme'] for i, j in reviewed & first),
        'promoted_directions': sum(j in rows[i]['theme'][3:] for i, j in reviewed & first),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    folder = external(args.output)
    course, pairs = catalog()
    rows = list(rank(course, embeddings(course, args.model, folder)))
    print(json.dumps(audit(rows, pairs), indent=2))
    (folder / 'ranked.json').write_text(json.dumps(rows, ensure_ascii=False), encoding='utf-8')
    with (folder / 'neighbors.tsv').open('w', encoding='utf-8', newline='') as f:
        writer = csv.writer(f, delimiter='\t')
        writer.writerow(['review', 'score', 'rank', 'reverse', 'in_theme', 'in_first_three',
                         *[side+'_'+k for side in ('a', 'b') for k in ('es', 'fr', 'pos', 'category', 'example', 'translation')]])
        writer.writerows(proposals(rows))


if __name__ == '__main__':
    main()
