"""Plan a focused local review. Capturing and changing the persistent board are explicit."""
import argparse
from collections import defaultdict
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import shutil
import tempfile
import sys
from visual_report import build

from qa_run import ROOT,app_id,mobile_versions
from visual_gallery import PROFILES,DEFAULT,run_dir,run
from integration_map import FAMILIES

BOARD=ROOT/'docs/UI-BOARD.md'
# A profile is a real route with assertions. Never cherry-pick a screenshot
# after bypassing its setup, or imply this plan is full release acceptance.
# Additional direct owners are for surfaces outside the integration inventory.
AREAS={
    'onboarding':('new returning','welcome tour onboarding','welcome guide_routes'),
    'account':('new offline','account cloud','account_link backup_edges'),
    'recovery':('offline new','offline-kit sw backup backup-ui','offline_progress account_link'),
    'library':('returning mastered','lexicon notebook my-words word-building word-links','word_scroll lexicon_tiles'),
    'progress':('returning mastered mistake','levels progression known','shared_mastery mark_cycle'),
    'verbs':('intermediate','verb-wall verb-start verbs verb-sheet verb-filters drill','verb_start verb_wall'),
    'speech':('intermediate returning','dialogue contexts exchange conversation','dialogue_lookup'),
    'grammar':('intermediate mistake','rules grammar-context grammar-drills rule-session','grammar_families'),
    'vocabulary':('returning mastered','word-home guided-pass word-lesson memory topic-study','word_learning manual_return'),
    'calendar':('returning behind ahead','daily-goal goal-ui goal-words','trip_planner plan_calendar overnight_plan'),
    'units':('returning mastered','map path topic-lobby topics journey-ui lexicon','unit_finish unit_connections'),
    'settings':('new returning offline','settings learning-settings quick-settings','minimal_settings appearance'),
    'corrections':('mistake returning intermediate','recall repair-practice repairs voice-input cafe','answer_keyboard precise_repairs'),
    'navigation':('new returning intermediate','lookup itinerary plaza','compact_navigation search_navigation'),
    'exercises':('returning intermediate mistake mastered','free flow quiz','mixed_recall'),
    'audio':('offline intermediate','mic pronunciation','offline_speech'),
    'filters':('returning intermediate mastered','filter-menu','signed_filters'),
}
EXTRA={'entry':'onboarding','preferences':'settings'}
SIGNALS={
    'Two first steps':'two-starts','Many visible':'dense','Account entry':'orientation',
    'Sign-in shares':'account-clutter','Long page':'long','Sign-in enabled offline':'offline-login',
    'First word starts':'first-word','All levels selected':'tier','Two regular':'regular',
    'Similar actions':'similar','Multiple practice starts':'many-starts','Competing yellow':'primary',
    'Stacked dialogs':'stacked','Goal editing':'editor','Check 44':'touch','Route exceeds':'taps',
    'Split word':'wrap','Study action':'hidden-action'
}

def board_rows(text):
    rows={}
    for pos,line in enumerate(text.splitlines()):
        if not line.startswith('| UX'):continue
        cells=[c.strip() for c in line.strip('|').split('|')]
        if len(cells)!=9 or cells[0] in rows or cells[4] not in AREAS:
            raise ValueError(f'Invalid board row at line {pos+1}')
        if cells[2] not in ('Open','Check','Doing','Verify','Fixed','Keep','Recheck') or cells[1] not in ('P1','P2','P3') or not re.fullmatch(r'UX[0-9]+',cells[0]):
            raise ValueError(f'Invalid priority, ID or state for {cells[0]}')
        if cells[2] in ('Fixed','Keep') and cells[8] in ('','-'):
            raise ValueError(f'No verification evidence for {cells[0]}')
        rows[cells[0]]=(pos,cells)
    return rows

def changes(since):
    def git(*args):
        return set(subprocess.check_output(['git',*args],cwd=ROOT,text=True).splitlines())
    return git('diff','--name-only','--no-renames',since,'--')|git('ls-files','--others','--exclude-standard')

