"""Offline semantic retrieval counterexperiment. REUSE_DATA and reviewed REUSE source required."""
import json
import sys
import os
from pathlib import Path
import time
import resource
import numpy as np

sys.path.insert(0,str(Path(sys.argv[1])/'research/REUSE'))
from sources import Encoder

start=time.monotonic()
model=Encoder()
rows=json.load(open(Path(__file__).parent.parent/'evidence/replies.json'))
# An optimistic cue-level oracle is allowed to know which task was asked.
x,y=np.split(model.encode([r[k] for k in ['fr','es'] for r in rows]),2)
sims=(x*y).sum(1)
print(json.dumps(dict(seconds=round(time.monotonic()-start,3),modelBytes=(Path(os.environ['REUSE_DATA'])/'model.onnx').stat().st_size,
                      rssKiB=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)))
for threshold in (.6,.75,.85,.9,.95):
    print(threshold,{label:sum(1 for r,k in zip(rows,sims) if r['message']==label and k>=threshold)
                     for label in ('met','changed','unknown')})
print('highest changed',max((round(float(k),3),r['es']) for r,k in zip(rows,sims) if r['message']=='changed'))
