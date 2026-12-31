"""Reproduce the staged runs from repo root. A fresh output directory protects first passes."""
import argparse
import json
import subprocess
import time
from pathlib import Path
import hashlib
import resource

home=Path(__file__).resolve().parent
def command(*args, stdin=None):
    return subprocess.check_output(args,stdin=stdin,text=True)

def run(stage,d,source=None):
    folder=d/str(stage)
    folder.mkdir()
    catalog=folder/'catalog.jsonl'
    command('node','research/scale/catalog.mjs',str(stage),catalog)
    sig=[]
    t=time.monotonic()
    if source:
        with catalog.open() as f:
            signals=command('python3','-B',home/'signals.py',source,stdin=f)
        path=folder/'omw.jsonl'
        path.write_text(signals)
        sig=[path]
    elapsed=time.monotonic()-t
    start=time.monotonic()
    stats=json.loads(command('node',home/'batch.mjs',str(stage),folder,*sig))
    stats.update(signalSeconds=round(elapsed,3),engineSeconds=round(time.monotonic()-start,3))
    stats.update(rev=command('git','rev-parse','HEAD').strip(),input=hashlib.sha256(catalog.read_bytes()).hexdigest())
    if stage>=51:
        def test(owner,*args):
            return json.loads(command('python3','-B','research/scale/transfer.py',owner,'--stage',str(stage),*args))['results']
        stats['control']=test('COMPOSE','--out',folder/'trace.json')
        for group in ['stress','desire','physical','other','combined','hybrid']:
            results=test('VARIETY','--rows',folder/(group+'.jsonl'))
            (folder/(group+'-variety.json')).write_text(json.dumps(results,ensure_ascii=False,indent=1))
            stats[group]=[results[k] for k in ('distinct_candidates','after_surface_slot_controls')]
    stats['peakChildrenKiB']=resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss
    (folder/'summary.json').write_text(json.dumps(stats,indent=1))
    print(stage,stats['arms']['hybrid'],stats.get('stress'),flush=True)
    return stats

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('out',type=Path)
    p.add_argument('--omw',type=Path)
    p.add_argument('--stages',nargs='+',type=int,default=[5,20,51,57,63])
    opt=p.parse_args()
    opt.out.mkdir()
    runs=[run(k,opt.out,opt.omw) for k in opt.stages]
    (opt.out/'runs.json').write_text(json.dumps(runs,indent=1))