def plan(paths,areas=()):
    owners=defaultdict(set)
    for k,(_,extra,_) in AREAS.items():
        for name in extra.split():owners[name].add(k)
    for family,(names,_,_) in FAMILIES.items():
        for name in names.split():owners[name].add(EXTRA.get(family,family))
    areas=set(areas)
    wide=[]
    for file in sorted(paths):
        p=Path(file)
        if p.parts[0] in ('docs','tests','scripts','.github') or p.suffix=='.md' or file=='data/acceptance.txt':continue
        if p.parts[0] in ('js','css') and p.stem in owners:
            areas.update(owners[p.stem])
        elif file=='sw.js':
            areas.add('recovery')
        elif p.parts[0] in ('js','css','assets','vendor','data') or p.suffix in ('.html','.webmanifest','.js','.css'):
            wide.append(file)
    profiles=set()
    flows=set()
    for name in sorted(areas):
        scope,_,checks=AREAS[name]
        profiles.update(scope.split())
        flows.update(checks.split())
    if wide:profiles.update(PROFILES)
    return dict(systems=sorted(areas),profiles=[s for s in PROFILES if s in profiles],
                browser_checks=sorted(flows),broad_or_unmapped=wide)

def version_only(before,after):
    # A release label lives in Settings. A second edit anywhere in the shell
    # must still widen the review, even a single class or whitespace change.
    label=r'(<p class="release">Ruleta · Rumbo · )[0-9]+[.][0-9]+[.][0-9]+(</p>)'
    strip=lambda text:re.subn(label,r'\1\2',text)
    old,n=strip(before)
    return n==1 and before!=after and strip(after)==(old,1)


def changed_plan(since):
    paths=changes(since)
    areas=set()
    def previous(path):
        return subprocess.check_output(['git','show',since+':'+path],cwd=ROOT,text=True)
    if 'index.html' in paths and (ROOT/'index.html').is_file():
        if version_only(previous('index.html'),(ROOT/'index.html').read_text()):
            paths.remove('index.html')
            areas.add('settings')
    selection=plan(paths,areas)
    if 'scripts/smoke.py' in paths:
        before=mobile_versions(previous('scripts/smoke.py'))
        after=mobile_versions((ROOT/'scripts/smoke.py').read_text())
        changed={key[1:] for key,v in after.items() if before.get(key)!=v}
        selection['browser_checks']=sorted(set(selection['browser_checks'])|changed)
        selection['removed_checks']=sorted(key[1:] for key in before.keys()-after.keys())
    return selection


def check_flows(selection):
    flows=selection['browser_checks']
    if 'visual_gallery' in flows:
        raise SystemExit('The change includes gallery coverage. Use --run for pictures or --area for focused journeys.')
    if selection['broad_or_unmapped'] or selection.get('removed_checks'):
        raise SystemExit('Review the broad changes or removed checks first. Choose an explicit --area or --issue for a focused run.')
    if not flows:
        raise SystemExit('No matching journeys. Choose --area or --issue to run a focused check.')
    subprocess.run([sys.executable,'-Bu','scripts/smoke.py','--only',*flows],cwd=ROOT,check=True)


def flag(text):
    for prefix,code in SIGNALS.items():
        if text.startswith(prefix):return code
    return 'flag-'+sha256(text.encode()).hexdigest()[:10]

def signals(data):
    for r in data['rows']:
        route=r['profile']+'-'+r['name']
        for text in r['notes']:yield route,flag(text),text
        for text in r['errors']:yield route,'failure',text
    for missing in data.get('removed',[]):yield missing.split('-',1)[1],'missing','Missing capture'
    for failure in data['failures']:
        match=re.match(r'^\d+ ([\w-]+) ·',failure)
        if match:yield match[1]+'-route','failure','Journey failed. Inspect the local error log.'

def reconcile(text,data):
    """Idempotent accumulation across widths/runs. Never infer a fix from silence."""
    rows=board_rows(text)
    lines=text.rstrip().splitlines()
    work=defaultdict(set)
    for route,code,reason in signals(data):
        found=[(key,n,c) for key,(n,c) in rows.items() if route in c[5].split() and code in c[7].split()]
        if not found:
            key='UX'+str(1+max((int(i[2:]) for i in rows),default=0)).zfill(2)
            system=next((c[4] for _,c in rows.values() if route in c[5].split()),'navigation')
            # Do not copy arbitrary DOM strings, attempts or exceptions into Git.
            title=next((s for s,v in SIGNALS.items() if v==code),'Check the local report')
            fields=[key,'P1' if code in ('failure','missing') else 'P2','Check',route,system,route,
                    title+' · reproduce, decide, then retest.',code,'Capture '+data['app'][:10]]
            n=len(lines)
            rows[key]=(n,fields)
            lines.append('| '+' | '.join(fields)+' |')
            found=[(key,n,fields)]
        for key,n,c in found:
            if c[2]=='Fixed':
                c[2]='Recheck'
                lines[n]='| '+' | '.join(c)+' |'
            if c[2]!='Keep':work[key].add(route)
    return '\n'.join(lines)+'\n',{k:sorted(v) for k,v in work.items()}

