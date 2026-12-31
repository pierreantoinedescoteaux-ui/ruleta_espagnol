"""Compact evidence from an actual replay, with optional read-only sibling results."""
import argparse
from collections import Counter
import gzip
import json
from pathlib import Path
from statistics import NormalDist

p=argparse.ArgumentParser()
p.add_argument('run',type=Path)
p.add_argument('--chain',type=Path)
args=p.parse_args()
src=args.run
here=Path(__file__).resolve().parents[1]
ev=here/'evidence'
def load(path):
    return json.loads(path.read_text())
def rows(path):
    return [json.loads(line) for line in path.read_text().splitlines()]
def spread(path):
    values=rows(path)
    def count(signature):
        return len({signature(r) for r in values})
    return dict(rows=len(values),topics=count(lambda r:r['topic']),settings=count(lambda r:r.get('context')),
        objects=count(lambda r:r['meaning'].get('object')),actions=count(lambda r:r['meaning'].get('action')),
        actionObject=count(lambda r:(r['meaning'].get('action'),r['meaning'].get('object'))),
        withoutObjectOrSimpleSlots=count(lambda r:tuple(sorted((k,v) for k,v in r['meaning'].items()
            if k not in ('object','color','person','time','quantity','number','name','day')))))
def wilson(good,n):
    z=NormalDist().inv_cdf(.975)
    scale=1+z*z/n
    mid=(good/n+z*z/(2*n))/scale
    radius=z*((good/n*(1-good/n)+z*z/(4*n))/n)**.5/scale
    return [round(mid-radius,3),round(mid+radius,3)]
def review(votes):
    useful=sum(v['useful'] for v in votes)
    return dict(n=len(votes),grammar=sum(v['grammar'] for v in votes),meaning=sum(v['meaning'] for v in votes),
        odd=sum(v['odd'] for v in votes),useful=useful,oddKept=sum(v['odd'] and v['useful'] for v in votes),
        descriptiveInterval=wilson(useful,len(votes)))
reviews={}
ledger=rows(ev/'rated.jsonl')
for key,study in [('votes51','51'),('votes63','63'),('edge-votes','edge'),('final-lesson-votes',None),('revised-lesson-votes',None)]:
    votes=load(ev/(key+'.json'))
    reviews[key]=dict(all=review(votes))
    if study:
        pairs={r['id']:r.get('arm',study) for r in ledger if r['study']==study}
        assert len(pairs)==len(votes)
        for arm in sorted(set(pairs.values())):
            reviews[key][arm]=review([v for v in votes if pairs[v['id']]==arm])
def bundles(pairs):
    return dict(n=len(pairs),changed=sum(v['foil'] for v in pairs),varied=sum(v['varied'] for v in pairs),
        intact=sum(all(v[k] for k in ('model','cue','alt','foil')) for v in pairs),
        intactAndVaried=sum(all(v[k] for k in ('model','cue','alt','foil','varied')) for v in pairs))
key=load(ev/'key32.json')
for name in ['auto','manual']:
    reviews[name]=bundles([v for v in load(ev/'votes32.json') if key[v['id']-1]==name])
reviews['revised']=bundles(load(ev/'new32-votes.json'))
times={}
for seconds in [5,15,60]:
    manual=(16*seconds+55)/reviews['manual']['intact']
    compiled=32*seconds/reviews['revised']['intact']
    times[seconds]=dict(manualSecondsPer100=round(manual*100,1),compiledSecondsPer100=round(compiled*100,1),
        savedPercent=round(100*(1-compiled/manual),1))
roles=load((args.chain or src)/'audit/role-results.json')
comparison={k:v['totals'] for k,v in roles.items()}
growth={}
for stage in load(src/'runs.json'):
    s=roles['reviewed']['stages'][str(stage['stage'])]
    count=s['matched']
    growth[stage['stage']]=dict(new=stage['added'],newMatchedRoles=count,
        reviewedRecordsPer100Roles=round(100*s['entries']/count,1),
        checksAtOnePerRolePer100Matched=[round(100*s['entries']*7*rate/count) for rate in (5,15,60)])
spreadings={f:spread(src/'63'/(f+'.jsonl')) for f in ('stress','physical','desire','combined','hybrid')}
spreadings['reviewedLessons']=spread(src/'reviewed-courses.jsonl')
if args.chain:spreadings['sibling']=spread(args.chain/'edge-stress.jsonl')
html=(here/'Atelier.html').read_bytes()
print(json.dumps(dict(bytes=len(html),gzipBytes=len(gzip.compress(html)),reviews=reviews,
    sensitivity=times,perBatch=growth,semanticComparison=comparison,diversity=spreadings,
    responses={k:load(src/(k+'.json'))['both'] for k in ('attacks','fresh','workshop')}),indent=1))
