"""Refresh the release's browser integrity metadata without a build system."""
from base64 import b64encode
from hashlib import sha256
from pathlib import Path
import json
import re
import sys
import subprocess


def refresh(root, check=False):
    worker = root/'sw.js'
    source = worker.read_text()
    paths = re.findall("'([^']+)'", source.split('const FILES = [')[1].split('];')[0])
    hashes = {}
    for path in paths:
        data = (root/('index.html' if path == './' else path)).read_bytes()
        hashes[path] = 'sha256-' + b64encode(sha256(data).digest()).decode()
    updated, count = re.subn(r'^const integrity = .*?;$', 'const integrity = '+json.dumps(hashes,indent=2)+';',
                             source, flags=re.M | re.S)
    if count != 1:
        raise SystemExit('Missing offline integrity table')
    if source != updated:
        if check:
            raise SystemExit('Stale release hashes. Run python3 scripts/offline_integrity.py')
        worker.write_text(updated)


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    # Direct edits outside the batch importer also need a complete review
    # before the release cache can be issued. Preview copies use refresh().
    if '--check' not in sys.argv:
        subprocess.run(['node','scripts/word-senses.mjs','--check'],cwd=root,check=True)
    refresh(root, '--check' in sys.argv)
