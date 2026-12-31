"""Blind source pairs. Run after teach.mjs, from the same directory of results."""
import json
import random
import sys
from pathlib import Path
path=Path(sys.argv[1])
d=[json.loads(x) for x in (path/'reviewed-courses.jsonl').read_text().splitlines()]
old=json.loads((Path(__file__).resolve().parents[1]/'evidence/final-lessons.json').read_text())
def previously_seen(r):
    return any(' '+r['meaning']['object']+' que mencionaste' in x['es'] for x in old)
s=random.Random(91682)
sample=[]
for role in ['research','wear','drink','eat','carry','ride','use','ask']:
    sample+=s.sample([x for x in d if x['meaning']['action']==role and not previously_seen(x)],6)
s.shuffle(sample)
(path/'revised-lessons.json').write_text(json.dumps([dict(id=i+1,es=x['es'],fr=x['fr']) for i,x in enumerate(sample)],ensure_ascii=False,indent=1))
