"""Exercise tracking rules with temporary evidence only. No product credit here."""
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
import acceptance as qa
from qa_run import junit, mobile_versions


def feature(goal='Show a table', state='Live'):
    return qa.Check('Verb wall', goal, state, 'FEATURES.md')


def one(goal='Show a table', version='v1', app='app', decisions=()):
    return qa.bind({'R01':feature(goal)}, ['R01 table'], {'table':version}, app, decisions)


class AcceptanceTests(unittest.TestCase):
    def test_registering_a_mobile_route_preserves_unrelated_fingerprints(self):
        source="""def helper(): return 1
def shared(): return helper()
def a(): return shared()
def b(): return 2
CHECKS = [a,b]
def main(): return CHECKS
"""
        old=mobile_versions(source)
        extra=source.replace('CHECKS = [a,b]','def new_helper(): return 3\ndef c(): return new_helper()\nCHECKS = [c,b,a]')
        new=mobile_versions(extra)
        self.assertEqual(old,{s:new[s] for s in old})
        self.assertIn('@c',new)
        helper=mobile_versions(source.replace('return 1','return 4'))
        self.assertNotEqual(old['@a'],helper['@a'])
        self.assertEqual(old['@b'],helper['@b'])
        main=mobile_versions(source.replace('return CHECKS','return list(CHECKS)'))
        self.assertTrue(all(old[k]!=main[k] for k in old))
        for bad in ('[a,a]','[a,missing]','[]'):
            with self.assertRaises(ValueError):
                mobile_versions(source.replace('[a,b]',bad))

    def test_only_recent_unchanged_automated_passes_can_be_skipped(self):
        checks={f'R{i:02}':feature() for i in range(1,12)}
        for c in checks.values():
            c.suites=('test',)
            c.stamp='same'
        checks['R01'].suites=('@unit_routes',)
        checks['R02'].state='Partial'
        # Keep a recent matching gallery pass. A changed app or harness needs a new capture.
        checks['R02'].suites=checks['R06'].suites=('@visual_gallery',)
        current='2026-03-08T120000Z'
        latest={(k,'auto'):(current,'Pass','same','run.md') for k in checks}
        latest['R02','auto']=('2026-03-01T120001Z.0001','Pass','same','a.md')
        latest['R03','auto']=('2026-03-01T120000Z','Pass','same','b.md')
        latest['R04','auto']=(current,'Fail','same','c.md')
        latest['R05','auto']=(current,'Incomplete','same','d.md')
        latest['R06','auto']=(current,'Pass','changed','e.md')
        latest['R07','auto']=('2026-03-08T120001Z','Pass','same','f.md')
        latest['R08','auto']=('unknown','Pass','same','g.md')
        del latest['R09','auto']
        latest['R09','manual']=(current,'Pass','same','review.md')
        checks['R11'].suites=()
        checks['R11'].flag='!device'
        self.assertEqual(qa.audit_plan(checks,latest,7,current),{
            'R01':'navigation','R03':'expired','R04':'fail','R05':'incomplete',
            'R06':'changed','R07':'future date','R08':'invalid date','R09':'untested'})
        self.assertIn('R02',qa.audit_plan(checks,latest,6,current))
        self.assertEqual(set(qa.audit_plan(checks,latest,0,current)),set(checks)-{'R11'})
        with self.assertRaises(ValueError):
            qa.audit_plan(checks,latest,-1,current)

    def test_navigation_always_runs_and_partial_or_manual_issues_stay_visible(self):
        checks={'R91':feature(),'R02':feature(state='Partial'),'R03':feature()}
        checks['R91'].suites=tuple(qa.ROUTES)
        checks['R02'].suites=('recent',)
        checks['R02'].flag='!device'
        checks['R03'].suites=('stale',)
        now='2026-02-01T000000Z'
        latest={(k,'auto'):(now,'Pass','','prev.md') for k in checks}
        latest['R03','auto']=(now,'Fail','','prev.md')
        latest['R02','manual']=(now,'Incomplete','','device.md')
        out=StringIO()
        with patch.object(qa,'history',return_value=latest),patch.object(qa,'utc',return_value=now), \
             patch.object(qa,'collect',return_value={}) as collect,patch.object(qa,'record') as record,redirect_stdout(out):
            qa.audit(checks,7,dry_run=True)
            collect.assert_not_called()
            record.assert_not_called()
            self.assertIn('Partial delivery R02',out.getvalue())
            self.assertIn('Pending on phone R02',out.getvalue())
            self.assertIn('R02/manual',out.getvalue())
            qa.audit(checks,7)
            collect.assert_called_once_with(qa.ROUTES|{'stale'})
            selected,run,scope=record.call_args.args[1:]
            self.assertEqual(selected,{'R91','R03'})
            self.assertEqual(scope,'audit')
            self.assertIn('1 recent matching',run['audit'])
            checks['R91'].suites=('@unit_routes',)
            with self.assertRaisesRegex(ValueError,'navigation'):
                qa.audit(checks,7)

    def test_audit_dates_belong_only_to_executed_checks(self):
        checks={'R01':feature(),'R02':feature()}
        for c in checks.values():
            c.stamp='v1'
        checks['R01'].suites=('a',)
        checks['R02'].suites=('a','b')
        date='2026-04-03T000000Z'
        run=dict(start=date,end=date,revision='test',app='app',versions={'a':'v1'},
                 results={'a':'pass'},audit='Navigation always runs.')
        with TemporaryDirectory() as temp,patch.object(qa,'app_id',return_value='app'), \
             patch.object(qa,'inventory',return_value={'a':'v1','b':'v2'}):
            folder=Path(temp)
            old=qa.write_log(checks,[('R02','pass','both')],{**run,'results':{'a':'pass','b':'pass'}},'full',folder)
            def audit():
                rows=qa.rows_for_run(checks,{'R01'},run)
                return qa.write_log(checks,rows,run,'audit',folder)
            first=audit()
            latest=qa.history(folder)
            self.assertEqual(latest['R01','auto'][3],first.name)
            self.assertEqual(latest['R02','auto'][3],old.name)
            self.assertNotIn(('R01','manual'),latest)
            self.assertNotIn('R02',first.read_text())
            run['results']['a']='incomplete'
            second=audit()
            self.assertEqual(qa.history(folder)['R02','auto'][1],'Incomplete')
            self.assertNotEqual(first,second)
            self.assertIn('1 suites and browser flows · 0 passed · 0 failed · 1 incomplete',second.read_text())

    def test_phone_queue_archives_only_current_device_passes(self):
        checks={k:feature() for k in (*qa.PHONE,'R99')}
        for c in checks.values():
            c.flag='!device'
            c.stamp='current'
        checks['R99'].goal='Check the new feature on a phone.'
        latest={('R19','auto'):('2026-01-01','Pass','current','browser.md'),
                ('R21','manual'):('2026-01-01','Pass','current','passed.md'),
                ('R36','manual'):('2026-01-01','Pass','old','old.md'),
                ('R70','manual'):('2026-01-01','Fail','current','failed.md'),
                ('R81','manual'):('2026-01-01','Incomplete','current','partial.md')}
        page='\n'.join(qa.phone_queue(checks,latest))
        todo,archive=page.split('<details>')
        for key in ('R19','R36','R70','R81','R99'):
            self.assertIn(key,todo)
        self.assertIn('À refaire',todo)
        self.assertIn('Échec',todo)
        self.assertIn('Incomplet',todo)
        self.assertIn(checks['R99'].goal,todo)
        self.assertNotIn('passed.md',todo)
        self.assertIn('passed.md#R21',archive)
        self.assertNotIn('old.md',archive)
        self.assertNotIn('browser.md',page)
        with self.assertRaisesRegex(ValueError,'version'):
            qa.witness(checks,'R19','device','pass','Hardware check',version='wrong-build')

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