def compare_run(folder,prior):
    """Recompare existing images, including partial drafts. Never replace a reference."""
    data=json.loads((folder/'results.json').read_text())
    old=json.loads((prior/'results.json').read_text())
    if old['failures'] or folder==prior:raise ValueError('Choose a different, complete earlier capture')
    requested={(w,p) for w in data['widths'] for p in data['profiles']}
    if not requested.issubset({(r['width'],r['profile']) for r in old['rows']}):
        raise ValueError('Earlier capture does not cover these sizes and profiles')
    dest=Path(tempfile.mkdtemp(prefix='comparison-',dir=folder))
    for row in data['rows']:
        key=row['id']
        if not re.fullmatch('[a-zA-Z0-9_-]+',key):raise ValueError('Invalid image name')
        path=folder/(key+'.png')
        if path.is_symlink() or sha256(path.read_bytes()).hexdigest()!=row['digest']:
            raise ValueError('Changed capture file')
        shutil.copyfile(path,dest/path.name)
    build(dest,data,prior)
    return dest

def tiny_diff(old,new):
    # Only an optional optimization. Exact hashes and the unfiltered sheet stay available.
    try:
        from PIL import Image,ImageChops
    except ImportError:
        return False
    with Image.open(old) as a,Image.open(new) as b:
        if a.size!=b.size or a.mode!=b.mode or a.mode!='RGB':return False
        diff=ImageChops.difference(a,b)
        if any(high>2 for _,high in diff.getextrema()):return False
        pixels=diff.get_flattened_data() if hasattr(diff,'get_flattened_data') else diff.getdata()
        return sum(rgb!=(0,0,0) for rgb in pixels)<=min(25,a.width*a.height//10000)

def prioritize(folder,prior=None):
    data=json.loads((folder/'results.json').read_text())
    report=folder/'review.json'
    if not report.exists():return
    raw=json.loads(report.read_text())
    items={r['id']:r for r in data['rows']}
    # Only suppress minute rendering variation when comparing identical builds.
    # New UI code, warnings, text/layout metrics, missing files or different browsers
    # always retain their exact review entry.
    quiet=set()
    if data['app']==data.get('reference') and not raw['failures'] and not raw['missing'] and not raw['browserChanged']:
        ref=prior or folder.parent/'baseline'
        if not (ref/'results.json').exists():
            base=json.loads((ROOT/'tests/visual-reference.json').read_text())
            digests={r['id']:r['digest'] for r in base['rows']}
            candidates=[p for p in folder.parent.glob('run-*') if p!=folder and not p.is_symlink() and (p/'results.json').exists()]
        else:
            digests={r['id']:r['digest'] for r in json.loads((ref/'results.json').read_text())['rows']}
            candidates=[ref]
        for x in raw['inspect']:
            if x['reasons']!=['changed picture'] or x['tapDelta']!=0:continue
            key=x['id']
            if not re.fullmatch('[a-zA-Z0-9_-]+',key):raise ValueError('Invalid image name')
            new=folder/(key+'.png')
            row=items[key]
            if new.is_symlink() or sha256(new.read_bytes()).hexdigest()!=row['digest']:continue
            for other in candidates:
                old=other/new.name
                if old.is_symlink() or not old.exists() or sha256(old.read_bytes()).hexdigest()!=digests.get(key):continue
                source=json.loads((other/'results.json').read_text())
                if source['app']!=data['app'] or source['browser']!=data['browser'] or source['failures']:continue
                before=next((r for r in source['rows'] if r['id']==key),{})
                if all(before.get(k)==row[k] for k in ('taps','metrics','errors','notes')) and tiny_diff(old,new):
                    quiet.add(key)
                break
    brief=dict(raw,inspect=[x for x in raw['inspect'] if x['id'] not in quiet],renderNoise=sorted(quiet))
    (folder/'triage.json').write_text(json.dumps(brief,ensure_ascii=False,indent=2))
    return brief

def review(folder,sync=False,board=BOARD,prior=None):
    data=json.loads((folder/'results.json').read_text())
    delta=json.loads((folder/'delta.json').read_text())
    brief=prioritize(folder,prior)
    if brief is not None:
        print('Inspect',len(brief['inspect']),'· negligible same-build differences',len(brief['renderNoise']),'· triage.json')
    original=board.read_text()
    updated,work=reconcile(original,data)
    if sync:
        if data['app']!=app_id():raise ValueError('Outdated report. Recapture before updating the board.')
        if original!=updated:board.write_text(updated)
    print('Review',folder)
    print('Unique changed pictures:',len(delta['sheet']) if 'sheet' in delta else 'legacy capture, use --against','· impacted board items:',', '.join(work) or 'none')
    if (folder/'actions.json').exists():
        from action_report import inspect,write_html
        from action_audit import summarize
        _,runs=inspect(folder)
        write_html(summarize(runs),folder/'controls.html','Gallery actions')
    if delta.get('sheet') and (not brief or any('sheetNumber' in x for x in brief['inspect'])):print(folder/'changed.html')
    if delta.get('browserChanged'):print('Browser changed. Check one representative pair for renderer noise first.')
    if updated!=original and not sync:print('Pending board changes. Inspect the report and use --sync to retain.')
    if delta['removed'] or delta['failures']:
        raise ValueError('Incomplete capture. Inspect missing routes and failures first.')
    return work

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--since',default='HEAD',help='Compare working tree to Git revision')
    parser.add_argument('--area',nargs='+',choices=AREAS)
    parser.add_argument('--issue',nargs='+')
    parser.add_argument('--flows',action='store_true',help='Run only the listed functional journeys, without renewing any release evidence')
    parser.add_argument('--run',action='store_true',help='Capture selected profiles on both sizes, never the full acceptance suite')
    parser.add_argument('--sync',action='store_true',help='Append new findings or reopen returned signals on the board')
    parser.add_argument('--report',help='Triage an existing gallery run or latest, without launching Chromium')
    parser.add_argument('--against',help='Compare to a prior named capture using its saved images, including partial drafts')
    parser.add_argument('--out',type=Path,default=DEFAULT)
    parser.add_argument('--queue',action='store_true')
    args=parser.parse_args()
    if args.flows and (args.report or args.queue or args.run or args.against or args.sync):
        parser.error('--flows is a separate functional pass. Omit capture and reporting options.')
    rows=board_rows(BOARD.read_text())
    if args.queue:
        for _,c in sorted(rows.values(),key=lambda row:row[1][1]):
            if c[2] in ('Fixed','Keep') or (args.area and c[4] not in args.area):continue
            print(' · '.join(c[:5]))
        return
    def inspect(folder):
        prior=run_dir(args.out,args.against) if args.against else None
        if prior:folder=compare_run(folder,prior)
        review(folder,args.sync,prior=prior)
    if args.report:
        name=(args.out/'latest.txt').read_text().strip() if args.report=='latest' else args.report
        inspect(run_dir(args.out,name))
        return
    if args.sync and not args.run:parser.error('--sync needs --report or --run')
    areas=set(args.area or [])
    for key in args.issue or []:
        if key not in rows:parser.error('Unknown board ID '+key)
        areas.add(rows[key][1][4])
    selection=plan([],areas) if areas else changed_plan(args.since)
    # Include the originating profile even for an as-yet unmapped signal.
    for key in args.issue or []:
        for route in rows[key][1][5].split():
            p=route.split('-')[0]
            if p in PROFILES and p not in selection['profiles']:selection['profiles'].append(p)
    print(json.dumps(selection,indent=2),flush=True)
    if args.flows:return check_flows(selection)
    if not args.run or not selection['profiles']:return
    from smoke import sync_playwright,which
    last=args.out/'latest.txt'
    prior=last.read_text() if last.exists() else None
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
            try: run(browser,args.out,profiles=selection['profiles'])
            finally:browser.close()
    finally:
        if last.exists() and last.read_text()!=prior:inspect(run_dir(args.out,last.read_text().strip()))

if __name__=='__main__':main()
