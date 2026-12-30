"""Offline, synthetic mobile UX gallery. Run from the repo root. See docs/VISUAL-QA.md."""
import argparse
import hashlib
import json
import shutil
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path

from qa_run import ROOT, app_id
from visual_report import build

HERE = Path(__file__).parent
METRICS = (HERE/'visual_metrics.js').read_text()
SIZES = {412:(915,'dark'), 320:(660,'light')}
PROFILES = ('new','returning','intermediate','mastered','mistake','behind','ahead','offline')
DEFAULT = ROOT/'.visual-qa'
PORTABLE = ROOT/'tests'/'visual-reference.json'
SEED = """async profile=>{
  const {load,save}=await import('./js/store.js');
  const {today}=await import('./js/goal-calendar.js');
  const {defaultSections}=await import('./js/trip-sections.js');
  const {addDays,draftTrip}=await import('./js/trip-plan.js');
  const {recordWord,observe}=await import('./js/review.js');
  const {topicEntry}=await import('./js/topics.js');
  const {uniqueCards}=await import('./js/catalog.js');
  const st=load();
  Object.assign(st.settings,{mode:'type',advanceSeconds:0,sound:false,autoMic:false,autoplay:false});
  if(['returning','behind','ahead'].includes(profile)){
    const start=addDays(today(),profile==='behind'?-1:0);
    st.settings.learningGoal=draftTrip(st,{by:addDays(start,60),groups:defaultSections},null,start);
  }
  if(['returning','intermediate','mastered'].includes(profile)){
    Object.assign(st.settings,{wordTheme:'theme-25',wordThemes:['theme-25']});
    const colors=topicEntry('theme-25',st).topic.items;
    if(profile==='returning') colors.slice(0,8).forEach((c,i)=>recordWord(st,c,i<4?'recalled':'seen'));
    else {
      const high=profile==='mastered';
      const {keyFor}=await import('./js/stars.js');
      const items=new Map([...uniqueCards.slice(0,high?450:100),...colors].map(c=>[keyFor(c.source || c),c]));
      for(const c of items.values()) observe(st,c,high?'mastered':'recalled');
    }
  }
  save(st);
  localStorage.setItem('ruleta.guide.v1','1');
}"""


def assess(m):
    errors, notes = [], list(m.get("orient",[]))
    if m['overflow']>1: errors.append(f"horizontal overflow {m['overflow']} px")
    if not m['words']: errors.append('empty surface')
    if m['broken']: errors.append('visible image failed')
    for key, label in [('small','Check 44 px'),('clips','Possible label clip'),('duplicates','Repeated name')]:
        if m[key]: notes.append(label+' · '+', '.join(m[key][:3]))
    if len(m['primaries'])>1: notes.append('Competing yellow actions')
    if m['overlay']>1: notes.append('Stacked dialogs')
    if m['controls']>14 and m['surface']!='plan-calendar': notes.append('Many visible controls')
    if m['words']>120 and m['surface'] not in ('v-home','v-map','v-town'): notes.append('Long page')
    return errors, notes


