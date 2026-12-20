"""Compile the reviewed café CSV. Run with --check to detect a stale offline pack."""
import argparse
import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REQUIRED = ('id', 'es', 'fr', 'example', 'translation', 'tip')
OPTIONAL = ('en', 'englishExample')


def read_items(stream):
    items = []
    seen = {key: set() for key in ('id', 'es', 'fr', 'en')}
    for line, row in enumerate(csv.DictReader(stream), 2):
        if None in row or set(row).difference(REQUIRED + OPTIONAL):
            raise ValueError(f'Unexpected columns at line {line}')
        item = {key: value.strip() for key, value in row.items() if value and value.strip()}
        if not all(key in item for key in REQUIRED) or not re.fullmatch(r'cafe\.[a-z0-9-]+', item['id']):
            raise ValueError(f'Invalid entry at line {line}')
        if any('<' in value or '>' in value or '&' in value for value in item.values()):
            raise ValueError(f'Plain text required at line {line}')
        for key, labels in seen.items():
            if key in item:
                label = item[key].casefold()
                if label in labels:
                    raise ValueError(f'Duplicate {key} at line {line}')
                labels.add(label)
        items.append(item)
    if [item['id'] for item in items[:5]] != ['cafe.' + w for w in ('tinto', 'leche', 'cuenta', 'con', 'sin')]:
        raise ValueError('Keep the five starter items in lesson order')
    return items


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    with (ROOT / 'data/cafe.csv').open(encoding='utf-8', newline='') as source:
        cafe = dict(title='Au café à Cartagena',
                    intro='Commande une boisson, précise tes goûts et demande l’addition.',
                    items=read_items(source))
    output = ROOT / 'js/cafe-data.js'
    pack = '// Generated from data/cafe.csv by scripts/import-cafe.py\nexport const cafe = '
    pack += json.dumps(cafe, ensure_ascii=False, indent=2) + ';\n'
    if args.check:
        if output.read_text(encoding='utf-8') != pack:
            raise SystemExit('Refresh the café pack with python3 scripts/import-cafe.py')
    else:
        output.write_text(pack, encoding='utf-8')
