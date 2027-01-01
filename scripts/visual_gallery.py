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
from visual_report import build, blind
from action_audit import Trace, summarize, stats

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
        self.trace = Trace(page)
        self.taps = 0

    def start(self, fragment=''):
        # Navigating to the same fragment can reuse the old in-memory state.
        # A start must actually reopen the saved learner.
        if fragment and self.p.url.startswith(self.url):
            self.p.goto('about:blank')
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
        self.trace.snapshot()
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
            def close_guide():
                tap('#welcome .welcome-heading button')
                p.locator('#welcome').wait_for(state='detached')
                # history.back() completes after the close event. The gallery
                # serves a strict CSP, so wait on popstate without string eval.
                p.evaluate("""async()=>{
                    if (!history.state?.welcome) return;
                    await new Promise((resolve,reject)=>{
                        const timer=setTimeout(()=>reject(Error('Guide history did not close')),5000);
                        addEventListener('popstate',()=>{clearTimeout(timer);resolve()},{once:true});
                    });
                    if (history.state?.welcome) throw Error('Guide still active');
                }""")
            shot('first-visit','.welcome-open','Check competition between discovery and starting the path')
            tap('.welcome-open')
            shot('trial','.welcome-choice')
            tap('.welcome-choice[data-outcome=retry]')
            shot('retry','.welcome-result[data-reply=again]')
            tap('.welcome-choice[data-outcome=correct]')
            shot('success','.welcome-go')
            tap('.welcome-alt')
            shot('placement','.welcome-body')
            close_guide()
            self.start()
            if p.is_visible('.welcome-open'): raise ValueError('Dismissed guide reappeared')
            tap('#tabs [data-v=settings]')
            shot('settings','#welcome-settings','Are cloud and file backup visibly related?')
            tap('#welcome-settings')
            shot('guide-replay','#welcome[open]','Is the first useful action visible without reading a manual?',2)
            close_guide()
            self.start()
            tap('#tabs [data-v=settings]')
            p.locator('#btn-export').scroll_into_view_if_needed()
            shot('settings-files','#btn-export',budget=2)
            self.start()
            tap('#tabs [data-v=settings]')
            tap('#cloud-panel summary')
            shot('account','#cloud-google','Find sign-in, local progress and recovery',budget=2)
            # Test the invitation as a first launch, independently of the guide replay.
            p.evaluate('localStorage.clear()')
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
            tap('.calendar-detail button.plan-challenge')
            shot('scheduled-lesson','#objectives[open]',budget=3)
            self.start()
            tap('#goal-open')
            tap('.plan-edit')
            shot('edit','.trip-date input','Can you tell the month without guessing the browser locale?')
            if 'sept.' not in p.inner_text('.trip-date'): raise ValueError('Missing French date')
            self.start()
            tap('#memory-play')
            shot('words','.word-fast')
            tap('.word-fresh')
            shot('discover','.pass-preview .study-ready',budget=2)
            if '3 sur 5' not in p.inner_text('.study-hint') or not p.is_visible('.flow-progress .meter-unit'):
                raise ValueError('Batch or question count not explained')
            tap('.free-round .shell-back')
            p.wait_for_selector('.word-current')
            if 'couleurs' not in p.inner_text('.word-current'): raise ValueError('New batch lost theme')
            # Measure the next destination from Home, without the previous detour.
            self.start()
            tap('#memory-play')
            tap('.word-more summary')
            shot('choices','.word-library',budget=2)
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
            self.start()
            tap('#memory-play')
            tap('.word-more summary')
            tap('.word-custom')
            tap('.format-card[data-mode=words]')
            tap('.run-formats')
            p.wait_for_selector('.pass-preview .study-ready, .free-round .quiz-choices button')
            if p.is_visible('.pass-preview .study-ready'):
                tap('.pass-preview .study-ready')
            shot('quiz','.free-round .quiz-choices button')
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
            tap('#more-paths > summary')
            p.locator('#more-paths > summary').evaluate('el=>el.scrollIntoView()')
            shot('activities','#rules-open')
            tap('#rules-open')
            shot('rules','.rule-room')
            tap('.rule-family[data-group=usage]')
            shot('grammar','[data-drill=duo]')
            # Measure the direct route from home separately from inspecting the rules catalogue.
            self.start()
            tap('#more-paths > summary')
            tap('#usage-open')
            tap('[data-drill=duo]')
            shot('challenge','.rule-room :text("Je ne sais pas")',budget=3)
        if profile=='mastered':
            tap('#memory-play')
            shot('known','.word-current')
            if 'Pays et langues' not in p.inner_text('.word-fast'): raise ValueError('Missing next theme')
            tap('.word-fast')
            shot('next','.pass-preview .study-ready',budget=2)
            if 'Pays et langues' not in p.inner_text('.free-round'): raise ValueError('Wrong next theme')
            tap('.free-round .shell-back')
            p.wait_for_selector('.word-current')
            if 'couleurs' not in p.inner_text('.word-current'): raise ValueError('Next theme changed filter')
            # Measure the next destination from Home, without the previous detour.
            self.start()
            tap('#memory-play')
            tap('.word-current')
            shot('completed-unit','.lobby-modes','Check progress with previously mastered words',budget=2)
            self.start()
            tap('#more-paths > summary')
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
            if (p.inner_text('.correction .target mark')!='las' or
                    p.inner_text('.correction-attempt mark')!='los'):
                raise ValueError('Incorrect error span')
            if 'féminin pluriel' not in p.inner_text('.recall-tip'): raise ValueError('Wrong article explanation')
            def check_saved():
                targets=p.evaluate("JSON.parse(localStorage['ruleta.v1']).repairs.map(r=>r.target)")
                if targets!=['las']: raise ValueError(f'Wrong persisted repair targets {targets}')
            check_saved()
            tap('.recall .quiz-next')
            shot('results','.recall :text("Terminer")')
            if not p.is_visible('.recall .review-phrases.quiz-next'): raise ValueError('Retry is hidden')
            tap('.recall button:text-is("Terminer")')
            p.wait_for_selector('.recall',state='detached')
            p.reload(wait_until='domcontentloaded')
            self.taps=0
            shot('review','#weak-phrases .review-play')
            check_saved()
            if p.is_visible('#review-empty'): raise ValueError('Saved repair missing after reload')
            if not p.is_visible('#linked-reviews') or 'Même expression' not in p.inner_text('#weak-phrases'):
                raise ValueError('Two reviews appear unrelated')
            tap('#weak-phrases .review-play')
            shot('retry','.recall .repair-meaning')
            if 'Son ___ cinco' not in p.inner_text('.recall h2'):
                raise ValueError('Expected a new time with the same article gap')
            self.contrasts()
            self.start('#erreurs')
            p.evaluate("""async()=>{
              const {load,save}=await import('./js/store.js');
              const {uniqueCards}=await import('./js/catalog.js');
              const {openRecall}=await import('./js/recall.js');
              const st=load();
              openRecall(st,()=>save(st),[uniqueCards.find(c=>c.es==='nosotras')]);
            }""")
            field.fill('nosotros')
            field.press('Enter')
            shot('subject','.flow-decide select','Do you understand the difference and the proposed rating?')
            if p.input_value('.flow-decide select')!='error': raise ValueError('Subject not marked for review')
            tap('.flow-decide .quiz-next')
            self.start('#erreurs')
            if not p.evaluate("""async()=>{
              const {load}=await import('./js/store.js');
              const {mistakes}=await import('./js/mistakes.js');
              return mistakes(load()).words.some(c=>c.es==='nosotras');
            }"""): raise ValueError('Subject review did not survive reopening')
            check_saved()
        if profile=='behind':
            shot('late-home','#next-step')
            if 'Faire connaissance' not in p.inner_text('#goal-catchup'): raise ValueError('Unnamed catch-up')
            tap('#goal-catchup')
            shot('catchup','#objectives .goals-body[data-task="a1-origine"]',budget=1)
            tap('#objectives .shell-back')
            p.wait_for_selector('#objectives',state='detached')
            p.wait_for_selector('#goal-catchup:focus')
            if p.evaluate("JSON.parse(localStorage['ruleta.v1']).settings.practiceDays"):
                raise ValueError('Back without an answer counted as practice')
            tap('#goal-open')
            if not p.is_visible('.plan-late .plan-item'): tap('.plan-late summary')
            shot('overdue','.plan-late .plan-item')
            if 'Présenter un proche' not in p.inner_text('.daily-editor footer .big'):
                raise ValueError('Unclear scheduled action')
            tap('.plan-late button.plan-challenge')
            p.wait_for_selector('#objectives .goals-body[data-task="a1-origine"]')
            for label in ['J’ai répondu à voix haute','Objectif atteint','Résultats','Voir mon plan']:
                p.locator('#objectives').get_by_text(label,exact=True).click()
            p.wait_for_selector('.daily-editor[open]')
            self.start()
            if p.is_visible('#goal-catchup') or p.get_attribute('#next-step','data-trip')!='a1-proche':
                raise ValueError('Catch-up displaced today’s lesson')
            if not p.evaluate("""()=>{
              const s=JSON.parse(localStorage['ruleta.v1']).settings;
              return s.learningGoal.slots.some(x=>x.day==='2026-07-14' && x.done==='2026-07-15')
                && s.practiceDays['2026-07-15']?.tasks['a1-origine']===1;
            }"""): raise ValueError('Catch-up assigned to the wrong day')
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
            if 'Demain · déjà fait' not in p.inner_text('#goal-trip'): raise ValueError('Missing early completion')
            if 'bonus' not in p.inner_text('#next-step').lower(): raise ValueError('Optional work looks assigned')
            tap('#goal-open')
            tap('.calendar-open')
            shot('early-calendar','.plan-calendar [data-day="2026-07-16"].won')
            if p.is_visible('.plan-calendar [data-day="2026-07-16"].practised'):
                raise ValueError('Early finish created a false streak')
        if profile=='offline':
            p.context.set_offline(True)
            tap('#tabs [data-v=settings]')
            tap('#offline-kit > summary')
            shot('offline-status','#offline-kit[open]','Network lost after launch. Can I identify the next recovery action?')
            tap('#offline-kit > summary')
            tap('#cloud-panel summary')
            shot('offline-account','#cloud-panel[open]')
            if p.is_enabled('#cloud-google') or not p.is_visible('.cloud-offline') or not p.is_visible('#cloud-practice'):
                raise ValueError('Offline account must offer local use and explain connection loss')
            p.context.set_offline(False)
            shot('offline-response','#cloud-google:enabled','Google sign-in returns on reconnection without auto-login')
            if p.is_visible('.cloud-offline'): raise ValueError('Offline warning survived reconnection')

    def contrasts(self):
        # Compare valid one-letter substitutions against genuine misspellings.
        # Read production cards and grading without changing the queued exercise.
        cases=self.p.evaluate('''async()=>{
          const {assessTurn}=await import('./js/flow-feedback.js');
          const {uniqueCards}=await import('./js/catalog.js');
          return ['nosotras','nosotros','ellas','ellos'].map(es=>{
            const card=uniqueCards.find(c=>c.es===es);
            const answer=es.slice(0,-2)+(es.endsWith('as')?'os':'as');
            const grade=text=>assessTurn({type:'recall',card},text).comparison.kind;
            return {es,answer,contrast:grade(answer),typo:grade(es.slice(0,-2)+'xs')};
          });
        }''')
        row=next(r for r in reversed(self.rows) if r['name']=='feedback' and r['profile']==self.profile and r['width']==self.width)
        row['checks']=cases
        slips=[c['answer']+' → '+c['es'] for c in cases if c['contrast']!='mismatch' or c['typo']!='typo']
        if slips: raise ValueError('Grading failed subject or typo control · '+', '.join(slips))