class Tour:
    def __init__(self, page, url, profile, folder, rows):
        self.p, self.url, self.profile, self.folder, self.rows = page,url,profile,folder,rows
        self.width = page.viewport_size['width']
        self.taps = 0

    def start(self, fragment=''):
        self.p.goto(self.url+fragment, wait_until='domcontentloaded')
        self.p.wait_for_selector('[data-started]',state='attached')
        self.taps = 0

    def tap(self, selector):
        self.p.locator(selector).first.click()
        self.taps += 1

    def snap(self, name, ready, note='', budget=None):
        p = self.p
        target = p.locator(ready).first
        target.wait_for(state='visible')
        m = p.evaluate(METRICS)
        errors, notes = assess(m)
        if budget and self.taps>budget: notes.append(f'Route exceeds {budget} taps')
        key = f'{self.width}-{self.profile}-{name}'
        png = p.screenshot(path=self.folder/(key+'.png'),animations='disabled',caret='hide',timeout=15000)
        self.rows.append(dict(id=key,name=name,profile=self.profile,width=self.width,taps=self.taps,
                              question=note,digest=hashlib.sha256(png).hexdigest(),metrics=m,errors=errors,notes=notes))

    def run(self):
        p, profile = self.p, self.profile
        tap, shot = self.tap, self.snap
        self.start()
        if profile=='new':
            shot('first-visit','.welcome-open','Check competition between discovery and starting the path')
            tap('.welcome-open')
            shot('trial','.welcome-choice')
            tap('.welcome-choice[data-outcome=retry]')
            shot('retry','.welcome-result[data-reply=again]')
            tap('.welcome-choice[data-outcome=correct]')
            shot('success','.welcome-go')
            tap('.welcome-alt')
            shot('placement','.welcome-body')
            tap('#welcome .welcome-heading button')
            self.start()
            if p.is_visible('.welcome-open'): raise ValueError('Dismissed guide reappeared')
            tap('#tabs [data-v=settings]')
            shot('settings','#welcome-settings','Are cloud and file backup visibly related?')
            tap('#welcome-settings')
            shot('guide-replay','#welcome[open]','Is the first useful action visible without reading a manual?',2)
            tap('#welcome .welcome-heading button')
            tap('#cloud-panel summary')
            shot('account','#cloud-google','Find sign-in, local progress and recovery')
            self.start('#compte')
            shot('shared-link','#cloud-practice','Can a friend start without an account?')
            tap('#cloud-practice')
            shot('local-start','#next-step',budget=1)
            return
        p.evaluate(SEED,profile)
        self.start()
        if profile=='returning':
            shot('home','#next-step')
            tap('#next-step')
            shot('resume','#objectives[open]',budget=1)
            self.start()
            tap('#goal-open')
            shot('today','.calendar-open','Is today separate from editing the plan?')
            tap('.calendar-open')
            shot('calendar','.plan-calendar',budget=2)
            self.start()
            tap('#memory-play')
            shot('words','.word-fast')
            tap('.word-more summary')
            shot('choices','.word-library')
            tap('.word-library')
            shot('filtered-list','.my-words','How far down is the first editable word?',3)
            self.start()
            tap('#memory-play')
            tap('.word-fast')
            shot('recall','.free-round input:visible',budget=2)
            tap('.free-round .shell-back')
            shot('return','.word-current')
            if 'couleurs' not in p.inner_text('.word-current'): raise ValueError('Back lost colours')
            self.start()
            tap('#tabs [data-v=map]')
            shot('map','[data-path=theme-25]')
            tap('[data-path=theme-25]')
            shot('unit','.lobby-modes','Compare active tier, visible totals and the start action')
            tap('.lobby-modes')
            shot('custom','.subject-modes')
            self.start()
            tap('#tabs [data-v=lexicon]')
            shot('lexicon','#v-lexicon')
            tap('#tabs [data-v=settings]')
            tap('[aria-controls=prefs-learning]')
            shot('preferences','#prefs-learning')
        if profile=='intermediate':
            tap('#choose')
            shot('verbs','.verb-tile')
            tap('.verb-tile[data-group=er]')
            shot('tense','dialog[open] :text("Pratiquer -ER")')
            self.start()
            tap('#speaking')
            shot('speak','#speech-shelf[open]','Can you tell grammar links and dialogue links apart?')
            tap('#speech-shelf .quiz-back')
            shot('situations','#talk-search')
            self.start()
            tap('#speaking')
            tap('.cali-start')
            shot('conversation','.cali')
            self.start()
            tap('#more-paths summary')
            p.locator('#more-paths summary').evaluate('el=>el.scrollIntoView()')
            shot('activities','#rules-open')
            tap('#rules-open')
            shot('rules','.rule-room')
            tap('.rule-family[data-group=usage]')
            shot('grammar','[data-drill=duo]')
            tap('[data-drill=duo]')
            shot('challenge','.rule-room :text("Je ne sais pas")',budget=3)
        if profile=='mastered':
            tap('#memory-play')
            shot('known','.word-current')
            tap('.word-current')
            shot('completed-unit','.lobby-modes','Check progress with previously mastered words')
            self.start()
            tap('#more-paths summary')
            tap('#my-words')
            shot('long-library','.my-words')
        if profile=='mistake':
            self.start('#erreurs')
            shot('empty','#review-empty')
            p.evaluate("""async()=>{
              const {load,save}=await import('./js/store.js');
              const {uniqueCards}=await import('./js/catalog.js');
              const {openRecall}=await import('./js/recall.js');
              const st=load();
              openRecall(st,()=>save(st),[uniqueCards.find(c=>c.es==='son las tres y cuarto')]);
            }""")
            field=p.locator('.recall form:not(.part-practice) input')
            field.fill('Son los tres y cuarto')
            field.press('Enter')
            shot('feedback','.correction .target mark','Does the tip explain las rather than cuarto?')
            if p.inner_text('.correction .target mark')!='las': raise ValueError('Incorrect error span')
            tap('.recall .quiz-next')
            shot('results','.recall :text("Terminer")')
            tap('.recall header .shell-back')
            self.start('#erreurs')
            shot('review','#v-errors','One mistake. Check for double counting across queues.')
        if profile=='behind':
            shot('late-home','#next-step')
            tap('#goal-open')
            tap('.plan-late summary')
            shot('overdue','.plan-late .plan-item')
        if profile=='ahead':
            tap('#next-step')
            root=p.locator('#objectives')
            for i in range(2):
                for label in ['J’ai répondu à voix haute','Objectif atteint','Résultats']:
                    root.get_by_text(label,exact=True).click()
                    self.taps+=1
                if not i:
                    shot('daily-win','.day-prize')
                    tap('#objectives .goals-body .start')
            root.get_by_text('Arrêter ici',exact=True).click()
            self.start()
            shot('early-home','#next-step')
            tap('#goal-open')
            tap('.calendar-open')
            shot('early-calendar','.plan-calendar [data-day="2026-07-16"].won')
            if p.is_visible('.plan-calendar [data-day="2026-07-16"].practised'):
                raise ValueError('Early finish created a false streak')
        if profile=='offline':
            p.context.set_offline(True)
            tap('#tabs [data-v=settings]')
            tap('#offline-kit summary')
            shot('offline-status','#offline-kit[open]','Network lost after launch. Can I identify the next recovery action?')
            tap('#offline-kit summary')
            tap('#cloud-panel summary')
            shot('offline-account','#cloud-panel[open]')


