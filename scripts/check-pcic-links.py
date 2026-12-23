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


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('inventory', type=Path)
    parser.add_argument('metadata', type=Path)
    args = parser.parse_args()
    check(args.inventory, args.metadata)
