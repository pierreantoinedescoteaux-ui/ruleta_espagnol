"""Optional, temporary OMW inference. Only this stage's bilingual cards enter."""
import json
import hashlib
from pathlib import Path
import re
import runpy
import sys

p = runpy.run_path(str(Path(__file__).resolve().parents[3]/'scripts/lexical-probe.py'))
root = Path(sys.argv[1])
for name, sha in p['DIGESTS'].items():
    if hashlib.sha256((root/name).read_bytes()).hexdigest() != sha:
        raise ValueError(name)
index = [p['index'](root/('wn-data-'+lang+'.tab'),lang) for lang in ('spa','fra')]
tree = p['noun_categories'](root/'data.noun',p['ROOTS'] | p['EXPANDED_ROOTS'] | {'drink':'07881800'})
branches = dict(wear=tree['clothing'], eat=(tree['food']|tree['fruit'])-tree['drink'],
                ride=tree['vehicles'], drink=tree['drink'])

def senses(s,table):
    base = re.sub(r'^(?:el |la |los |las |un |una |le |une |les |l[’\x27])','',s.split(' (')[0])
    options = [base]
    if re.match('^(las|los|les) ',s):
        options.extend([base.removesuffix('s'),base.removesuffix('es')])
    return set.union(set(),*(table[p['key'](w)] for w in options))

for line in sys.stdin:
    c=json.loads(line)
    es,fr=[senses(c[k],d) for k,d in zip(['es','fr'],index)]
    def matches(s):
        return [k for k,v in branches.items() if v & s]
    print(json.dumps(dict(key=c['key'],wide=matches(es),shared=matches(es&fr)),ensure_ascii=False))