def capture(browser,url,out,widths=SIZES,profiles=PROFILES):
    rows, failures, traces = [], [], {}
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
            tour=None
            try:
                tour=Tour(p,url,profile,out,rows)
                tour.run()
            except Exception as exc:
                import traceback
                traceback.print_exc(limit=3)
                errors.append(str(exc)[:250])
                try:
                    p.screenshot(path=out/f'{width}-{profile}-failure.png',timeout=3000)
                except Exception:
                    pass
            finally:
                if tour:traces[f'{width}-{profile}']=tour.trace.report(not errors and len(rows)>count and not any(r['errors'] for r in rows[count:]))
                context.close()
            if count==len(rows): errors.append('No captures')
            failures.extend(f'{width} {profile} · {s}' for s in errors)
            print(f'{width} {profile} · {len(rows)-count} views',errors or '',flush=True)
    actions=summarize(traces)
    (out/'actions.json').write_text(json.dumps(dict(summary=stats(actions),runs=traces),ensure_ascii=False))
    return rows, failures


def run_dir(base, name):
    folder=base/name
    if folder.parent!=base or not name.startswith('run-') or folder.is_symlink():
        raise ValueError('Choose a gallery run directory by name')
    return folder


def baseline(base, name, portable=False):
    folder=run_dir(base,name)
    data=json.loads((folder/'results.json').read_text())
    actual={(r['width'],r['profile']) for r in data.get('rows',[])}
    if data['failures'] or actual!={(w,p) for w in SIZES for p in PROFILES}:
        raise ValueError('Reference must be a full run without failures')
    if portable:
        minimal={key:data[key] for key in ('app','browser','revision')}
        minimal['rows']=[{k:r[k] for k in ('id','profile','width','digest','taps','notes','errors')} for r in data['rows']]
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
            return render(browser,f'http://127.0.0.1:{server.server_port}/',base,widths,profiles)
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
    delta=json.loads((out/'delta.json').read_text())
    print('Changed pictures',len(delta['pictures']),'· unique',len(delta['sheet']),'· review',len(delta['focus']),flush=True)
    print(out/'index.html',flush=True)
    if failures: raise RuntimeError(f'{len(failures)} visual checks failed')
    return out


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--widths',nargs='+',type=int,choices=list(SIZES),default=list(SIZES))
    parser.add_argument('--only',nargs='+',choices=PROFILES,default=PROFILES)
    parser.add_argument('--out',type=Path,default=DEFAULT)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--blind',metavar='RUN',help='Create a standalone numbered sheet from a run or latest, without recapture')
    mode.add_argument('--baseline',metavar='RUN',help='Save a reviewed full run as reference')
    parser.add_argument('--portable',action='store_true',help='With --baseline, update the tracked technical reference instead')
    args=parser.parse_args()
    if args.portable and not args.baseline:
        parser.error('--portable requires --baseline')
    if args.blind:
        name=(args.out/'latest.txt').read_text().strip() if args.blind=='latest' else args.blind
        blind(run_dir(args.out,name))
    elif args.baseline:
        baseline(args.out,args.baseline,args.portable)
    else:
        from smoke import which, sync_playwright
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
            run(browser,args.out,args.widths,args.only)
