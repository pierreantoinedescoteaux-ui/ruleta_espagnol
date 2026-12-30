"""Aggregate observations without dropping unclicked controls or crediting failed routes."""
from collections import defaultdict
from html import escape
from html.parser import HTMLParser
from hashlib import sha256
import argparse
import json
from pathlib import Path

from action_audit import BASE,REFERENCE,summarize,stats
from qa_run import ROOT,app_id
from visual_gallery import PROFILES,SIZES,run_dir

def token(row):
    return sha256((row['surface']+'\0'+row['key']).encode()).hexdigest()[:24]

def status(row):
    return 'Exercised' if row['used'] else 'Disabled only' if row['disabled'] else 'Untried'

def dictionary_row(row):
    if row['surface']=='dialog.lex-quiz.topic-hub':
        return row['key'].startswith('details.topic-word summary ')
    return row['surface'] in ('#v-lexicon','dialog.lex-quiz.free-book') and row['key'].startswith('details summary ')

def shortlist(rows):
    """Fold only repeated dictionary rows in the reading queue. Keep every action as evidence."""
    groups={}
    for r in rows:
        key=r['key']
        if dictionary_row(r):
            key='details summary · dictionary rows'
        group=groups.setdefault((r['surface'],key,status(r)),dict(screen=r['surface'],control=key,
            status=status(r),count=0,example=r['key'],journey=r['seen'][0]))
        group['count']+=1
    return sorted(groups.values(),key=lambda x:(x['status']!='Untried',x['screen'],x['control']))

def inspect(folder,focused=None):
    data=json.loads((folder/'results.json').read_text())
    runs=json.loads((folder/'actions.json').read_text())['runs']
    if focused:
        extra=json.loads(focused.read_text())
        if extra['app']!=data['app']:raise ValueError('Stale focused run')
        runs={**runs,**extra['runs']}
    rows=summarize(runs)
    ref=json.loads(REFERENCE.read_text()) if REFERENCE.exists() else {}
    known=set(ref.get('keys',[]))
    fresh=[r for r in rows if known and token(r) not in known]
    seen=stats(rows)
    (folder/'controls.json').write_text(json.dumps(dict(summary=seen,new=fresh,actions=rows,
        reference=ref.get('app')),ensure_ascii=False,indent=1))
    queue=shortlist(fresh if known else rows)
    (folder/'action-review.json').write_text(json.dumps(dict(summary=seen,reference=ref.get('app'),
        failed=[k for k,v in runs.items() if not v['passed']],inspect=queue),ensure_ascii=False,indent=1))
    print('Actions',seen,'·',len(fresh) if known else 'no baseline','new ·',len(queue),'to inspect')
    return data,runs

def merge_retry(sweep,repeat):
    # Keep the original record. Supplement only failures on this exact build.
    failed={name for name,r in sweep['runs'].items() if not r['passed']}
    if not failed or set(repeat['runs'])!=failed or repeat['app']!=sweep['app']:
        raise ValueError('Supply a same-build focused run of just the failed routes')
    if not all(r['passed'] for r in repeat['runs'].values()):
        raise ValueError('Unresolved retry')
    return dict(sweep,runs={**sweep['runs'],**repeat['runs']},complete=True,retried=sorted(failed))

def combine(data,gallery,sweep,extras=()):
    from smoke import CHECKS
    if data['app']!=sweep['app'] or data['app']!=app_id():
        raise ValueError('Use captures from the same app build')
    expected={fn.__name__ for fn in CHECKS if fn.__name__!='visual_gallery'}
    if set(sweep['runs'])!=expected or not sweep['complete']:
        raise ValueError('A partial browser sweep cannot replace the action reference')
    if data['failures'] or data['removed'] or set(gallery)!={f'{w}-{p}' for w in SIZES for p in PROFILES}:
        raise ValueError('Requires a complete visual matrix')
    runs={**gallery,**sweep['runs']}
    for extra in extras:
        if extra['app']!=data['app']:raise ValueError('Stale supplementary runs')
        if set(extra['runs']) & set(runs):raise ValueError('Duplicate route name')
        runs.update(extra['runs'])
    if any(not v['passed'] for v in runs.values()):raise ValueError('Failed action route')
    return summarize(runs)

