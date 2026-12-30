"""Passive trace for synthetic journeys. No random clicks, AI or production access."""
import argparse
from functools import wraps
import json
from pathlib import Path
import sys
from qa_run import ROOT,app_id

TRACE=(ROOT/'scripts/action_trace.js').read_text()
BASE=ROOT/'.visual-qa'
REFERENCE=ROOT/'tests/action-reference.json'

class Trace:
    def __init__(self,page):
        self.page=page
        self.rows={}
        self.hits=0
        page.expose_function('__recordRuletaAction',self.record)
        page.add_init_script(TRACE)

    def observe(self,rows):
        for surface,key,label,disabled in rows:
            r=self.rows.setdefault((surface,key),dict(surface=surface,key=key,label=label,enabled=False,used=False))
            if not disabled:r['enabled']=True

    def record(self,hit,others):
        self.hits+=1
        self.observe(others)
        self.observe([[*hit,False]])
        self.rows[tuple(hit[:2])]['used']=True

    def snapshot(self):
        actions=self.page.evaluate("window.__ruletaActions?.() || []")
        self.observe(actions)
        return actions

    def report(self,ok):
        return dict(passed=ok,events=self.hits,actions=list(self.rows.values()))

def summarize(runs):
    index={}
    for flow,run in runs.items():
        for a in run['actions']:
            key=(a['surface'],a['key'])
            row=index.setdefault(key,dict(surface=key[0],key=key[1],label=a['label'],seen=[],used=[],disabled=True))
            row['seen'].append(flow)
            if a['enabled']:row['disabled']=False
            if run['passed'] and a['used']:row['used'].append(flow)
    return list(index.values())

def stats(rows):
    return dict(observed=len(rows),exercised=sum(bool(r['used']) for r in rows),
                untried=sum(not r['disabled'] and not r['used'] for r in rows),
                disabled_only=sum(r['disabled'] for r in rows))

def sweep(names):
    # Invoke the same public runner and checks, including their mocks and assertions.
    import smoke
    registered={fn.__name__:fn for fn in smoke.CHECKS if fn.__name__!='visual_gallery'}
    unknown=set(names or [])-registered.keys()
    if unknown:raise SystemExit('Unknown browser journeys '+str(unknown))
    output=BASE/'interactions.json'
    if names:output=BASE/'focused-interactions.json'
    BASE.mkdir(exist_ok=True)
    report=dict(app=app_id(),complete=False,runs={})
    def watch(fn):
        @wraps(fn)
        def check(page,url):
            trace=Trace(page)
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            ok=False
            try:
                fn(page,url)
                ok=not errors
            finally:
                report['runs'][fn.__name__]=trace.report(ok)
                output.write_text(json.dumps(report,ensure_ascii=False))
        return check
    saved=smoke.CHECKS
    argv=sys.argv
    try:
        smoke.CHECKS=[watch(f) for n,f in registered.items() if not names or n in names]
        sys.argv=[argv[0]]
        smoke.main()
    finally:
        smoke.CHECKS=saved
        sys.argv=argv
    report['complete']=not names and report['app']==app_id() and len(report['runs'])==len(registered)
    output.write_text(json.dumps(report,ensure_ascii=False))
    print(output,stats(summarize(report['runs'])))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    which=parser.add_mutually_exclusive_group(required=True)
    which.add_argument('--all',action='store_true',help='Trace all scripted mobile checks except the separately captured gallery')
    which.add_argument('--only',nargs='+',metavar='FLOW')
    args=parser.parse_args()
    sweep(args.only)
