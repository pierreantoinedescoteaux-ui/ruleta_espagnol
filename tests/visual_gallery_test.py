"""Keep visual flags and the comparison contract honest without touching a learner."""
from pathlib import Path
import json
import sys
import unittest
from tempfile import TemporaryDirectory

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from visual_gallery import assess, baseline, METRICS
from visual_report import compare, build


class VisualChecks(unittest.TestCase):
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
            (old/'results.json').write_text(json.dumps(data))
            row['digest']='different'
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
            row=dict(id='demo',name='sample',width=412,profile='new',digest='abc',taps=1,
                     metrics={'controls':1},notes=['<b>warning</b>'],errors=[])
            build(out,dict(rows=[row],app='test',revision='abc',browser='test',
                           failures=[],widths=[412],profiles=['new']))
            html=(out/'index.html').read_text()
            self.assertIn('data:image/png;base64,',html)
            self.assertIn('&lt;b&gt;warning',html)
            self.assertEqual(json.loads((out/'delta.json').read_text())['review'],1)


if __name__=='__main__':
    unittest.main()
