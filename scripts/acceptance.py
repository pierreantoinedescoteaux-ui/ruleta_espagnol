"""Link Ruleta's product requirements to reproducible checks and dated evidence."""
import argparse
from collections import Counter
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
import re
import subprocess
import sys

from qa_run import ROOT, app_id, collect, fingerprint, inventory, utc

DOCS = ROOT/'docs'
RUNS = DOCS/'test-runs'
STATUS = DOCS/'TEST-STATUS.md'
ID = r'[A-Z]\d{2,}'
FLAGS = {'!later','!device','!review'}
RESULTS = {'pass':'Pass','fail':'Fail','incomplete':'Incomplete'}
AUTOMATED = {'full','focused','audit'}
AUDIT_DAYS = 7
ROUTES = {'@course_jumps','@search_navigation','@session_search','@category_search','@dialogue_lookup'}

# These quick directions supplement the linked product criteria. New !device
# entries automatically appear in the queue using their own acceptance text.
PHONE = {
    'R81': ('Application installée', 'Ouvre Ruleta depuis son icône avec Internet. Vérifie la version dans **Réglages**. Ferme l’application, passe en mode avion et rouvre-la. Ta progression doit être intacte. Rétablis ensuite la connexion.'),
    'R19': ('Musique du Sprint', 'Lance un **Sprint** avec le son. Essaie le micro, puis la dictée du clavier. Au bilan, touche **Continuer**. Le morceau doit reprendre sans repartir du début.'),
    'R36': ('Volume du Sprint', 'Pendant ce même **Sprint**, écoute une réponse puis dicte la suivante. La musique doit rester agréable et laisser la voix bien audible. Essaie aussi après une interruption.'),
    'R21': ('Voix des dialogues', 'Active le micro et la lecture automatiques. Ouvre **Course à pied → Dialogues** et réponds à voix haute. Le micro doit attendre la fin de la réplique, puis le dialogue doit avancer.'),
    'R70': ('Retour et balayage', 'Cherche **Course à pied**, commence un exercice et reviens en arrière. Tu dois retrouver le thème avant la recherche. Dans le carnet, balaie entre les niveaux puis vers la droite depuis Bronze. Essaie aussi près du bord.'),
}


@dataclass
class Check:
    title: str
    goal: str
    state: str
    source: str
    suites: tuple = ()
    flag: str = ''
    stamp: str = ''
    area: str = 'Product'
    parents: tuple = ()


def requirements(docs=DOCS):
    checks = {}
    area=heading=''
    for i,line in enumerate((docs/'REVIEW.md').read_text().splitlines(),1):
        if line.startswith('## '):
            area = line[3:]
        if not re.match(r'^- \*\*R\d',line):
            continue
        match = re.fullmatch(r'- \*\*(R\d+) · ([^·]+) · (.+?)\*\* — (.+)',line)
        if not match:
            raise ValueError(f'Unrecognized requirement on REVIEW.md line {i}')
        key,state,title,goal = match.groups()
        if key in checks:
            raise ValueError('Duplicate review ID '+key)
        checks[key] = Check(title,goal,state,f'REVIEW.md?plain=1#L{i}',
                            area='Project workflow' if area=='Project workflow' else 'Phone requests')
    changes = []
    seen = set()
    for i,line in enumerate((docs/'FEATURES.md').read_text().splitlines(),1):
        if line.startswith('## '):
            heading = line[3:]
        # Include grouped acceptance text and explicit changes of decision.
        # Cross-links and changes to other sections should not renew a result.
        if heading=='Changes to earlier decisions' and line.startswith('| '):
            changes.append(line)
        if heading.startswith('Feedback and content quality') and line.startswith('- '):
            changes.append('R78 R79 R80 R81 R82 '+line)
        for start,end in re.findall(r'\bR(\d+)–(\d+)\b',line):
            if line.startswith(('| ','[Phone routes')):
                changes.append(' '.join(f'R{n:02}' for n in range(int(start),int(end)+1))+' '+line)
        match = re.match(r'^\| ('+ID+r')(?= )',line)
        if not match:
            continue
        key = match[1]
        cells = [s.strip() for s in line.strip('|').split('|')]
        if key in seen or len(cells) not in (3,4):
            raise ValueError(f'Check {key} in FEATURES.md line {i}')
        seen.add(key)
        goal,state = cells[-2:]
        if key.startswith('R'):
            if key not in checks or state!=checks[key].state:
                raise ValueError('Conflicting delivery states for '+key)
            checks[key].goal = goal+'. '+checks[key].goal
        else:
            title = cells[1] if len(cells)==4 else goal.split('.')[0]
            parents = []
            for first,last in re.findall(r'\bR(\d+)(?:–(\d+))?',cells[0]):
                parents.extend(f'R{n:02}' for n in range(int(first),int(last or first)+1))
            checks[key] = Check(title,goal,state,f'FEATURES.md?plain=1#L{i}',
                                area=heading,parents=tuple(parents))
    return checks,changes


