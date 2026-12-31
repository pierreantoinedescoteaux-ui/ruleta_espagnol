"""Rebuild the standalone station on the pin or on the shared publication branch."""
import argparse
import csv
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
import time

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SCALE = ROOT / "research/scale"


def replay(out, smoke=False, siblings=None,lexique=None):
    out.mkdir(parents=True, exist_ok=False)
    times = {}
    start = time.monotonic()

    def run(name, *args, stdin=None, target=None, env=None):
        before = time.monotonic()
        with (target or out / (name + '.log')).open("w") as log:
            subprocess.run(args, input=stdin, cwd=ROOT, stdout=log, check=True, text=True, env=env)
        times[name] = round(time.monotonic() - before, 3)

    def load(file):
        return json.loads((out / file).read_text())

    # Only this study's adapter. No chance of accidentally running another
    # writer's research/TUTOR/bridge.mjs on the shared publication branch.
    adapter = out / 'adapter/research/TUTOR'
    adapter.mkdir(parents=True)
    (adapter / 'bridge.mjs').symlink_to(HERE / 'bridge.mjs')
    run('fixed-identity', 'node', SCALE / 'verify.mjs')
    run('pinned', 'node', HERE / 'pinned.mjs')
    run('blind', 'node', HERE / 'attacks.mjs')
    scale = []
    for stage in (5, 20, 51, 57, 63):
        folder = out / str(stage)
        folder.mkdir()
        cards = folder / 'cards.jsonl'
        run(f'catalog-{stage}', 'node', SCALE / 'catalog.mjs', str(stage), cards)
        run(f'cost-{stage}', 'node', HERE / 'expansion.mjs', cards, folder)
        scale.append(json.loads((folder/'expansion.json').read_text()))
        if stage > 20:
            name = f'transfer-{stage}'
            run(name, 'python3', '-B', SCALE / 'transfer.py', 'TUTOR', '--stage', str(stage),
                '--out', folder / 'transfer.json', '--tutor', out / 'adapter')
            assert load(name+'.log')['results']['TUTOR/fixture'] == []
    run('history', 'node', HERE / 'check.mjs', cards, out)
    shutil.copyfile(folder / 'coverage.jsonl', out / 'coverage.jsonl')
    run('depth', 'python3', '-B', SCALE / 'depth.py', 'TUTOR', '--file', out / 'coverage.jsonl',
        '--observations', out / 'observations.json')
    run('unseen','node',HERE/'unseen.mjs',cards)
    if lexique:
        local=out/'local-heads.jsonl'
        run('crosscheck','python3','-B',HERE/'crosscheck.py',lexique,cards,local)
        run('unseen-inferred','node',HERE/'unseen.mjs',cards,local)
        run('actions','node',HERE/'actions.mjs',cards,local)
    if not smoke:
        run('topics','node',HERE/'topics.mjs',cards,target=out/'topics.json')
    run('short-and-late', 'node', HERE / 'challenge.mjs', cards, target=out / 'late.json')
    profile = out / 'synthetic.json'
    run('start', 'node', HERE / 'play.mjs', profile,
        stdin='/sport\n/essai\nQuiero correr durante media hora después del trabajo.\n/suite\n/passé\nfui\nfuiste\n/fin\n')
    run('restore', 'node', HERE / 'play.mjs', profile, stdin='/annuler\n/bilan\n/fin\n')
    assert 'ser · tú' in (out / 'restore.log').read_text()
    if not smoke:
        run('original', 'sh', 'research/TUTOR/verify.sh', '--offline')
        run('app', 'node', '--test', 'tests/adaptive-review.test.mjs', 'tests/verb-credit.test.mjs',
            'tests/repair-retention.test.mjs')
        for mode in ('main','challenge','stress'):
            run(mode, 'node', HERE/'months.mjs', cards, out/(mode+'.json'), mode)
    sessions = [r for f in ['main','challenge','stress','late'] if (out/(f+'.json')).exists()
                for r in load(f+'.json')]
    assert all(r['falseCredit']==r['focusErrors']==0 for r in sessions)
    assert all(not r.get('budget') or r['seconds'] <= r['active']*r['budget'] for r in sessions)
    fields = ('policy habit world seed ability offset turns budget active decisions seconds minutesMonth '
              'seconds100 available eligible introduced unseen seen shownOnly old credit falseCredit miss '
              'supported attempts accuracy focusErrors dueServed wait50 wait90 worst backlog maxOpen '
              'abandonedMiss prompt calendar promptRate offered changed transferred loop repeated longest '
              'empty brief partner partnerTransfer pair bytes median p95 p99 retained learned expected gain').split()
    with (out/'measures.csv').open('w') as f:
        writer = csv.DictWriter(f, fields, extrasaction='ignore')
        writer.writeheader()
        for r in sessions:
            writer.writerow({**r,**r['probe']})

    if siblings:
        compose,reuse = map(Path,siblings)
        env = dict(os.environ, TOKENIZERS_PARALLELISM='false', OPENBLAS_NUM_THREADS='1')
        run('connected', os.environ.get('REUSE_PYTHON','python3'), '-B', SCALE/'transfer.py',
            'CONNECT','--stage','63','--compose',compose,'--reuse',reuse,'--tutor',out/'adapter',
            '--out',out/'connected.json',env=env)
        run('live', 'node', HERE/'live.mjs', out/'connected.json', compose, cards)
    sources = {p.name:sha256(p.read_bytes()).hexdigest() for p in HERE.iterdir()
               if p.suffix in ('.mjs','.py','.json') and p.is_file()}
    summary = dict(seconds=round(time.monotonic()-start,2),sessions=len(sessions),
                   fsrs=bool(os.getenv('FSRS_URL')),scale=scale, times=times,sources=sources)
    (out/'run.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n')
    print(f'{out} · {len(sessions)} profiles · {summary["seconds"]} s · {load("depth.log")["status"]}')


if __name__ == '__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--out',required=True,type=Path,help='New disposable directory')
    cli.add_argument('--smoke',action='store_true',help='Omit long comparisons and old app replay')
    cli.add_argument('--siblings',nargs=2,metavar=('COMPOSE','REUSE'),help='Reviewed, prepared checkouts')
    cli.add_argument('--lexique',type=Path,help='Optional licensed Lexique TSV for the French check')
    args=cli.parse_args()
    replay(args.out.resolve(),args.smoke,args.siblings,args.lexique)