def capture(browser,url,out,widths=SIZES,profiles=PROFILES):
    rows, failures = [], []
    for width in widths:
        height,theme=SIZES[width]
        for profile in profiles:
            errors=[]
            context=browser.new_context(viewport=dict(width=width,height=height),locale='fr-CA',
                timezone_id='America/Bogota',color_scheme=theme,reduced_motion='reduce',
                service_workers='block',is_mobile=True,has_touch=True,
                proxy={'server':'http://127.0.0.1:1','bypass':'127.0.0.1'})
            context.add_init_script("""let seed=42;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);""")
            p=context.new_page()
            p.set_default_timeout(6000)
            p.set_default_navigation_timeout(30000)
            p.on('pageerror',lambda err:errors.append(str(err)[:150]))
            p.clock.set_fixed_time(datetime(2026,7,15,17,tzinfo=timezone.utc))
            count=len(rows)
            try:
                Tour(p,url,profile,out,rows).run()
            except Exception as exc:
                import traceback
                traceback.print_exc(limit=3)
                errors.append(str(exc)[:250])
                try:
                    p.screenshot(path=out/f'{width}-{profile}-failure.png',timeout=3000)
                except Exception:
                    pass
            finally:
                context.close()
            if count==len(rows): errors.append('No captures')
            failures.extend(f'{width} {profile} · {s}' for s in errors)
            print(f'{width} {profile} · {len(rows)-count} views',errors or '',flush=True)
    return rows, failures


def baseline(base, name, portable=False):
    folder=base/name
    if folder.parent!=base or not name.startswith('run-') or folder.is_symlink():
        raise ValueError('Choose a gallery run directory by name')
    data=json.loads((folder/'results.json').read_text())
    actual={(r['width'],r['profile']) for r in data.get('rows',[])}
    if data['failures'] or actual!={(w,p) for w in SIZES for p in PROFILES}:
        raise ValueError('Reference must be a full run without failures')
    if portable:
        minimal={key:data[key] for key in ('app','browser','revision')}
        minimal['rows']=[{k:r[k] for k in ('id','profile','width','digest','taps')} for r in data['rows']]
        PORTABLE.write_text(json.dumps(minimal,indent=2)+'\n')
        return
    dest=base/'baseline'
    if dest.exists():
        raise ValueError('Archive the old baseline directory before replacing it')
    shutil.copytree(folder,dest)
    print('Saved reference',name)


def run(browser,base=DEFAULT,widths=SIZES,profiles=PROFILES):
    from smoke import QuietHandler, ThreadingHTTPServer, Thread
    class Local(QuietHandler):
        disable_nagle_algorithm=True
        def end_headers(self):
            self.send_header('Cache-Control','public, max-age=900')
            self.send_header('Content-Security-Policy', "default-src 'self' data: blob: 'unsafe-inline' 'wasm-unsafe-eval'")
            super().end_headers()
    with ThreadingHTTPServer(('127.0.0.1',0),Local) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            render(browser,f'http://127.0.0.1:{server.server_port}/',base,widths,profiles)
        finally:
            server.shutdown()


def render(browser,url,base,widths,profiles):
    base.mkdir(parents=True,exist_ok=True)
    out=Path(tempfile.mkdtemp(prefix='run-',dir=base))
    rows,failures=capture(browser,url,out,widths,profiles)
    for r in rows:
        failures.extend(f"{r['id']} · {error}" for error in r['errors'])
    manifest=dict(widths=list(widths),profiles=list(profiles),app=app_id(),browser=browser.version,revision=subprocess.check_output(
        ['git','rev-parse','--short','HEAD'],text=True,cwd=ROOT).strip(),rows=rows,failures=failures)
    if PORTABLE.exists():
        manifest['portable']=json.loads(PORTABLE.read_text())
    ref=base/'baseline'
    build(out,manifest,ref if (ref/'results.json').is_file() else None)
    (base/'latest.txt').write_text(out.name+'\n')
    print(out/'index.html',flush=True)
    if failures: raise RuntimeError(f'{len(failures)} visual checks failed')


if __name__=='__main__':
    from smoke import which, sync_playwright
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--widths',nargs='+',type=int,choices=list(SIZES),default=list(SIZES))
    parser.add_argument('--only',nargs='+',choices=PROFILES,default=PROFILES)
    parser.add_argument('--out',type=Path,default=DEFAULT)
    parser.add_argument('--baseline',metavar='RUN',help='Save a reviewed full run as reference')
    parser.add_argument('--portable',action='store_true',help='With --baseline, update the tracked technical reference instead')
    args=parser.parse_args()
    if args.portable and not args.baseline:
        parser.error('--portable requires --baseline')
    if args.baseline:
        baseline(args.out,args.baseline,args.portable)
    else:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
            run(browser,args.out,args.widths,args.only)
