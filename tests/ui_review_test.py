"""Unit boundaries for cost control and issue history. No app or account needed."""
from hashlib import sha256
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from ui_review import AREAS,BOARD,PROFILES,board_rows,compare_run,plan,reconcile
from action_audit import Trace,stats,summarize
from action_report import combine,write_html,document,merge_retry,shortlist
from ui_review import prioritize,version_only,changed_plan,check_flows
from unittest.mock import patch
from smoke import CHECKS, sync_playwright, which

def capture(notes=(),route='new-first-visit'):
    profile,name=route.split('-',1)
    return dict(app='fake',rows=[dict(profile=profile,name=name,notes=list(notes),errors=[])],
                failures=[],removed=[])

class Kit(unittest.TestCase):
    def test_scope(self):
        self.assertFalse(plan(['docs/RESUME.md','tests/a.py'])['profiles'])
        self.assertEqual(plan(['css/welcome.css'])['profiles'],['new','returning'])
        self.assertEqual(set(plan(['js/word-home.js','css/plan-calendar.css'])['profiles']),
                         {'returning','mastered','behind','ahead'})
        self.assertIn('mistake',plan(['js/correction.js'])['profiles'])
        self.assertEqual(plan(['js/new-system.js'])['profiles'],list(PROFILES))
        self.assertIn('index.html',plan(['index.html'])['broad_or_unmapped'])
        self.assertEqual(set(plan([],AREAS)['browser_checks'])-{fn.__name__ for fn in CHECKS},set())

    def test_transitions(self):
        for f in ['css/cafe.css','js/voice-input.js','js/recall.js']:
            self.assertIn('answer_keyboard',plan([f])['browser_checks'])
        self.assertIn('overnight_plan',plan(['js/plan-calendar.js'])['browser_checks'])
        tag='<p class="release">Ruleta · Rumbo · 1.94.1</p>'
        new=tag.replace('1.94.1','1.94.2')
        self.assertTrue(version_only(tag,new))
        self.assertFalse(version_only(tag,new+' '))
        self.assertFalse(version_only(tag+tag,tag+new))
        self.assertFalse(version_only('1.94.1','1.94.2'))
        from qa_run import ROOT
        source=(ROOT/'scripts/smoke.py').read_text()
        old=source.replace('def answer_keyboard(page,url):','def answer_keyboard(page,url):\n    pass')
        with patch('ui_review.changes',return_value={'scripts/smoke.py'}),patch('ui_review.subprocess.check_output',return_value=old):
            self.assertEqual(changed_plan('HEAD')['browser_checks'],['answer_keyboard'])

    def test_focused_command(self):
        with patch('ui_review.subprocess.run') as run:
            for selected in [plan([]),plan(['index.html']),dict(plan([],['calendar']),removed_checks=['old']),
                             dict(plan([]),browser_checks=['visual_gallery'])]:
                with self.assertRaises(SystemExit):check_flows(selected)
            run.assert_not_called()
            check_flows(plan([],['corrections']))
            self.assertEqual(run.call_args.args[0][2:],['scripts/smoke.py','--only','answer_keyboard','precise_repairs'])
            self.assertTrue(run.call_args.kwargs['check'])

    def test_retention(self):
        board_rows(BOARD.read_text())
        text='| UX01 | P1 | Open | Home | onboarding | new-first-visit | Check | dense | test |\n'
        repeated=capture(['Many visible controls'])
        updated,ids=reconcile(text,repeated)
        self.assertEqual(updated,text)
        self.assertIn('UX01',ids)
        self.assertEqual(reconcile(updated,capture([]))[0],text)
        novel=capture(['Split word in action · pronoms','Split word in action · sujetos'])
        fresh,ids=reconcile(text,novel)
        self.assertEqual(len(ids),1)
        self.assertEqual(len(board_rows(fresh)),len(board_rows(text))+1)
        self.assertEqual(reconcile(fresh,novel)[0],fresh)
        self.assertNotIn('sujetos',fresh)
        closed=text.replace('P1 | Open | Home | onboarding','P1 | Fixed | Home | onboarding')
        self.assertIn('| Recheck | Home | onboarding',reconcile(closed,repeated)[0])
        keep=closed.replace('| Fixed |','| Keep |')
        self.assertEqual(reconcile(keep,repeated),(keep,{}))
        alerts=dict(capture(),removed=['320-new-first-visit'],failures=['320 new · sensitive text'])
        rebuilt,ids=reconcile(text,alerts)
        self.assertNotIn('sensitive text',rebuilt)
        self.assertEqual(len(ids),2)
        self.assertNotEqual(rebuilt,text)

    def test_trace(self):
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=which('chromium'))
            page=browser.new_page()
            trace=Trace(page)
            page.route('**/*',lambda route:route.fulfill(content_type='text/html',body="""
            <section class="view" id="v-home"><input value="sensitive"><button disabled id="block">Unavailable</button>
            <button id="try">Test</button><button hidden id="hidden">Hidden</button></section>
            <nav id="tabs"><a href="#ok" data-v="ok"><span>Open</span></a></nav>"""))
            page.goto('http://127.0.0.1:3000/')
            trace.snapshot()
            page.evaluate("document.querySelector('#try').click()")
            page.click('#tabs span')
            trace.snapshot()
            data=trace.report(True)
            self.assertNotIn('sensitive',str(data))
            self.assertNotIn('#hidden',str(data))
            self.assertEqual(stats(summarize({'test':data})),dict(observed=4,exercised=1,untried=2,disabled_only=1))
            self.assertEqual(stats(summarize({'failed':trace.report(False)}))['exercised'],0)
            browser.close()

    def test_retry_preserves_original(self):
        first=dict(app='v',runs={'a':dict(passed=False),'b':dict(passed=True)})
        good=dict(app='v',runs={'a':dict(passed=True)})
        for wrong in [dict(good,app='old'),dict(good,runs={}),first,dict(good,runs={'a':dict(passed=False)})]:
            with self.assertRaises(ValueError):merge_retry(first,wrong)
        result=merge_retry(first,good)
        self.assertEqual(result['retried'],['a'])
        self.assertFalse(first['runs']['a']['passed'])
        self.assertTrue(result['runs']['a']['passed'])

    def test_partial_coverage_cannot_publish(self):
        with patch('action_report.app_id',return_value='a'):
            with self.assertRaises(ValueError):combine(dict(app='a'),{},dict(app='a',complete=False,runs={}))
            with self.assertRaises(ValueError):combine(dict(app='old'),{},dict(app='a'))
        rows=[dict(label='</article>',seen=['visit'],used=[],disabled=False,surface='#sample',key='#button')]
        with TemporaryDirectory() as tmp:
            out=Path(tmp)/'report.html'
            write_html(rows,out,'Test')
            self.assertIn('&lt;/article&gt;',out.read_text())
            self.assertIn('#button',document(rows,'app'))

    def test_queue_groups_without_giving_credit(self):
        def item(label,used=False,screen='#v-lexicon'):
            return dict(surface=screen,key='details summary '+label,seen=['a'],used=['a'] if used else [],disabled=False)
        rows=[item('dos'),item('tres'),item('uno',True),item('custom',screen='#else')]
        queue=shortlist(rows)
        self.assertEqual(len(queue),3)
        self.assertEqual([r['count'] for r in queue if r['screen']=='#v-lexicon'],[2,1])
        self.assertEqual(stats(rows)['exercised'],1)
        self.assertEqual(stats(rows)['untried'],3)
        words=[dict(item('word'),surface='dialog.lex-quiz.topic-hub',key='details.topic-word summary '+x)
               for x in ('uno','dos')]
        self.assertEqual(shortlist(words)[0]['count'],2)
        self.assertEqual(len(shortlist(rows+words)),4)

    def test_image_queue(self):
        with TemporaryDirectory() as tmp:
            def make(folder,inputs):
                folder.mkdir()
                rows=[]
                for key,png,taps,flags in inputs:
                    (folder/(key+'.png')).write_bytes(png)
                    rows.append(dict(id=key,name=key,width=320,profile='new',digest=sha256(png).hexdigest(),
                                taps=taps,metrics={'controls':2},errors=[],notes=flags))
                data=dict(app='fake',browser='browser',revision='demo',profiles=['new'],widths=[320],rows=rows,failures=[])
                (folder/'results.json').write_text(json.dumps(data))
            old=Path(tmp)/'old'
            new=Path(tmp)/'new'
            make(old,[('first',b'one',1,[]),('second',b'two',2,[]),('gone',b'old',0,[])])
            make(new,[('first',b'one',2,['New alert']),('second',b'x',2,[]),('added',b'x',4,[])])
            dest=compare_run(new,old)
            delta=json.loads((dest/'delta.json').read_text())
            self.assertEqual(delta['pictures'],['second','added'])
            self.assertEqual(delta['sheet'],['second'])
            self.assertEqual(delta['removed'],['gone'])
            self.assertEqual(delta['focus'][0]['id'],'first')
            self.assertEqual(delta['focus'][0]['tapDelta'],1)
            self.assertEqual(delta['focus'][0]['details'],['New alert'])
            self.assertTrue((dest/'changed.html').exists())
            # Even if pixel differences are tiny, missing routes and tap
            # changes must not disappear from the review queue.
            with patch('ui_review.tiny_diff',return_value=True):
                self.assertEqual(prioritize(dest,old)['renderNoise'],[])
            other=compare_run(new,dest)
            self.assertFalse((other/'changed.html').exists())
            self.assertEqual(json.loads((other/'review.json').read_text())['inspect'],[])
            make(Path(tmp)/'repeat',[('first',b'tiny',1,[]),('second',b'tap',3,[]) ,('gone',b'old',0,[])])
            rerun=compare_run(Path(tmp)/'repeat',old)
            with patch('ui_review.tiny_diff',return_value=True):
                result=prioritize(rerun,old)
                self.assertEqual(result['renderNoise'],['first'])
                self.assertEqual(result['inspect'][0]['id'],'second')
            (new/'second.png').write_bytes(b'changed')
            with self.assertRaises(ValueError):compare_run(new,old)

if __name__=="__main__":unittest.main()