class NamedControls(HTMLParser):
    """Cheap second denominator. A hidden or retired route can be absent from every run."""
    def __init__(self,source):
        super().__init__()
        self.ids=set()
        self.feed(source)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if a.get('id') and a.get('type')!='hidden' and (tag in ('button','select','textarea','input','summary') or (tag=='a' and 'href' in a)):
            self.ids.add('#'+a['id'])

def static_coverage(rows):
    names=NamedControls((ROOT/'index.html').read_text()).ids
    seen={row['key'] for row in rows}
    used={row['key'] for row in rows if row['used']}
    return dict(named=len(names),used=len(names&used),untried=sorted((names&seen)-used),absent=sorted(names-seen))

def document(rows,app):
    counts=stats(rows)
    inventory=static_coverage(rows)
    reading=shortlist(rows)
    gaps=sum(1 for r in reading if r['status']=='Untried')
    lines=['# Click coverage by screen','',
        '[UX board](UI-BOARD.md) · [Repeat this check](VISUAL-QA.md) · Synthetic build `'+app+'`','',
        f"{counts['exercised']} exercised · {counts['untried']} untried · {counts['disabled_only']} disabled only · {len(rows)} observed control groups.",
        '', 'Each key is local to a screen. Repeated rows and some variants share a key. A trusted click or change in a passing route establishes use. It cannot confirm every result or the design. Missing states, gestures and controls without recognizable markup are outside the denominator. Never equate this with a percentage of the whole app.',
        '', f"The shorter reading queue has {gaps} untried entries after grouping repeated dictionary summaries on each screen. Each exercise still needs its own evidence.",
        '', 'Prioritize frequent learner decisions and recovery. Pick a control, assert the intended destination and return path, then add the case to a reusable journey. Keep real authentication, purchases, destructive actions and external sends outside generic exploration. The full filterable inventory is generated locally in `.visual-qa/controls.html`.',
        '', '## Static cross-check', '',
        f"Named HTML controls · {inventory['named']} total · {inventory['used']} exercised · {len(inventory['untried'])} observed without interaction · {len(inventory['absent'])} never observed. This separate inventory includes conditional screens and excludes dynamically created controls.",
        '', 'Not observed · '+', '.join('`'+escape(x)+'`' for x in inventory['absent']) if inventory['absent'] else 'All named controls were observed.',
        '', 'Observed but untried · '+', '.join('`'+escape(x)+'`' for x in inventory['untried']) if inventory['untried'] else 'All observed named controls were exercised.',
        '', '## Rendered actions by surface', '', '| Screen | Used | To try | Grouped to try | Disabled only | Sample gaps |','|---|---:|---:|---:|---:|---|']
    screens=defaultdict(list)
    for row in rows:screens[row['surface']].append(row)
    for key,group in sorted(screens.items(),key=lambda x:(-stats(x[1])['untried'],x[0])):
        counts=stats(group)
        # Never publish arbitrary text, test responses or learner values.
        remaining=sum(1 for r in shortlist(group) if r['status']=='Untried')
        ids=[r['key'] for r in group if status(r)=='Untried' and r['key'].startswith('#') and ' ' not in r['key']]
        samples=', '.join('`'+escape(name)+'`' for name in ids[:3])
        lines.append(f"| `{escape(key)}` | {counts['exercised']} | {counts['untried']} | {remaining} | {counts['disabled_only']} | {samples or '—'} |")
    return '\n'.join(lines)+'\n'

