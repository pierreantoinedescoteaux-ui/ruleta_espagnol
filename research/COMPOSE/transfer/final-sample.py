"""Stratified checks on new expansions, uncued activities and omissions."""
import json
import random
from pathlib import Path
import sys
d=Path(sys.argv[1])
rng=random.Random(88101)
def rows(s):
    return list(map(json.loads,(d/(s+'.jsonl')).read_text().splitlines()))
deck=rows('hybrid')
votes=[]
for arm,pool,n in [
        ('stress',rows('stress'),24),
        ('functional',[r for r in deck if r['basis'].startswith(('operator','reviewed shade'))],20),
        ('expansion',[r for r in deck if r['batch']==63],22),
        ('first',[r for r in deck if r['batch']==57],16),
        ('actions',[r for r in deck if 'condition' in r['parts'] and 'past' not in r['parts']],18),
        ('local',[r for r in rows('local') if r['batch']==63],10)]:
    for c in rng.sample(pool,n):votes.append(dict(arm=arm,**c))
rng.shuffle(votes)
for i,c in enumerate(votes): c['id']=i+1
(d/'final-ledger.json').write_text(json.dumps(votes,ensure_ascii=False))
Path(sys.argv[2]).write_text(json.dumps([{k:c[k] for k in ('id','es','fr')} for c in votes],ensure_ascii=False,indent=1))
