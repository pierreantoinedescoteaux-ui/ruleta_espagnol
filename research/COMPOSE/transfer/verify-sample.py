"""Select whole primary keys, including omissions. Blind to methods and offers."""
from pathlib import Path
import sys
import json
import random

src=Path(sys.argv[1])
rows=list(map(json.loads,src.read_text().splitlines()))
rng=random.Random(92731)
sample=[]
for stage,num in [(5,24),(20,16),(51,40),(57,20),(63,28)]:
    group=[c for c in rows if c['stage']==stage]
    sample.extend(rng.sample(group,num))
rng.shuffle(sample)
Path(sys.argv[2]).write_text(json.dumps([{k:r[k] for k in ('key','es','fr')} for r in sample],ensure_ascii=False,indent=1))