def write_html(rows,path,title):
    cards=[]
    repeated=set()
    for row in sorted(rows,key=lambda r:(status(r)!='Untried',r['surface'],r['key'])):
        group=(row['surface'],status(row))
        duplicate=False
        if dictionary_row(row):
            duplicate=group in repeated
            repeated.add(group)
        label=escape(row['label'] or row['key'])
        seen=escape(', '.join(row['seen']))
        used=escape(', '.join(row['used']) or '—')
        cards.append(f"""<article data-duplicate="{int(duplicate)}" data-state="{status(row)}"><small>{escape(row['surface'])}</small><b>{label}</b>
        <code>{escape(row['key'])}</code><strong>{status(row)}</strong>
        <details><summary>Test journeys</summary><p>Exercised in {used}</p><p>Observed in {seen}</p></details></article>""")
    m=stats(rows)
    path.write_text(f"""<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Ruleta · Click coverage</title><style>
body{{max-width:1090px;margin:auto;padding:18px;background:#fff8e7;color:#36213a;font:16px/1.45 system-ui}}
nav,main{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:12px}}
nav{{position:sticky;top:0;padding:12px;background:#37213b;color:#fff;border-radius:14px;margin:20px 0;align-items:center}}
select,input{{height:44px;box-sizing:border-box;min-width:0;border-radius:9px;border:0;padding:8px;font:inherit}}
article{{background:white;border-radius:18px;border:1px solid #e9dec8;padding:16px;overflow-wrap:anywhere}}
b,code,strong{{display:block;margin:6px 0}}small,strong{{color:#00665d}}summary{{cursor:pointer;min-height:40px}}
article[data-state=Untried] strong{{color:#97364a}}
</style><h1>Ruleta · {escape(title)}</h1>
<p>{m['exercised']} exercised · {m['untried']} untried · {m['disabled_only']} disabled only</p>
<p>Observed control groups in synthetic journeys. Variants can share a key. Exercised means the browser used it in a passing test. Some screens may still be undiscovered.</p>
<nav><input type=search aria-label="Search" placeholder="Screen, action or test"><select aria-label="Status"><option>All</option><option>Untried</option><option>Exercised</option><option>Disabled only</option></select><label><input type=checkbox checked style="height:auto"> Group dictionary rows</label><span aria-live=polite></span></nav>
<main>{''.join(cards)}</main><script>
const q=document.querySelector('input'),fold=document.querySelector('[type=checkbox]'),s=document.querySelector('select');
function show(){{let n=0;for(const a of document.querySelectorAll('article')){{
a.hidden=(fold.checked&&!q.value.trim()&&a.dataset.duplicate==='1')||(s.value!=='All'&&a.dataset.state!==s.value)||!a.textContent.toLowerCase().includes(q.value.trim().toLowerCase());if(!a.hidden)n++;
}}document.querySelector('nav span').textContent=n+' visible'}}
q.oninput=fold.onchange=s.onchange=show;show()
</script></html>""")

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('run',help='Gallery folder name or latest')
    parser.add_argument('--focused',type=Path,help='Include selected browser checks from this build in the local reading queue')
    parser.add_argument('--publish',action='store_true',help='Update tracked technical inventory after an explicit complete sweep')
    parser.add_argument('--extra',type=Path,nargs='+',default=[])
    parser.add_argument('--retest',type=Path,help='Same-build result from rerunning the failed checks alone')
    args=parser.parse_args()
    folder=run_dir(BASE,(BASE/'latest.txt').read_text().strip() if args.run=='latest' else args.run)
    if args.publish and args.focused:parser.error('Focused evidence is local only')
    data,gallery=inspect(folder,args.focused)
    if args.publish:
        sweep=json.loads((BASE/'interactions.json').read_text())
        if args.retest:
            if args.retest.stat().st_mtime<(BASE/'interactions.json').stat().st_mtime:
                raise ValueError('Retry predates the sweep')
            sweep=merge_retry(sweep,json.loads(args.retest.read_text()))
        rows=combine(data,gallery,sweep,[json.loads(p.read_text()) for p in args.extra])
        (BASE/'action-review.json').write_text(json.dumps(shortlist(rows),ensure_ascii=False,indent=1))
        print('All observed groups',stats(rows))
        print('Static controls',static_coverage(rows))
        write_html(rows,BASE/'controls.html','Action inventory')
        note='\nFailed on the first run and passed on a separate retry · '+', '.join(sweep['retried'])+'\n' if sweep.get('retried') else ''
        (ROOT/'docs/UI-ACTIONS.md').write_text(document(rows,data['app'])+note)
        REFERENCE.write_text(json.dumps(dict(app=data['app'],counts=stats(rows),keys=sorted(map(token,rows))),indent=1)+'\n')
    else:write_html(summarize(gallery),folder/'controls.html','Gallery actions')
if __name__=='__main__':main()