def bind(checks, lines, versions, app, changes=()):
    mapping = {}
    for line in lines:
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        key,*refs = line.split()
        if key in mapping or not refs:
            raise ValueError('Duplicate or empty binding '+key)
        mapping[key] = refs
    if set(mapping)!=set(checks):
        raise ValueError('Requirements and coverage disagree: '+str(sorted(mapping.keys() ^ checks.keys())))

    for key,c in checks.items():
        for parent in c.parents:
            if key not in mapping.get(parent,[]):
                raise ValueError(f'{parent} must include {key} as specified in FEATURES.md')

    def resolve(key, stack=()):
        c = checks[key]
        if key in stack:
            raise ValueError('Circular requirement link '+key)
        if c.stamp:
            return c
        suites, other, flags = set(), [], set()
        for ref in mapping[key]:
            if ref in checks:
                linked = resolve(ref,stack+(key,))
                suites.update(linked.suites)
                other.append(linked.stamp)
                if linked.flag:
                    flags.add(linked.flag)
            elif ref in FLAGS:
                flags.add(ref)
            elif ref in versions:
                suites.add(ref)
            else:
                raise ValueError(f'{key} has an unknown check {ref}')
        if len(flags)>1 or ('!later' in flags and suites):
            raise ValueError('Conflicting kinds of verification for '+key)
        c.flag = next(iter(flags),'')
        if (c.state=='Requested') != (c.flag=='!later') or (c.state=='Phone check' and c.flag!='!device'):
            raise ValueError('Check future or device status for '+key)
        c.suites = tuple(sorted(suites))
        decisions = [s for s in changes if key in re.findall(r'\b'+ID+r'\b',s)]
        scope = app
        if c.area=='Project workflow':
            scope = fingerprint(*((ROOT/path).read_bytes() for path in
                ('AGENTS.md','docs/TESTING.md','scripts/acceptance.py','scripts/qa_run.py',
                 'scripts/checkpoint.py','tests/acceptance_test.py')))
        if c.flag=='!device' and key in PHONE:
            decisions.extend(PHONE[key])
        c.stamp = fingerprint(scope,key,c.title,c.goal,c.state,c.flag,*decisions,*other,
                              *(n+'='+versions[n] for n in c.suites))
        return c
    for key in checks:
        resolve(key)
    missing = set(versions)-{t for c in checks.values() for t in c.suites}
    if missing:
        raise ValueError('Assign each test to its outcome: '+str(sorted(missing)))
    return checks


def catalog():
    checks,changes = requirements()
    return bind(checks,(ROOT/'data/acceptance.txt').read_text().splitlines(),inventory(),app_id(),changes)


def suite_links(names):
    lines = {m[1]:i for i,line in enumerate((ROOT/'scripts/smoke.py').read_text().splitlines(),1)
             if (m:=re.match(r'def (\w+)\(',line))}
    return {n:('[▶ '+n[1:]+'](../../scripts/smoke.py#L'+str(lines[n[1:]])+')' if n.startswith('@')
               else f'[{n}](../../tests/{n}.test.mjs)') for n in names}


def outcome(suites,results):
    states = [results.get(name,'incomplete') for name in suites]
    if 'fail' in states:
        return 'fail'
    return 'pass' if states and all(s=='pass' for s in states) else 'incomplete'


