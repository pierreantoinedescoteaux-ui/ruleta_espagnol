"""Generate an offline Spanish–French candidate dictionary. See docs/DICTIONARY.md."""
import argparse
from collections import defaultdict
from hashlib import sha256
import json
from pathlib import Path
import re
import unicodedata

DEST = Path(__file__).resolve().parents[1] / 'js' / 'dictionary-data.js'
GENDERS = DEST.with_name('dictionary-gender.js')
# Use stable one-letter identifiers to keep the offline payload small.
POS = dict(noun='n', verb='v', adj='a', adv='d', pron='p', prep='r', conj='c', intj='x', phrase='x')
SKIP = set('form-of alt-of alternative abbreviation obsolete archaic dated no-gloss misspelling '
           'vulgar offensive rare pejorative toponymic poetic derogatory dialectal'.split())
OTHER_REGIONS = set('Mexique Argentine Chili Venezuela Bolivie Pérou Cuba Uruguay Espagne Honduras '
                    'Équateur Salvador Nicaragua Guatemala Canaries'.split()) | {
    'Porto Rico', 'Costa Rica', 'République dominicaine', 'Amérique centrale'}
WORDS = re.compile(r'[a-záéíóúñü]+(?:[ -][a-záéíóúñü]+){0,6}')
JUNK = re.compile(r'\b(?:forme de|forme alternative|variante de|variante orthographique|'
                  r'participe passé|pluriel de|féminin de|forme pronominale de|personne du (?:singulier|pluriel)|'
                  r'féminin singulier|masculin singulier|infinitif .* combiné|nom de la lettre|'
                  r'variante régionale|voir aussi|graphie de|sigle de|synonyme de|vosotros|vosotras)\b', re.I)
TEXT = re.compile(r"[A-Za-zÀ-ÖØ-öø-ÿŒœ][A-Za-zÀ-ÖØ-öø-ÿŒœ ,’'!?()/–-]{0,71}")

def candidates(record):
    es = unicodedata.normalize('NFC', record['word'])
    pos = POS.get(record.get('pos'))
    if not pos or record.get('lang_code') != 'es' or not WORDS.fullmatch(es) or len(es) > 46:
        return
    if es in ('vosotros', 'vosotras', 'vuestro', 'vuestra', 'os') or JUNK.search(es):
        return
    if ' ' in es:
        pos = 'x'
    elif pos == 'v' and not re.search(r'[aáeéií]r(se)?$', es):
        return
    for sense in record.get('senses', []):
        tags = set(sense.get('tags', [])) | set(record.get('tags', []))
        if tags & SKIP or sense.get('form_of') or sense.get('alt_of'):
            continue
        local = set(sense.get('raw_tags', []))
        colombia = 'Colombie' in local
        if not colombia and local & OTHER_REGIONS:
            continue
        for gloss in sense.get('glosses', []):
            fr = ' '.join(gloss.split()).removesuffix('.').replace("'", '’')
            fr = re.sub(r'^(?:\(intransitif\) |\(transitif\) )+', '', fr)
            fr = re.split(r'\. (?:Note d’usage|Ellipse de|Par exemple)', fr)[0]
            # Compact the leading translation when followed by a long definition.
            fr = re.sub(r', (?:boisson obtenue|utilisé pour une caractéristique|graine du caféier).*$', '', fr)
            fr = fr.replace(' (dans le sens de ressentir, éprouver physiquement ou psychologiquement)', ', ressentir')
            if not TEXT.fullmatch(fr) or JUNK.search(fr) or fr.count('(') != fr.count(')'):
                continue
            if (es, fr) == ('nailon', 'Eau'):  # Unreliable outlier in the archived snapshot.
                continue
            if colombia:
                fr += ' (Colombie)'
            genders = tags & {'masculine', 'feminine'}
            gender = next(iter(genders))[0] if pos == 'n' and len(genders) == 1 else '-'
            yield (es, pos), fr, gender

def generate(source):
    digest = sha256()
    groups = defaultdict(dict)
    with source.open('rb') as f:
        for line in f:
            digest.update(line)
            for key, gloss, gender in candidates(json.loads(line)):
                groups[key].setdefault(gloss, set()).add(gender)
    entries = []
    genders = []
    for (es, pos), glosses in sorted(groups.items()):
        # Preserve source order within a tier. Prefer a local sense and compact answers.
        ranked = sorted(glosses, key=lambda fr: (not fr.endswith('(Colombie)'), len(fr) > 42))
        for fr in ranked[:3]:
            entries.append(json.dumps([es, fr, pos], ensure_ascii=False, separators=(',', ':')))
            # Link to the exact sense. A single spelling can have both genders (capital).
            tags = glosses[fr]
            # Exact noun correction. Keep homonyms independent of this sense.
            if (es, fr, pos) == ('mandarina', 'Mandarine', 'n'):
                tags = {'feminine'}
            genders.append(next(iter(tags)) if len(tags) == 1 else '-')
    print(len(entries), 'senses,', len({es for es, _ in groups}), 'headwords')
    print(len(genders) - genders.count('-'), 'noun senses with one explicit gender')
    header = ('// SPDX-License-Identifier: CC-BY-SA-4.0\n'
            '// Adapted from French Wiktionary contributors via Kaikki. See docs/DICTIONARY.md.\n'
            '// Source SHA-256 ' + digest.hexdigest() + '\n')
    return {
        DEST: header + 'export const entries = [\n' + ',\n'.join(entries) + '\n];\n',
        GENDERS: header + "export const genders = '" + ''.join(genders) + "';\n",
    }

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='Spanish JSONL from French Wiktionary via Kaikki')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    for dest, data in generate(args.source).items():
        if args.check:
            if dest.read_text(encoding='utf-8') != data:
                raise SystemExit(f'{dest.name} does not match source and filters')
        else:
            dest.write_text(data, encoding='utf-8')
