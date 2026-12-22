"""Audit Spanish learning candidates against one external source. See docs/DATA-ENRICHMENT.md."""
import argparse
from collections import Counter, defaultdict
import csv
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import subprocess
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
TAGS = {
    'Nom': ('NC',), 'Verbe': ('V',), 'Adjectif': ('A',), 'Pronom': ('P',),
    'Adverbe': ('R',), 'Préposition': ('SP',), 'Conjonction': ('CC', 'CS'),
}
CENTAL = {
    'source': 'CENTAL, UCLouvain, ELELex (FreeLing)',
    'url': 'https://cental.uclouvain.be/cefrlex/elelex/download/',
    'license': 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    'changes': 'Private review. Selected compatible rows and computed a document-count threshold.',
}
APERA = {
    'source': 'Apera (apera.me), Spanish word lists',
    'url': 'https://github.com/aperalanguages/word-lists/tree/main/spanish',
    'license': 'https://creativecommons.org/licenses/by-sa/4.0/',
    'credits': 'https://apera.me/sources',
    'speaking': 'FrequencyWords by Hermit Dave (CC BY-SA 3.0), OPUS OpenSubtitles (ODC-BY)',
    'changes': 'Private review. Matched written forms and lemmas, selected one ranked row per list.',
}


def catalog(pack):
    # These are only built-in entries. There is no access to device storage.
    js = """
        import { uniqueCards } from './js/catalog.js';
        import { metadata } from './js/taxonomy.js';
        import { keyFor } from './js/stars.js';
        const pack = process.argv[1];
        const items = pack ? (await import('./js/free-data.js')).packs.find(p => p.id === pack)?.items : uniqueCards;
        if (!items) throw new Error('Unknown pack');
        console.log(JSON.stringify(items.map(item => ({
          id: keyFor(item), es: item.es, fr: item.fr, pos: pack ? item.pos : metadata(item).pos
        }))));
    """
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js, '--', pack or ''], cwd=ROOT))


def dictionary_senses():
    # A reading signal is shared by spellings. Preserve the bilingual sense
    # and class for review, never use the source row number as a learner ID.
    js = """
        import { audit } from './scripts/metadata.mjs';
        console.log(JSON.stringify(audit().dictionary.map(({es,fr,pos,code,path})=>({
          id: JSON.stringify([es,fr,code]), es,fr,pos,classified:!!path
        }))));
    """
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js], cwd=ROOT))


def normalize(value):
    return ' '.join(unicodedata.normalize('NFC', value).casefold().replace('_', ' ').split()).strip('¿?¡!')


def label(card):
    word = normalize(card['es'])
    if card['pos'] == 'Nom':
        return re.sub(r'^(el|la|los|las|un|una|unos|unas) ', '', word)
    return word


def elelex(path, threshold):
    index = defaultdict(list)
    with path.open(encoding='utf-8-sig', newline='') as f:
        for row in csv.DictReader(f, delimiter='\t'):
            index[normalize(row['word'])].append(row)

    def match(card):
        word = label(card)
        rows = index.get(word, [])
        matches = []
        for row in rows:
            tag = row['tag']
            if not re.fullmatch('[A-Z]+[0-9]?', tag) or not tag.startswith(TAGS.get(card['pos'], ())):
                continue
            counts = [int(float(row['nb_doc@' + level.lower()])) for level in LEVELS]
            first = next((lvl for lvl, n in zip(LEVELS, counts) if n >= threshold), None)
            matches.append(dict(tag=tag, documents=dict(zip(LEVELS, counts)), first_band=first))
        # Keep evidence for individual words apart from intact phrases. A verb
        # or noun in a phrase does not establish the difficulty of the phrase.
        parts = {}
        if not matches and ' ' in word:
            for part in word.split():
                if len(part) < 4 or part not in index:
                    continue
                tags = {row['tag'] for row in index[part] if row['tag'].startswith(('NC', 'VM', 'AQ'))}
                if tags:
                    parts[part] = sorted(tags)
        return matches, bool(rows), parts

    return match