def audit_plan(checks,latest,days=AUDIT_DAYS,now=None):
    """Reuse only a complete, matching, recent automated pass for this exact ID."""
    if days<0:
        raise ValueError('Use a non-negative number of days')
    stamp_format='%Y-%m-%dT%H%M%SZ'
    current=datetime.strptime(now or utc(),stamp_format)
    selected={}
    for key,c in sorted(checks.items()):
        if not c.suites:
            continue
        previous=latest.get((key,'auto'))
        if '@course_jumps' in c.suites:
            selected[key]='navigation'
        elif not previous:
            selected[key]='untested'
        elif previous[1]!='Pass':
            selected[key]=previous[1].lower()
        elif previous[2]!=c.stamp:
            selected[key]='changed'
        else:
            try:
                date=datetime.strptime(previous[0].split('.')[0],stamp_format)
            except ValueError:
                selected[key]='invalid date'
                continue
            if not 0<=(current-date).days<days:
                selected[key]='expired' if date<=current else 'future date'
    return selected


def rows_for_run(checks, selected, run):
    if run['results'].keys()!=run['versions'].keys() or run['app']!=app_id() or run['versions']!={n:v for n,v in inventory().items() if n in run['results']}:
        raise ValueError('Source or test changed before recording')
    links = suite_links(run['results'])
    for key,c in sorted(checks.items()):
        if not c.suites:
            continue
        state = outcome(c.suites,run['results'])
        # A failed or incomplete shared suite invalidates every dependent row.
        # Omitted suites and a successful subset cannot renew a sibling date.
        if key not in selected and not any(run['results'].get(s) in ('fail','incomplete') for s in c.suites):
            continue
        evidence = []
        for suite in c.suites:
            result = run['results'].get(suite)
            if result is None and key not in selected:
                continue
            link = links.get(suite,suite)
            evidence.append(link if result=='pass' else '**'+RESULTS[result or 'incomplete']+'** '+link)
        yield key,state,' · '.join(evidence)


def app_version():
    return re.search(r"VERSION = 'ruleta-v([^']+)'",(ROOT/'sw.js').read_text())[1]


def write_log(checks, rows, run, scope, folder=RUNS):
    stamp=run['end']
    # Multiple observations can arrive in one second. Keep every event in order.
    suffix = ''
    serial = 0
    while any(folder.glob(f'{stamp}{suffix}-*.md')):
        serial += 1
        suffix = f'.{serial:04}'
    version=app_version()
    contents=[f'# {scope.title()} checks · Ruleta {version}', '',
        f"UTC {run['start']} → {stamp} · Revision `{run['revision'][:12]}` · App fingerprint `{run['app']}`", '']
    if scope in AUTOMATED:
        counts=Counter(run['results'].values())
        contents.extend([f"{len(run['results'])} suites and browser flows · {counts['pass']} passed · "
            f"{counts['fail']} failed · {counts['incomplete']} incomplete",'',
            'Each row summarizes the linked tests. ▶ marks a mobile Chromium flow. A failed shared test flags all affected rows. Hardware checks and learner approval are separate.', ''])
        if scope=='audit':
            contents.extend([run['audit'], ''])
    contents.extend(['| ID | Check result | Expected outcome | Evidence |','|---|---|---|---|'])
    for key,state,note in rows:
        c=checks[key]
        expected = c.goal.replace('|','&#124;')
        expected = re.sub(r'\]\((?!https?://)','](../',expected)
        result = RESULTS[state]
        contents.append(f'| <a id="{key}"></a>{key} | {result} | {expected} | {note} | <!-- {c.stamp} -->')
    folder.mkdir(parents=True,exist_ok=True)
    path = folder/f'{stamp}{suffix}-{scope}.md'
    with path.open('x') as f:
        f.write('\n'.join(contents)+'\n')
    return path


