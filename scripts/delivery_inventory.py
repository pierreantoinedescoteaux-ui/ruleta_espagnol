"""Read a release snapshot. No fetch, branch changes, tests or release writes.

Use a fresh local clone with remote tracking refs. Pipe stdout to a private file.
A tip outside main could be superseded, cherry-picked or research only.
"""
from collections import Counter
import re
import subprocess
import sys


def git(*args):
    return subprocess.check_output(['git', *args], text=True).strip()


def inventory(ref='origin/main'):
    sha = git('rev-parse', '--verify', ref + '^{commit}')
    status = git('show', sha + ':docs/TEST-STATUS.md')
    board = git('show', sha + ':docs/UI-BOARD.md')
    features = [line.split('|')[1:4] for line in status.splitlines() if line.startswith('| [')]
    rows = [line.split('|')[1:5] for line in board.splitlines() if re.match(r'^\| UX\d+', line)]
    if not features or not rows:
        raise ValueError('Missing feature or audit rows. Check the document format.')
    print('# Ruleta delivery inventory\n')
    print('Reference', sha, '· document labels only. Check the live files and the actual journey separately.\n')
    for label, source, column in [('Features',features,1), ('UI',rows,2)]:
        counts = Counter(parts[column].strip() for parts in source)
        print('**' + label + '**', len(source), '·', ' · '.join(f'{k} {counts[k]}' for k in sorted(counts)), '\n')
    print('## UI checks still marked Verify\n')
    for key, _, state, title in rows:
        if state.strip() == 'Verify':
            print('-', key.strip(), title.strip())
    print('\n## Delivery labels to reconcile\n')
    for name, state, checks in features:
        if state.strip() in ('Live', 'Documented'):
            continue
        text = re.sub(r'\[([^]]+)\]\([^)]+\)', r'\1', name + '· ' + state + '· ' + checks)
        print('-', text.strip())
    heads = git('ls-remote', '--heads', 'origin').splitlines()
    outside, missing = [], []
    for line in heads:
        tip, branch = line.split()
        branch = branch.removeprefix('refs/heads/')
        if branch == 'main' and tip != sha:
            print('\n**Caution. Remote main differs from the selected reference.**')
        code = subprocess.run(['git', 'merge-base', '--is-ancestor', tip, sha],
                              stderr=subprocess.DEVNULL).returncode
        if code == 1:
            outside.append((branch, tip[:10]))
        elif code:
            missing.append((branch, tip[:10]))
    print('\n## GitHub branch ancestry\n')
    print(len(heads),'heads ·',len(outside),'outside reference ·',len(missing),'unverified. Ancestry alone cannot prove delivery.\n')
    for branch, tip in outside:
        print('-',branch,tip)
    for branch, tip in missing:
        print('- Missing local object or incomplete history',branch,tip)
    if missing:
        raise SystemExit('Refresh the local refs and repeat before drawing conclusions.')


if __name__ == '__main__':
    inventory(*sys.argv[1:])
