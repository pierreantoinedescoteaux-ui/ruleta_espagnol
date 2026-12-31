"""Partition the normal acceptance inventory. No publishing or evidence writes."""
import argparse
from collections import Counter
import json
import math
import os
from pathlib import Path
import subprocess
import sys
import time

import acceptance
import checkpoint
from qa_run import ROOT, collect, inventory

# Independent machines only. On a small laptop keep using the serial runner.
def partition(names, phone_groups=6, code_groups=2, seconds=None):
    names=set(names)
    names.remove('@visual_gallery')
    groups={'gallery':['@visual_gallery']}
    for prefix, mobile, count in [('phone',True,phone_groups),('code',False,code_groups)]:
        jobs=sorted(n for n in names if n.startswith('@')==mobile)
        if count < 1 or count > len(jobs):
            raise ValueError('Each group must exercise at least one check')
        buckets=[[] for _ in range(count)]
        weights=[0]*count
        def cost(name):
            value=(seconds or {}).get(name,1)
            if not math.isfinite(value) or value<=0:
                raise ValueError('Invalid check duration')
            return value
        for job in sorted(jobs,key=lambda n:-cost(n)):
            slot=min(range(count),key=lambda i:weights[i])
            buckets[slot].append(job)
            weights[slot]+=cost(job)
        for i,bucket in enumerate(buckets,1):
            groups[f'{prefix}-{i}']=sorted(bucket)
    verify_partition(groups,names|{'@visual_gallery'})
    return groups


def verify_partition(groups,expected):
    assigned=Counter(name for group in groups.values() for name in group)
    if any(not group for group in groups.values()) or assigned!=Counter(set(expected)):
        raise ValueError('Empty, missing, duplicated or extra checks')


def verify_results(names,results):
    if set(names)!=set(results) or not names or any(v!='pass' for v in results.values()):
        raise ValueError('Missing, unexpected or unsuccessful results')


def schedule():
    expected=set(inventory())
    checks=acceptance.catalog()
    if expected!={n for c in checks.values() for n in c.suites}:
        raise ValueError('Acceptance inventory mismatch')
    timing=ROOT/'tests'/'qa-times.json'
    return {'preflight':[],**partition(expected,seconds=json.loads(timing.read_text()) if timing.exists() else {})}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--group',help='Run one group on its own worker')
    parser.add_argument('--matrix',action='store_true',help='Write job names to GitHub Actions')
    options=parser.parse_args()
    groups=schedule()
    if options.matrix:
        with open(os.environ['GITHUB_OUTPUT'],'a') as out:
            print('groups='+json.dumps(list(groups)),file=out)
        return
    if not options.group:
        print(json.dumps({k:len(v) for k,v in groups.items()},indent=2))
        return
    if options.group not in groups:
        parser.error('Unknown check group')
    start=time.monotonic()
    if options.group=='preflight':
        print(checkpoint.run('node','scripts/content-review.mjs','--check'))
        checkpoint.verify(check_tests=False)
        for name in ('parallel_checks','record_parallel'):
            subprocess.run([sys.executable,'-B',f'tests/{name}_test.py'],cwd=ROOT,check=True)
    else:
        names=groups[options.group]
        result=collect(set(names))
        verify_results(names,result['results'])
        print('Passed checks',len(names),'on',result['revision'],'app',result['app'])
    print(options.group,'OK',round(time.monotonic()-start),'seconds')


if __name__=='__main__':
    main()