def history(folder=RUNS):
    latest = {}
    for path in sorted(folder.glob('*.md')):
        stamp,scope = path.stem.rsplit('-',1)
        lane = 'auto' if scope in AUTOMATED else 'manual'
        found=False
        for line in path.read_text().splitlines():
            if not line.startswith('| <a '):
                continue
            m=re.fullmatch(r'\| <a id="('+ID+r')"></a>\1 \| (Pass|Fail|Incomplete) \| .* \| <!-- (\w+) -->',line)
            if not m:
                raise ValueError('Damaged evidence in '+path.name)
            key,result,digest=m.groups()
            if latest.get((key,lane),[None])[0]==stamp:
                raise ValueError('Duplicate test result for '+key+' at '+stamp)
            latest[key,lane]=(stamp,result,digest,path.name)
            found=True
        if not found:
            raise ValueError('No checks in '+path.name)
    return latest


def needs_manual(check,previous):
    return check.flag in ('!device','!review') and (
        not previous or previous[1:3]!=('Pass',check.stamp))


def phone_queue(checks,latest):
    pending,archive=[],[]
    for key in dict.fromkeys([*PHONE,*sorted(checks)]):
        if key not in checks or checks[key].flag!='!device':
            continue
        c=checks[key]
        title,steps=PHONE.get(key,(c.title,c.goal))
        label=f'[{key}]({c.source}) · **{title}**'
        previous=latest.get((key,'manual'))
        if previous:
            date,result,digest,filename=previous
            verdict={'Pass':'Réussi','Fail':'Échec','Incomplete':'Incomplet'}[result]
            link=f'[{verdict} · {date[:10]}](test-runs/{filename}#{key})'
            if digest!=c.stamp:
                link='À refaire · '+link
        if needs_manual(c,previous):
            suffix=' · '+link if previous else ''
            pending.append(f'{len(pending)+1}. {label}{suffix}\n   {steps}')
        else:
            archive.append(f'- {label} · {link}')
    if not pending and not archive:
        return []
    return ['## À tester sur le téléphone','',
            'Utilise l’application installée. Envoie le numéro du test, la version et le résultat dans le chat. '
            'Précise ce qui a fonctionné ou ce qui a bloqué. Un essai partiel reste dans la liste.','',
            *(pending or ['Toutes les vérifications sur téléphone ont réussi pour cette version.']),'',
            '<details>',f'<summary>Vérifications réussies sur téléphone · {len(archive)}</summary>','',
            *(archive or ['Aucun résultat confirmé pour cette version.']),'',
            '[Historique de tous les essais](test-runs/)','','</details>','']


