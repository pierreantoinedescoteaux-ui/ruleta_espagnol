"""Run the same public lesson draws against an older trusted local Ruleta commit."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

root = Path(__file__).resolve().parents[1]


def compare(revision):
    rev = subprocess.check_output(
        ['git', 'rev-parse', '--verify', '--end-of-options', revision+'^{commit}'],
        cwd=root, text=True).strip()
    with tempfile.TemporaryDirectory(dir=root) as work:
        old = Path(work)
        archive = old / 'baseline.zip'
        subprocess.run(['git', 'archive', '--format=zip', '-o', archive, rev, 'js'],
                       check=True, cwd=root)
        with zipfile.ZipFile(archive) as tree:
            tree.extractall(old)
        (old/'scripts').mkdir()
        script = Path('scripts/learner-trials.mjs')
        shutil.copy(root/script, old/script)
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
    compare(parser.parse_args().revision)