def apera(paths):
    index = defaultdict(dict)
    for path in paths:
        with path.open(encoding='utf-8-sig', newline='') as f:
            for row in csv.DictReader(f):
                if not row['rank'].isdigit():  # Final row contains attribution.
                    continue
                for field in ('word', 'lemma'):
                    key = normalize(row[field])
                    prev = index[key].get(path.name)
                    if prev and (prev['via'] == 'word' or field == 'lemma'):
                        continue
                    index[key][path.name] = dict(file=path.name, via=field, rank=int(row['rank']),
                                                 form=row['word'], lemma=row['lemma'], en=row['meaning'])

    def match(card):
        rows = list(index.get(label(card), {}).values())
        return rows, bool(rows), {}

    return match


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sources = parser.add_mutually_exclusive_group(required=True)
    sources.add_argument('--elelex', type=Path, help='Official ELELex.tsv, noncommercial review only')
    sources.add_argument('--apera', type=Path, help='Apera Spanish CSV directory')
    parser.add_argument('--min-docs', type=int, default=3, help='Minimum documents in one ELELex band')
    inputs = parser.add_mutually_exclusive_group()
    inputs.add_argument('--dictionary', action='store_true', help='Check each dictionary sense separately')
    inputs.add_argument('--pack', help='Use one practice pack by ID, for example run')
    inputs.add_argument('--cards', type=Path, help='Use a CSV with es,pos and optional id,fr instead of the catalog')
    parser.add_argument('--review', type=Path, help='Write new private JSONL outside the repo, otherwise counts only')
    opts = parser.parse_args()
    if opts.min_docs < 1:
        parser.error('--min-docs must be positive')
    if opts.review and ROOT in opts.review.resolve().parents:
        parser.error('Keep third-party matching reports outside the repository')
    if opts.dictionary:
        cards = dictionary_senses()
    elif opts.cards:
        with opts.cards.open(encoding='utf-8-sig', newline='') as f:
            cards = list(csv.DictReader(f))
        if not cards or any(not c.get('es') or not c.get('pos') for c in cards):
            parser.error('Supply nonempty es and pos columns')
    else:
        cards = catalog(opts.pack)

    if opts.elelex:
        sources = [opts.elelex]
        info = dict(CENTAL, min_docs=opts.min_docs)
        match = elelex(opts.elelex, opts.min_docs)
    else:
        sources = sorted(opts.apera.glob('apera-spanish-*.csv'))
        if not sources:
            parser.error('No Apera Spanish CSVs found')
        info = dict(APERA)
        match = apera(sources)
    info['input'] = 'dictionary' if opts.dictionary else opts.cards.name if opts.cards else opts.pack or 'catalog'
    info['sha256'] = {path.name: sha256(path.read_bytes()).hexdigest() for path in sources}

    results, totals = [], Counter()
    labels = Counter(label(card) for card in cards)
    usable_labels = set()
    for card in cards:
        word = label(card)
        rows, has_form, parts = match(card)
        status = 'candidate' if rows else 'check_pos' if has_form else 'unmatched'
        totals[status] += 1
        if parts:
            totals['component_lead_only'] += 1
        if opts.elelex and rows:
            bands = {r['first_band'] for r in rows if r['first_band']}
            totals['threshold_met' if bands else 'sparse'] += 1
            if opts.dictionary and bands:
                usable_labels.add(word)
                if card['classified']:
                    totals['classified_with_evidence'] += 1
                if labels[word] > 1:
                    totals['shared_label_with_evidence'] += 1
        if opts.apera and rows:
            totals['written_form' if any(r['via'] == 'word' for r in rows) else 'lemma_only'] += 1
        results.append(dict(card=card, key=word, multiple_cards=labels[word] > 1,
                            status=status, evidence=rows, components=parts))
    if opts.dictionary and opts.elelex:
        totals['labels_with_evidence'] = len(usable_labels)
    print(json.dumps(dict(cards=len(cards), labels=len(labels), **totals), ensure_ascii=False))
    if opts.review:
        with open(opts.review, 'x', encoding='utf-8', opener=lambda path, flags: os.open(path, flags, 0o600)) as out:
            for obj in [dict(provenance=info), *results]:
                print(json.dumps(obj, ensure_ascii=False), file=out)


if __name__ == '__main__':
    main()