def render(checks, latest):
    orphans={key for key,_ in latest}-checks.keys()
    if orphans:
        raise ValueError('Restore the original IDs and record any replacement: '+str(sorted(orphans)))
    areas={}
    totals={}
    blockers=[]
    for key,c in sorted(checks.items()):
        row=[]
        counts=totals.setdefault(c.area,Counter())
        counts['all']+=1
        if c.flag=='!later':
            counts['future']+=1
        lanes=(['auto'] if c.suites else [])+(['manual'] if c.flag in ('!device','!review') else [])
        for lane in lanes:
            previous=latest.get((key,lane))
            if lane=='manual' and needs_manual(c,previous):
                counts['pending']+=1
            if not previous:
                value='Not tested' if lane=='auto' else 'Device needed' if c.flag=='!device' else 'Review needed'
                if lane=='auto':
                    blockers.append(key)
            else:
                date,result,digest,filename=previous
                stale=digest!=c.stamp
                if lane=='auto' and not stale and result=='Pass':
                    counts['passed']+=1
                if (stale and lane=='auto') or result!='Pass':
                    blockers.append(key)
                label = 'Examples passed' if c.state=='Partial' and result=='Pass' else result
                value=f"[{date[:10]} · {label}](test-runs/{filename}#{key})"
                if stale:
                    value='**Retest** · '+value
            row.append(value)
        product=f'[{key}](%s) · '%c.source+c.title.replace('|','&#124;')
        automated=row.pop(0) if c.suites else '—'
        manual=row[0] if row else '—'
        areas.setdefault(c.area,[]).append(f'| {product} | {c.state} | {automated} | {manual} |')
    lines=['# Ruleta · test status', '',
        '[Requirements](FEATURES.md) · [Review log](REVIEW.md) · [All runs](test-runs/) · [Run a check](TESTING.md)', '',
        'Select an ID for the expected behavior. Select a date for the exact checks and results in that run. Dates use UTC. The delivery column follows the product brief. **Partial** items still have known gaps even when their tested examples pass.', '',
        'A pass applies only to the linked checks. **Retest** marks older evidence after a change. Device checks require real hardware. No test grants learner approval.', '']
    full=sorted(RUNS.glob('*-full.md'))
    if full:
        count = full[-1].read_text().splitlines()[4]
        lines.extend([f'**[Last full run · {full[-1].name[:10]}](test-runs/{full[-1].name})** · {count}', ''])
    for scope in ('focused','audit'):
        later=sorted(f for f in RUNS.glob(f'*-{scope}.md') if not full or f.name>full[-1].name)
        if later:
            count=later[-1].read_text().splitlines()[4]
            lines.extend([f'[Latest {scope} run · {later[-1].name[:10]}](test-runs/{later[-1].name}) · {count}', ''])
    lines.extend(phone_queue(checks,latest))
    for label,ids in [
        ('Partial delivery', [k for k,c in checks.items() if c.state=='Partial' and k.startswith('R')]),
        ('Review needed', [k for k,c in checks.items() if c.flag=='!review' and needs_manual(c,latest.get((k,'manual')))])]:
        if ids:
            lines.extend([f"**{label}** · "+', '.join(f'[{k}]({checks[k].source})' for k in sorted(ids)), ''])
    if blockers:
        lines.extend(['**Needs attention** · '+', '.join(sorted(set(blockers))), ''])
    lines.extend(['| Area | Tracked | Automated passes | Device or review pending | Future |',
                  '|---|---:|---:|---:|---:|'])
    order=['Phone requests','Core app journeys']+[a for a in areas if a not in
        ('Phone requests','Core app journeys','Project workflow')]+['Project workflow']
    for area in order:
        if area in totals:
            n=totals[area]
            lines.append(f"| {area} | {n['all']} | {n['passed']} | {n['pending']} | {n['future']} |")
    lines.extend(['','Some checks overlap. For example, the verb wall is one request with separate checks for recommendations, rings and pronoun progress. A passed simulation can still need a phone check.',''])
    for area in order:
        if area not in areas:
            continue
        items=areas[area]
        lines.extend(['## '+area,'','| Feature | Delivery | Last automated check | Other evidence |',
                      '|---|---|---|---|',*items,''])
    return '\n'.join(lines).rstrip()+'\n',blockers


def report(checks, write=False):
    page,blocked=render(checks,history())
    if write:
        STATUS.write_text(page)
    if not STATUS.exists() or STATUS.read_text()!=page:
        raise ValueError('Test status is outdated. Run python3 scripts/acceptance.py refresh to display gaps, then test the affected IDs.')
    if blocked:
        raise ValueError('Checks need attention: '+', '.join(sorted(set(blocked))))
    print(f'{len(checks)} tracked outcomes · evidence index current')


def record(checks, selected, run, scope):
    current=catalog()
    if checks!=current:
        raise ValueError('Criteria or bindings changed during verification. Repeat the affected run.')
    rows=list(rows_for_run(checks,selected,run))
    if not rows:
        raise ValueError('No automated outcomes selected')
    path=write_log(checks,rows,run,scope)
    print('Saved',path.relative_to(ROOT))
    report(checks,write=True)


def audit(checks,days,dry_run=False):
    latest=history()
    plan=audit_plan(checks,latest,days)
    suites={s for key in plan for s in checks[key].suites}
    missing=ROUTES-{s for k in plan if plan[k]=='navigation' for s in checks[k].suites}
    if missing:
        raise ValueError('Bind the navigation audit to all required routes: '+', '.join(sorted(missing)))
    retained=sum(bool(c.suites) for c in checks.values())-len(plan)
    summary=(f'Automated outcomes selected · {len(plan)}. {len(suites)} checks scheduled · '
             f'{retained} recent matching passes outside the selection. '
             f'Only passes younger than {days} days qualify. Navigation runs every time.')
    print(summary)
    for reason in sorted(set(plan.values())):
        print(reason,', '.join(k for k in plan if plan[k]==reason))
    for label,keys in [
        ('Partial delivery',[k for k,c in checks.items() if c.state=='Partial']),
        ('Pending on phone',[k for k,c in checks.items() if c.flag=='!device' and needs_manual(c,latest.get((k,'manual')))]),
        ('Review needed',[k for k,c in checks.items() if c.flag=='!review' and needs_manual(c,latest.get((k,'manual')))]),
        ('Open failures or incomplete results',[key+'/'+lane for (key,lane),row in latest.items() if row[1]!='Pass']),
    ]:
        if keys:
            print(label,', '.join(sorted(keys)))
    if dry_run:
        print('Dry run. No checks executed or dates changed.')
        return
    run=collect(suites)
    run['audit']=summary+' A failed or incomplete shared check also flags other affected rows.'
    record(checks,set(plan),run,'audit')


