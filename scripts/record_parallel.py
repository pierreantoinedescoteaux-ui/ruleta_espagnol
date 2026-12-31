"""Import a successful Ruleta matrix from the exact, clean release checkout."""
from argparse import ArgumentParser
import json
import subprocess
from pathlib import Path
import sys

sys.path.insert(0,str(Path.cwd()/'scripts'))
from parallel_checks import schedule
from qa_run import app_id, inventory, ROOT
import acceptance

REPO='pierreantoinedescoteaux-ui/ruleta_espagnol'
WORKFLOW='.github/workflows/parallel-checks.yml'


def require(ok,message):
    if not ok:
        raise ValueError(message)


def summaries(run,jobs,groups,revision):
    require(run['head_repository']['full_name']==REPO and run['path']==WORKFLOW and
            run['event'] in ('push','workflow_dispatch') and run['head_sha']==revision,
            'Wrong project, workflow or revision')
    require(run['status']=='completed' and run['conclusion']=='success' and run['run_attempt']==1,
            'Need a completed, successful run without mixed attempts')
    expected={f'check ({name})' for name in groups}
    names={job['name'] for job in jobs}
    require(names==expected|{'plan','verify'} and len(jobs)==len(names),'Incomplete or duplicate matrix')
    passed={}
    for job in jobs:
        require(job['head_sha']==revision and job['run_id']==run['id'] and
                job['status']=='completed' and job['conclusion']=='success','Unsuccessful or mixed jobs')
        if job['name'] in expected:
            steps=[s for s in job['steps'] if s['name']=='Run assigned checks']
            require(len(steps)==1 and steps[0]['conclusion']=='success','Missing or skipped execution')
            # A lane exits successfully only after verify_results checks every
            # individual result against its exact assignment on this commit.
            for name in groups[job['name'][7:-1]]:
                require(name not in passed,'Duplicate '+name)
                passed[name]='pass'
    return passed


def github(path):
    return json.loads(subprocess.check_output(['gh','api',f'repos/{REPO}/actions/runs/{path}'],text=True))


def clean():
    def git(*args):
        return subprocess.check_output(['git',*args],cwd=ROOT,text=True).strip()
    require(not git('status','--porcelain','--untracked-files=all'),'Use a clean matching checkout')
    return git('rev-parse','HEAD')


def main():
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('run_id',type=int)
    parser.add_argument('--record',action='store_true')
    options=parser.parse_args()
    rev=clean()
    run=github(options.run_id)
    data=github(f'{options.run_id}/jobs?per_page=100')
    require(run['id']==options.run_id and data['total_count']==len(data['jobs']),'Incomplete response')
    groups=schedule()
    results=summaries(run,data['jobs'],groups,rev)
    versions=inventory()
    require(results.keys()==versions.keys(),'Inventory changed')
    print(len(results),'verified via',run['html_url'])
    if not options.record:
        return
    stamp=lambda t:t.replace(':','')
    record=dict(start=stamp(run['run_started_at']),end=stamp(max(j['completed_at'] for j in data['jobs'])),
                revision=rev,app=app_id(),versions=versions,results=results)
    checks=acceptance.catalog()
    require(clean()==rev,'Changed checkout')
    acceptance.record(checks,set(checks),record,'full')


if __name__=='__main__':main()
