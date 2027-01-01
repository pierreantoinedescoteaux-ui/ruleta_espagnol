"""Keep visual flags and the comparison contract honest without touching a learner."""
from pathlib import Path
import json
from hashlib import sha256
import sys
import unittest
from tempfile import TemporaryDirectory

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from visual_gallery import assess, baseline, METRICS
from visual_report import compare, build, blind


class VisualChecks(unittest.TestCase):
    def test_repeated_status_on_short_map(self):
        from smoke import sync_playwright, which
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=which('chromium'))
            p=browser.new_page(viewport={'width':320,'height':660})
            stops=''.join(f'<button>Unité {i}<small>En cours · {i} / 10 vus</small></button>' for i in range(3))
            p.set_content(f'<section id="v-map" class="view">{stops}</section>')
            errors,notes=assess(p.evaluate(METRICS))
            self.assertFalse(errors)
            self.assertTrue(any(n.startswith('Repeated visible text') for n in notes))
            p.add_style_tag(content='small{display:none}')
            p.evaluate("""()=>document.querySelectorAll('button').forEach(b=>b.setAttribute('aria-label',b.textContent))""")
            self.assertFalse(any(n.startswith('Repeated visible text') for n in assess(p.evaluate(METRICS))[1]))
            browser.close()

    def test_live_dom_boundary(self):
        from smoke import sync_playwright, which
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=which('chromium'))
            p=browser.new_page(viewport={'width':320,'height':660})
            p.set_content('''<style>button{width:44px;height:44px}</style>
              <button>Go!</button><button>Go!</button>
              <details><summary>Extra</summary><button>Hidden</button></details>
              <button style="width:42px">Tiny</button>
              <div style="height:700px"></div><button>Go!</button>''')
            m=p.evaluate(METRICS)
            self.assertEqual(m['controls'],4)
            self.assertEqual(m['duplicates'],['Go!'])
            self.assertIn('Tiny',m['small'])
            self.assertNotIn('Go!',m['small'])
            hard,warnings=assess(m)
            self.assertFalse(hard)
            self.assertTrue(warnings)
            p.set_content('<div style="width:380px">Overflow</div>')
            self.assertTrue(assess(p.evaluate(METRICS))[0])
            p.set_content('<dialog><button>Open</button></dialog><button>Background</button><script>document.querySelector("dialog").showModal()</script>')
            self.assertEqual(p.evaluate(METRICS)['controls'],1)
            p.set_content("""<button>Poser des questions</button><button>Poser une question</button>
              <button>Poser un objet</button><button hidden>Poser les objets</button>
              <div class="correction"><span class="target"><mark>las</mark></span></div>
              <p class="recall-tip">Voici la classe.</p><button id="cloud-google">Google</button>""")
            p.context.set_offline(True)
            m=p.evaluate(METRICS)
            errors,notes=assess(m)
            self.assertFalse(errors)
            self.assertEqual(sum('Similar actions' in s for s in notes),1)
            self.assertTrue(any('Tip does not mention' in s for s in notes))
            self.assertTrue(any('Sign-in enabled offline' in s for s in notes))
            p.evaluate("""()=>{
              document.querySelector('.recall-tip').textContent='Utilise « Las ».';
              document.querySelector('#cloud-google').disabled=true;
              document.querySelector('button').hidden=true
            }""")
            self.assertFalse(p.evaluate(METRICS)['orient'])
            p.set_content('<button style="font:18px monospace;width:68px;overflow-wrap:anywhere">pronoms sujets</button>')
            self.assertTrue(any('Split word' in s for s in p.evaluate(METRICS)['orient']))
            p.evaluate("document.querySelector('button').style.width='110px'")
            self.assertFalse(any('Split word' in s for s in p.evaluate(METRICS)['orient']))
            self.check_viewer(p)
            browser.close()

    def check_viewer(self,p):
        # Exercise the real HTML, with a deliberately changed screen, offline.
        p.context.set_offline(True)
        with TemporaryDirectory() as base:
            old=Path(base)/'old'
            current=Path(base)/'current'
            old.mkdir()
            current.mkdir()
            for out in (old,current):
                for key in ['sample','other']:
                    p.screenshot(path=out/(key+'.png'))
            row=dict(id='sample',name='first-screen',width=320,profile='new',
                     metrics={'controls':1},notes=['review'],errors=[],digest='abc',taps=1)
            data=dict(rows=[row,dict(row,id='other',name='second',profile='returning',notes=[])],
                      widths=[320],profiles=['new','returning'],app='demo',browser='demo',revision='demo',failures=[])
            for r in data['rows']:
                r['question']='secret hint'
                r['digest']=sha256((current/(r['id']+'.png')).read_bytes()).hexdigest()
            data['rows'][1]['width']=412
            data['widths'].append(412)
            data['rows'][1]['notes']=['review']
            before=dict(data,rows=[dict(r) for r in data['rows']])
            before['rows'][0]['digest']='different'
            (old/'results.json').write_text(json.dumps(before))
            build(current,data,old)
            p.set_content((current/'index.html').read_text())
            self.assertEqual(p.locator('article:visible').count(),2)
            self.assertTrue(p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            p.select_option('#result','delta')
            self.assertEqual(p.locator('article:visible').count(),1)
            p.locator('article:visible button').click()
            self.assertEqual(p.locator('dialog[open] img').count(),2)
            p.keyboard.press('Escape')
            self.assertFalse(p.is_visible('dialog'))
            p.select_option('#profile','returning')
            self.assertEqual(p.locator('article:visible').count(),0)
            p.select_option('#result','')
            self.assertEqual(p.locator('article:visible').count(),1)
            self.assertEqual(json.loads((current/'delta.json').read_text())['prompts'],{'review':[1,2]})
            p.locator('summary').click()
            p.locator('details a').first.click()
            self.assertEqual(p.locator('article:visible').count(),2)
            blind(current)
            html=(current/'blind.html').read_text()
            for hint in ['secret hint','first-screen','returning','>review<','data-profile','data-change','sample.png','Review prompts']:
                self.assertNotIn(hint,html)
            p.goto("about:blank")
            p.set_content(html)
            p.select_option('#size','412')
            self.assertEqual(p.locator('article:visible').count(),1)
            p.locator('article:visible button').click()
            self.assertIn('#02',p.locator('dialog[open] b').inner_text())
            self.assertGreater(p.locator('dialog img').evaluate('el=>el.naturalWidth'),0)
            (current/'other.png').write_bytes(b'stale')
            with self.assertRaises(ValueError): blind(current)

    def test_delta_limits_removals_to_run_scope(self):
        row=dict(id='screen',width=412,profile='new',digest='abc',taps=1,metrics={},notes=[],errors=[])
        previous=[row,dict(row,id='gone'),dict(row,id='other',width=320)]
        now=[row.copy(),dict(row,id='added')]
        self.assertEqual(compare(now,previous,{(412,'new')}),['gone'])
        self.assertEqual([r['change'] for r in now],['same','new'])
        for field,value in [('digest','def'),('taps',3),('metrics',{'controls':5})]:
            changed=[dict(row,**{field:value})]
            compare(changed,previous,{(412,'new')})
            self.assertEqual(changed[0]['change'],'changed')

    def test_do_not_promote_a_partial_or_failed_reference(self):
        with TemporaryDirectory() as base:
            root=Path(base)
            folder=root/'run-test'
            folder.mkdir()
            for failures in [[],['broken']]:
                data=dict(widths=[412],profiles=['new'],failures=failures)
                (folder/'results.json').write_text(json.dumps(data))
                with self.assertRaises(ValueError):
                    baseline(root,folder.name)
            self.assertFalse((root/'baseline').exists())

    def test_report_is_self_contained_and_escapes_text(self):
        with TemporaryDirectory() as base:
            out=Path(base)
            (out/'demo.png').write_bytes(b'fake')
            row=dict(id='demo',name='sample',width=412,profile='new',digest=sha256(b'fake').hexdigest(),taps=1,
                     metrics={'controls':1},notes=['<b>warning</b>'],errors=[])
            build(out,dict(rows=[row],app='test',revision='abc',browser='test',
                           failures=[],widths=[412],profiles=['new']))
            html=(out/'index.html').read_text()
            self.assertIn('data:image/png;base64,',html)
            self.assertIn('&lt;b&gt;warning',html)
            self.assertEqual(json.loads((out/'delta.json').read_text())['review'],1)


if __name__=='__main__':
    unittest.main()
