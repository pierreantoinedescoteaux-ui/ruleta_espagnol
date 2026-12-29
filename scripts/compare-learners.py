"""Run the same public lesson draws against an older trusted local Ruleta commit."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

root = Path(__file__).resolve().parents[1]


def repair_trials(old, rev):
    # Freeze membership as well as order. A new RNG seed alone does not
    # change the path. Use the same public deck on either side of a change.
    trials = Path('scripts/learner-trials.mjs')
    verbs = Path('scripts/trial-learning.mjs')
    recovery = Path('scripts/repair-trials.mjs')
    for script in (verbs, recovery):
        shutil.copy(root/script, old/script)
    keys = old/'verbs.json'
    subprocess.run(['node', verbs, '--save-deck', keys], cwd=old,
                   stdout=subprocess.DEVNULL, check=True)
    for folder in (old, root):
        report = subprocess.check_output(['node', verbs, '--deck', keys], cwd=folder, text=True)
        print(json.dumps(dict(baseline=rev, candidate=folder == root, verbs=report)), flush=True)
    for offset in (0, 256, 512, 768):
        deck = old/f'keys-{offset}.json'
        seed = '937' if offset == 768 else '47'
        cmd = ['node', trials, '--seed', seed]
        before = json.loads(subprocess.check_output(
            cmd+['--offset', str(offset), '--save-deck', deck], cwd=old))
        if offset == 768:
            cards = json.loads(deck.read_text())[::-1]
            hard = [2, 6, 8, 10]
            deck.write_text(json.dumps([cards[i] for i in hard] +
                                       [c for i, c in enumerate(cards) if i not in hard]))
            before = json.loads(subprocess.check_output(cmd+['--deck', deck], cwd=old))
        after = json.loads(subprocess.check_output(cmd+['--deck', deck], cwd=root))
        results = dict(baseline=rev, offset=offset, seed=int(seed), before=before, after=after)
        for goal in ('2', '3'):
            cmd = ['node', recovery, deck, seed, 'balanced', goal]
            results['recall'+goal] = {
                label: json.loads(subprocess.check_output(cmd, cwd=folder))
                for label, folder in [('before', old), ('after', root)]}
        print(json.dumps(results), flush=True)


def compare(revision, repair=False):
    rev = subprocess.check_output(
        ['git', 'rev-parse', '--verify', '--end-of-options', revision+'^{commit}'],
        cwd=root, text=True).strip()
    with tempfile.TemporaryDirectory() as work:
        old = Path(work)
        archive = old / 'baseline.zip'
        subprocess.run(['git', 'archive', '--format=zip', '-o', archive, rev, 'js'],
                       check=True, cwd=root)
        with zipfile.ZipFile(archive) as tree:
            tree.extractall(old)
        (old/'scripts').mkdir()
        script = Path('scripts/learner-trials.mjs')
        shutil.copy(root/script, old/script)
        if repair:
            return repair_trials(old, rev)
        deck = old/'keys.json'
        for offset, seed in [('0', '47'), ('512', '921')]:
            cmd = ['node', script, '--seed', seed]
            before = json.loads(subprocess.check_output(
                cmd+['--offset', offset, '--save-deck', deck], cwd=old))
            after = json.loads(subprocess.check_output(cmd+['--deck', deck], cwd=root))
            print(json.dumps(dict(baseline=rev, offset=int(offset), seed=int(seed),
                                  before=before, after=after)), flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('revision', nargs='?', default='45103f9')
    parser.add_argument('--repair', action='store_true',
                        help='add the frozen verb and recovery profiles (use revision 1b00724)')
    args = parser.parse_args()
    compare(args.revision, args.repair)
