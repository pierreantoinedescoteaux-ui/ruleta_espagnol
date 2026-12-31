"""Score new intentions on the build host. Ship only short typed candidate lists."""
from pathlib import Path
import sys,json
import numpy as np
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parents[1]/'REUSE'))
from sources import Encoder
routes=json.loads((here/'intentions.json').read_text())
queries=list(dict.fromkeys(q for r in routes for q in r[2::2]))
model=Encoder()
Q=model.encode(queries)
rows=[r['card'] for r in map(json.loads,open(sys.argv[1])) if r['inferred']['edges']]
es,fr=np.split(model.encode([r[k] for k in ('es','fr') for r in rows]),2)
ranks=(es+fr)@Q.T/2
json.dump({r['key']:dict(zip(queries,scores.round(4).tolist())) for r,scores in zip(rows,ranks)},sys.stdout)
