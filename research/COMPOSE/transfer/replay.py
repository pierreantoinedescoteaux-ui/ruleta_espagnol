"""One-command offline evidence replay. Run at repository root. No downloads."""
import argparse
from pathlib import Path
import json
import shutil
import subprocess
import sys
import tempfile
from scale import run

here=Path(__file__).resolve().parent
dest=here.parent
p=argparse.ArgumentParser()
p.add_argument('--out',type=Path,help='new directory for detailed artifacts')
p.add_argument('--browser',action='store_true')
opt=p.parse_args()
folder=opt.out or Path(tempfile.mkdtemp(prefix='compose-'))
if opt.out: folder.mkdir()
print('Full reports:',folder,flush=True)
def call(*args,file=None):
    if file:
        with (folder/file).open('w') as f: subprocess.run(args,stdout=f,check=True)
    else: subprocess.run(args,check=True)

def node(script,*args,**kw):
    call('node',here/(script+'.mjs'),*args,**kw)
call('node','research/scale/verify.mjs')
call(sys.executable,'-B','research/scale/check_baseline.py',file='baseline.json')
call(sys.executable,'-B','research/scale/test_transfer.py')
stats=[run(stage,folder) for stage in (5,20,51,57,63)]
(folder/'runs.json').write_text(json.dumps(stats,indent=1))
node('probes')
node('boundaries')
node('feedback',file='sense-feedback.json')
node('drafts',folder,file='drafts.json')
node('use',file='consumed.json')
node('teach',folder,file='teaching.json')
node('import',dest/'evidence/surprise.json',file='surprise.json')
node('import',dest/'evidence/last-domain.json',file='domain.json')
node('dialogue-check',file='clarification.json')
node('dialogue-check','hold16',file='reserve.json')
node('import',dest/'evidence/hold16.json',file='imported.json')
call(sys.executable,'-B','research/scale/transfer.py','VARIETY','--stage','63','--rows',folder/'reviewed-courses.jsonl',file='reviewed-variety.json')
node('judge',folder/'63/catalog.jsonl',dest/'evidence/replies.json',file='responses.json')
for name in ['attacks','fresh','workshop']:
    node('challenge','../evidence/'+name+'.jsonl',file=name+'.json')
node('role-audit',folder/'audit',file='roles.txt')
node('reference',file='small-audit.json')
node('demo',dest/'Atelier.html')
examples=['surprise','last-domain','hold16']
supplement=folder/'NewTopics.html'
node('demo',supplement,*(dest/'evidence'/(name+'.json') for name in examples),file='package.json')
body=supplement.read_text()
for name in examples:
    for row in json.loads((dest/'evidence'/(name+'.json')).read_text()):
        assert not any(row[k] in body for k in ('reply','retry','foil') if row.get(k)),row['key']
shutil.copyfile(folder/'63/hybrid-keys.jsonl',dest/'coverage.jsonl')
call(sys.executable,'-B','research/scale/depth.py','COMPOSE',file='depth.json')
call(sys.executable,'-B',here/'report.py',folder,file='results.json')
print((folder/'depth.json').read_text(),flush=True)
if opt.browser:
    call(sys.executable,'-B',here/'mobile.py',dest/'Atelier.html',supplement)
