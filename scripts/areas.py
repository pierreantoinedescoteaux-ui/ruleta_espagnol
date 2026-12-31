"""Read a product area, research assignment or tracked outcome without copying status."""
import argparse
from pathlib import Path
import re

import acceptance

ROOT = Path(__file__).resolve().parents[1]
GUIDES = ROOT / 'docs/areas'
CODES = 'ABCDEFGX'
GOALS = ('COMPOSE', 'REUSE', 'COURSE', 'TUTOR', 'CONNECT')
OPEN = {'Requested', 'Partial', 'Phone check', 'Verify', 'Open', 'In progress'}


def owners(text, expected):
    mapping = {}
    for number, line in enumerate(text.splitlines(), 1):
        fields = line.partition('#')[0].split()
        if not fields:
            continue
        if len(fields) != 2:
            raise ValueError(f'data/areas.txt line {number}: expected ID and areas')
        key, codes = fields
        if key in mapping or set(codes) - set(CODES) or len(set(codes)) != len(codes):
            raise ValueError(f'data/areas.txt line {number}: duplicate ID or invalid areas for {key}')
        mapping[key] = codes
    mismatch = mapping.keys() ^ set(expected)
    if mismatch:
        raise ValueError('Update data/areas.txt for ' + ', '.join(sorted(mismatch)))
    return mapping


def ui_rows(text):
    rows = {}
    for number, line in enumerate(text.splitlines(), 1):
        if not re.match(r'^\|\s*UX\d+', line):
            continue
        cells = [s.strip() for s in line.strip('|').split('|')]
        key = cells[0]
        if key in rows or len(cells) < 9:
            raise ValueError('Check UI-BOARD.md row ' + key)
        rows[key] = (cells[2], cells[3] + ' · ' + cells[4], number, line)
    return rows


def references(line):
    """Expand compact review references such as R260–262 and UX16–17."""
    for prefix, first, last in re.findall(r'\b(UX|[A-Z])(\d{2,})(?:[–-](\d+))?\b', line):
        for number in range(int(first), int(last or first) + 1):
            yield f'{prefix}{number:02}'


TAG = re.compile(r' <!-- areas ([A-GX]+) -->')
NOTES = ('LEARNER.md', 'ROADMAP.md', 'BACKLOG.md')


def passages():
    for filename in NOTES:
        for n, line in enumerate((ROOT/'docs'/filename).read_text().splitlines(), 1):
            match = TAG.search(line)
            if '<!-- areas' in line and (not match or len(TAG.findall(line)) != 1
                                        or len(set(match[1])) != len(match[1])):
                raise ValueError(f'Check areas in {filename}:{n}')
            yield filename, n, TAG.sub('', line), match[1] if match else ''


def notes(codes, mapping, key=None):
    for filename, n, line, tags in passages():
        refs = set(references(line))
        if key:
            include = key in refs
        else:
            linked = ''.join(mapping.get(ref, '') for ref in refs)
            include = bool(set(codes).intersection(tags + linked))
        if include:
            yield f'docs/{filename}:{n}', line


def handoffs(root):
    for name in GOALS:
        if name == 'CONNECT':
            continue
        report = root / 'research' / name / 'REPORT.md'
        available = report.is_file() and bool(report.read_text().strip())
        yield name, 'present, verify results' if available else 'missing locally, use a labeled fixture'


def assignments(text, mapping):
    goals = {}
    for line in text.splitlines():
        match = re.match(r'^\| ([A-Z]+) \|', line)
        if not match:
            continue
        fields = [cell.strip() for cell in line.strip('|').split('|')]
        if len(fields) != 5 or not all(fields):
            raise ValueError('Incomplete Goal routing: ' + line)
        name, codes, ids, independent, hold = fields
        refs = list(references(ids))
        if name in goals or set(codes) - set(CODES) or len(set(codes)) != len(codes):
            raise ValueError('Duplicate or invalid Goal assignment: ' + name)
        if not refs or set(refs) - mapping.keys():
            raise ValueError('Check reference outcomes for ' + name)
        goals[name] = codes, refs, independent, hold
    if set(goals) != set(GOALS):
        raise ValueError('Check the Goal table against scripts/areas.py')
    return goals


