"""Exercise the private reference check. Does not write or disclose source content."""
from argparse import ArgumentParser
from contextlib import redirect_stdout
from io import StringIO
import json
from pathlib import Path
from runpy import run_path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
audit = run_path(str(ROOT / 'scripts/pcic-audit.py'))


def check(source, metadata):
    html = source.read_bytes()
    scan = audit['Inventory']()
    scan.feed(html.decode('utf-8-sig'))
    scan.close()
    rows = json.loads((ROOT / 'data/practical-uses.json').read_text(encoding='utf-8'))
    cards = audit['load'](metadata / 'active.jsonl')

    def inspect(data=rows, content=html, active=cards):
        with TemporaryDirectory() as folder, redirect_stdout(StringIO()):
            path = Path(folder) / 'fixture.json'
            path.write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8')
            links = audit['verify_uses'](scan, content, path)
            return list(audit['review_lines'](scan, active, links))

    result = inspect()
    assert len(result) == len(rows) and result == inspect(rows[::-1])
    assert all(0 <= r['missing_with_uses'] <= r['missing_count'] for r in result)
    print('Example links, order independence and additional spelling evidence OK')
    first = rows[0]
    target = next(c for c in cards if c['es'] == first[3])
    for name, changes in [
        ('reference revision', dict(content=html + b' ')),
        ('duplicate reference', dict(data=rows + [first])),
        ('missing reference', dict(data=rows[:-1])),
        ('wrong area', dict(data=[[first[0], -1, *first[2:]], *rows[1:]])),
        ('empty French', dict(data=[[*first[:5], '  '], *rows[1:]])),
        ('inactive target', dict(active=[c for c in cards if c is not target])),
        ('ambiguous target', dict(active=[*cards, dict(target, fr='autre sens')]))
    ]:
        try:
            inspect(**changes)
        except ValueError:
            print('Rejected', name)
        else:
            raise AssertionError('Unexpected acceptance of ' + name)


def check_coverage():
    probe = run_path(str(ROOT / 'scripts/early-coverage.py'))
    candidates, coverage = probe['candidates'], probe['coverage']
    # Two tags for one spelling can refer to the same documents.
    rows = [{'word': w, 'nb_doc@a1': n, 'nb_doc@a2': 0} for w, n in
            [('paso', 11), ('paso', 12), ('sí', 20), ('sí', 22), ('si', 21), ('el_perro', 23)]]
    assert candidates(rows, 20) == {'sí', 'si'}
    cards = [dict(es='La cara', pos='Nom', example='Me lavo la cara.'),
             dict(es='el siguiente', pos='Adjectif', example='El siguiente es azul.'),
             dict(es='si\u0301', pos='Adverbe', example='Sí, claro.')]
    groups = coverage({'cara', 'siguiente', 'sí', 'si', 'azul'}, cards)
    assert groups == {'standalone': {'cara', 'sí'}, 'in_target_only': {'siguiente'},
                      'example_only': {'azul'}, 'absent': {'si'}}
    mixed = '<h2 id="p1"></h2><td headers="p11a1"><li>uno</li></td><td headers="p11b1"><li>dos</li></td>'
    for series, word in [('A', 'uno'), ('B', 'dos')]:
        reader = audit['Inventory'](series)
        reader.feed(mixed)
        reader.close()
        assert dict(reader.words) == {(1, series+'1'): {word}}
    card = dict(cards[0], id='one', fr='le visage', path=['Corps'], translation='Je me lave le visage.')
    with TemporaryDirectory() as folder:
        path = Path(folder)
        for sample in [[], [card, card], [dict(card, fr='')], [dict(card, path=[])]]:
            (path / 'active.jsonl').write_text(''.join(json.dumps(row) + '\n' for row in sample))
            try:
                probe['read_cards'](path)
            except ValueError:
                continue
            raise AssertionError('Accepted an empty, incomplete or duplicate sample')
    print('Frequency cutoff, accents, evidence strength, sample integrity and isolated A/B columns OK')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('inventory', type=Path)
    parser.add_argument('metadata', type=Path)
    args = parser.parse_args()
    check_coverage()
    check(args.inventory, args.metadata)
