"""Export reference and corrupted inputs to the same generic edge consumer.
Run only on reviewed 5d734eb inputs. No guesses for unlabelled keys."""
import json
import hashlib
from pathlib import Path
import sys
import runpy

root=Path(sys.argv[1])/'research/REUSE'
frames=runpy.run_path(str(root/'frames.py'))
digest=lambda es,fr: hashlib.sha256((es+'\t'+fr).encode()).hexdigest()[:16]
data=json.load(open(sys.argv[2]))['discovered']
labels={}
for p in (root/'audit').glob('gold*.tsv'):
    for line in p.read_text().splitlines():
        *key,roles=line.split('\t')
        labels[digest(*key) if len(key)==2 else key[0]]=sorted(set(roles.split())-{'-'})
for c in map(json.loads,open(sys.argv[3])):
    h=digest(c['es'],c['fr'])
    roles=labels.get(h)
    reference=frames['bind'](dict(roles={r:True for r in roles or []},kind=None))
    wrong=frames['bind'](dict(roles={'talk' if 'drink' in (roles or []) else 'drink':True},kind=None))
    print(json.dumps(dict(card=c,reference=reference if roles is not None else None,
                          inferred=data[c['key']],corrupt=wrong),ensure_ascii=False))