def witness(checks,key,kind,result,note,version=None):
    c=checks[key]
    if c.flag!='!'+kind:
        raise ValueError('Only a matching device or review check may be recorded here')
    if version and version!=app_version():
        raise ValueError('Reported version differs from this build. Verify against the matching version before recording.')
    if not note.strip() or len(note)>350 or any(x in note for x in ('\n','\r','|','<','>')):
        raise ValueError('Provide a short, public-safe observation on one line')
    time=utc()
    revision=subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
    path=write_log(checks,[(key,result,note)],dict(start=time,end=time,app=app_id(),revision=revision),kind)
    print('Saved',path.relative_to(ROOT))
    report(checks,write=True)


def brief(checks,keys):
    latest=history()
    for key in keys:
        c=checks[key]
        print(key,c.title,'·',c.state,'·',c.source)
        print(c.goal)
        if c.flag=='!device' and key in PHONE:
            print(PHONE[key][1])
        print('Checks',*c.suites,c.flag)
        if c.suites:
            print('Run with python3 scripts/acceptance.py run',key)
        for lane in ('auto','manual'):
            if (key,lane) in latest:
                _,state,digest,file=latest[key,lane]
                print(lane,state if digest==c.stamp else 'RETEST','docs/test-runs/'+file+'#'+key)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    cmds=parser.add_subparsers(dest='action',required=True)
    for name in ('check','refresh'):
        cmds.add_parser(name)
    cmds.add_parser('brief').add_argument('ids',nargs='+')
    cmds.add_parser('run').add_argument('ids',nargs='*')
    smart=cmds.add_parser('audit',help='Run navigation and recheck missing, failed, changed or old results')
    smart.add_argument('--max-age-days',type=int,default=AUDIT_DAYS,help='Reuse matching passes younger than this many days (default 7)')
    smart.add_argument('--dry-run',action='store_true',help='Display the selection without running or logging tests')
    manual=cmds.add_parser('observe')
    manual.add_argument('id')
    manual.add_argument('kind',choices=['device','review'])
    manual.add_argument('result',choices=RESULTS)
    manual.add_argument('note')
    manual.add_argument('--version',help='Check the reported version against this build before writing')
    args=parser.parse_args()
    checks=catalog()
    keys=getattr(args,'ids',[]) or ([args.id] if args.action=='observe' else [])
    unknown=set(keys)-checks.keys()
    if unknown:
        raise ValueError('Unknown IDs '+str(sorted(unknown)))
    if args.action=='brief':
        return brief(checks,keys)
    if args.action=='observe':
        return witness(checks,args.id,args.kind,args.result,args.note,args.version)
    if args.action=='audit':
        return audit(checks,args.max_age_days,args.dry_run)
    if args.action!='run':
        return report(checks,write=args.action=='refresh')
    selected=set(keys) or set(checks)
    if keys:
        for key in selected:
            if not checks[key].suites:
                raise ValueError(f'{key} has no automatic checks. See brief {key}.')
    else:
        import checkpoint
        print(checkpoint.run('node','scripts/content-review.mjs','--check'))
        checkpoint.verify(check_tests=False)
    suites={t for key in selected for t in checks[key].suites}
    run=collect(suites)
    record(checks,selected,run,'focused' if keys else 'full')


if __name__=='__main__':
    try:
        main()
    except (ValueError,RuntimeError,FileExistsError) as err:
        sys.exit(str(err))
