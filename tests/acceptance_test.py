"""Exercise tracking rules with temporary evidence only. No product credit here."""
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
import acceptance as qa
from qa_run import junit


def feature(goal='Show a table', state='Live'):
    return qa.Check('Verb wall', goal, state, 'FEATURES.md')


def one(goal='Show a table', version='v1', app='app', decisions=()):
    return qa.bind({'R01':feature(goal)}, ['R01 table'], {'table':version}, app, decisions)


class AcceptanceTests(unittest.TestCase):
    def test_current_catalog_is_complete(self):
        checks = qa.catalog()
        self.assertTrue(all(c.stamp and (c.suites or c.flag) for c in checks.values()))
        self.assertEqual(set(qa.inventory()), {s for c in checks.values() for s in c.suites})

    def test_no_missing_duplicate_or_invented_bindings(self):
        for mapping in ([], ['R01 table','R01 table'], ['R01 removed'], ['R01 table','R02 table']):
            with self.subTest(mapping=mapping), self.assertRaises(ValueError):
                qa.bind({'R01':feature()},mapping,{'table':'v1'},'app')
        with self.assertRaisesRegex(ValueError,'Assign each test'):
            qa.bind({'R01':feature()},['R01 table'],{'table':'v1','new':'v1'},'app')

    def test_groups_inherit_changes_and_cannot_loop(self):
        def group(version):
            return qa.bind({'R01':feature(),'V01':feature()},['R01 V01','V01 table'],{'table':version},'app')
        self.assertNotEqual(group('v1')['R01'].stamp,group('v2')['R01'].stamp)
        with self.assertRaisesRegex(ValueError,'Circular'):
            qa.bind({'R01':feature(),'V01':feature()},['R01 V01','V01 R01'],{},'app')

    def test_declared_children_must_be_in_the_parent_run(self):
        child=feature()
        child.parents=('R01',)
        with self.assertRaisesRegex(ValueError,'R01 must include V01'):
            qa.bind({'R01':feature(),'V01':child},['R01 table','V01 other'],
                    {'table':'v1','other':'v1'},'app')

    def test_manual_notes_in_one_second_keep_both_results(self):
        checks=qa.bind({'R01':feature()},['R01 !review'],{},'app')
        date='2000-01-01T000001Z'
        meta=dict(start=date,end=date,revision='test',app='app')
        with TemporaryDirectory() as temp:
            folder=Path(temp)
            prior=qa.write_log(checks,[('R01','fail','First try')],meta,'review',folder)
            retry=qa.write_log(checks,[('R01','pass','Second try')],meta,'review',folder)
            self.assertNotEqual(prior,retry)
            self.assertIn('First try',prior.read_text())
            self.assertEqual('Pass',qa.history(folder)['R01','manual'][1])
            retry.write_text(retry.read_text().replace(' | Pass | ',' | Unknown | '))
            with self.assertRaisesRegex(ValueError,'Damaged'):
                qa.history(folder)

    def test_generated_links_land_on_the_matching_check(self):
        import re
        checks=qa.catalog()
        latest=qa.history()
        page,_=qa.render(checks,latest)
        for key,check in checks.items():
            file,line=check.source.split('?plain=1#L')
            source=(qa.DOCS/file).read_text().splitlines()[int(line)-1]
            self.assertIn(key,source)
            self.assertIn(f'[{key}]({check.source})',page)
        runs={p.name:p.read_text() for p in qa.RUNS.glob('*.md')}
        links=re.findall(r'\]\(test-runs/([^#)]+)#([A-Z]\d+)\)',page)
        for name,key in links:
            self.assertIn(f'<a id="{key}"></a>{key} |',runs[name])
        expected={(entry[3],k) for (k,lane),entry in latest.items()
                  if (lane=='auto' and checks[k].suites)
                  or (lane=='manual' and checks[k].flag in ('!device','!review'))}
        self.assertEqual(expected,set(links))

    def test_future_work_never_counts_as_a_pass(self):
        checks = qa.bind({'R01':feature(state='Requested')},['R01 !later'],{},'app')
        page,blocked = qa.render(checks,{})
        self.assertFalse(blocked)
        self.assertIn('| Requested | — | — |',page)
        with self.assertRaises(ValueError):
            qa.bind({'R01':feature()},['R01 !later'],{},'app')

    def test_report_preserves_dated_links_and_detects_changes(self):
        checks = one()
        meta = dict(start='2000-01-01T000000Z',end='2000-01-01T010000Z',revision='test',app='app',
                    results={'table':'pass'})
        with TemporaryDirectory() as temp:
            folder = Path(temp)
            path = qa.write_log(checks,[('R01','pass','Test evidence')],meta,'full',folder)
            latest = qa.history(folder)
            page,blocked = qa.render(one(decisions=['R02 changed']),latest)
            self.assertEqual([],blocked)
            self.assertIn('2000-01-01 · Pass](test-runs/'+path.name+'#R01)',page)
            for updated in (one('New target'),one(version='v2'),one(app='next'),one(decisions=['R01 changed'])):
                page,blocked = qa.render(updated,latest)
                self.assertEqual(['R01'],blocked)
                self.assertIn('**Retest** · [2000-01-01',page)
            with self.assertRaisesRegex(ValueError,'original IDs'):
                qa.render({},latest)

    def test_focused_pass_cannot_recognize_an_untested_sibling(self):
        checks = {'R01':feature(),'R02':feature()}
        checks['R01'].suites = ('a',)
        checks['R02'].suites = ('a','b')
        from unittest.mock import patch
        with patch.object(qa,'inventory',return_value={'a':'v1','b':'v2'}):
            run = dict(versions={'a':'v1'},app=qa.app_id(),results={'a':'pass'})
            def results(ids):
                return [(k,r) for k,r,_ in qa.rows_for_run(checks,ids,run)]
            self.assertEqual([('R01','pass')],results({'R01'}))
            self.assertEqual([('R02','incomplete')],results({'R02'}))
            run['results']['a']='fail'
            self.assertEqual([('R01','fail'),('R02','fail')],results({'R01'}))
            run['versions']['a']='stale'
            with self.assertRaisesRegex(ValueError,'changed'):
                results({'R01'})

    def test_skipped_missing_and_failed_node_cases(self):
        xml = """<testsuite><testcase file="tests/a.test.mjs"/>
          <testcase file="tests/b.test.mjs"><skipped/></testcase>
          <testcase file="tests/c.test.mjs"><failure/></testcase>
          <testcase file="tests/c.test.mjs"/></testsuite>"""
        results=junit(xml,['a','b','c','d'])
        self.assertEqual(results,dict(a='pass',b='incomplete',c='fail',d='incomplete'))
        self.assertEqual('fail',qa.outcome(['c','d'],results))
        self.assertEqual('incomplete',qa.outcome(['a','b'],results))
        self.assertEqual('incomplete',qa.outcome([],{}))

    def test_device_check_cannot_be_signed_off_by_a_browser(self):
        checks=qa.bind({'R01':feature(state='Phone check')},['R01 table !device'],{'table':'v1'},'app')
        latest={('R01','auto'):('2000-01-01','Pass',checks['R01'].stamp,'stub.md')}
        page,_=qa.render(checks,latest)
        self.assertIn('Device needed',page)
        self.assertIn('Phone check',page)
        latest['R01','manual']=('2000-01-02','Fail',checks['R01'].stamp,'hardware.md')
        self.assertEqual(qa.render(checks,latest)[1],['R01'])
        with self.assertRaisesRegex(ValueError,'matching'):
            qa.witness(checks,'R01','review','pass','Invalid kind')


if __name__=='__main__':
    unittest.main()