def check_guides():
    for code in CODES:
        guide = GUIDES / (code + '.md')
        content = guide.read_text()
        for heading in ('Principles', 'Evidence and gaps', 'Dependencies', 'Start here'):
            if f'## {heading}\n' not in content:
                raise ValueError(f'{guide.name} needs {heading}')
        for link in re.findall(r'\]\(([^)#]+)', content):
            if '://' not in link and not (guide.parent / link).is_file():
                raise ValueError(f'{guide.name} missing {link}')
    goals = (ROOT / 'docs/RESEARCH-GOALS.md').read_text()
    for name in GOALS:
        if f'## {name}\n' not in goals:
            raise ValueError('Missing research assignment ' + name)


def routes(target, mapping, goals):
    if target in mapping:
        return mapping[target]
    if target in goals:
        return goals[target][0]
    if target in CODES and len(target) == 1:
        return target
    raise ValueError(f'Unknown target {target}. Try A through G, X, a Goal, R260 or UX25.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('target', nargs='?', type=str.upper)
    parser.add_argument('--notes', action='store_true', help='Show full linked learner decisions, roadmap and backlog passages')
    parser.add_argument('--history', action='store_true', help='Include all outcomes and matching roadmap/backlog lines')
    parser.add_argument('--check', action='store_true', help='Check coverage and area references')
    args = parser.parse_args()
    checks = acceptance.requirements()[0]
    board = ui_rows((ROOT / 'docs/UI-BOARD.md').read_text())
    mapping = owners((ROOT / 'data/areas.txt').read_text(), [*checks, *board])
    check_guides()
    goals = assignments((ROOT/'docs/RESEARCH-GOALS.md').read_text(), mapping)
    if args.check:
        tagged = sum(bool(tags) for *_, tags in passages())
        print(f'{tagged} area annotations checked')
        print(f'Area routing current · {len(checks)} outcomes · {len(board)} UI rows · {len(GOALS)} Goals')
        return
    if not args.target:
        print((GUIDES / 'README.md').read_text())
        return
    codes = routes(args.target, mapping, goals)
    exact = args.target in mapping
    print('Lead', codes[0], '· also read', ' '.join(codes[1:]) or 'relevant dependencies below')
    for code in codes:
        guide = GUIDES / (code + '.md')
        content = guide.read_text()
        print(guide.relative_to(ROOT), '·', content.splitlines()[0].strip('# '))
        if not exact and (code == codes[0] or args.target == 'COMPOSE'):
            print(content.partition('\n')[2])
    focus = None
    if args.target in goals:
        _, focus, independent, hold = goals[args.target]
        print('Proceed ·', independent)
        print('Hold ·', hold)
        print('Scope and stop criteria · docs/RESEARCH-GOALS.md ·', args.target)
    if args.target == 'CONNECT':
        print('Local research reports. Also check supplied branches and patches.')
        for name, status in handoffs(ROOT):
            print(name, '·', status)
    if exact:
        if args.target in board:
            row = board[args.target][-1]
            print(row)
            for ref in references(row):
                if ref in checks:
                    print('Related requirement ·', ref, checks[ref].state, checks[ref].title)
        else:
            acceptance.brief(acceptance.catalog(), [args.target])
            for key, (state, title, _, row) in board.items():
                if args.target in references(row):
                    print('Related UI check ·', key, state, title)
    else:
        print('Ownership · first letter leads. Use an ID for details and checks.')
        for key, areas in mapping.items():
            if focus and not args.history:
                if key not in focus:
                    continue
            elif not set(codes).intersection(areas):
                continue
            if key in checks:
                state, title = checks[key].state, checks[key].title
            else:
                state, title = board[key][:2]
            if args.history or focus or state in OPEN:
                print(f'{key:<6} {areas:<7} {state:<14} {title}')
    if args.history or args.notes or exact:
        print('Related passages · verify current status before using a historical note')
        for where, text in notes(codes, mapping, args.target if exact else None):
            print(where, text if args.notes else text[:135])


if __name__ == '__main__':
    try:
        main()
    except ValueError as error:
        raise SystemExit(str(error))
