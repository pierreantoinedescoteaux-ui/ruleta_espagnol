"""Keep IDs and the sampling ledger out of the blind review."""
from pathlib import Path
import json
import random
import sys

base=Path(sys.argv[1])
rng=random.Random(int(sys.argv[2]))
def rows(name):
    return list(map(json.loads,(base/(name+'.jsonl')).read_text().splitlines()))
def action(r):
    return 'condition' in r['parts'] and 'past' not in r['parts']
sample=[]
for arm,n in [('stress',40),('hybrid',18),('wide',10),('inferred',10),('local',8)]:
    pool=[r for r in rows(arm) if arm in ('stress','local') or action(r)]
    for task in rng.sample(pool,n):
        sample.append(dict(task,arm=arm))
rng.shuffle(sample)
for i,t in enumerate(sample): t.update(id=i+1)
(base/'ledger.json').write_text(json.dumps(sample,ensure_ascii=False))
Path(sys.argv[3]).write_text(json.dumps([{k:r[k] for k in ('id','es','fr')} for r in sample],ensure_ascii=False,indent=1))
